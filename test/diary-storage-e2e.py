"""Local-only user-facing storage regression tests (Playwright + Chromium)."""
import base64
import functools
import http.server
import json
import os
import threading
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STATE = "pizza-state-v1"
DIARY = "pizza-diary-v1"
OLD = {"id": "p-old", "title": "Pizzata precedente", "dateIso": "2026-12-01",
       "dateLabel": "1 dicembre", "style": "napoletana", "rating": 5, "crust": 4,
       "bake": 5, "digest": 5, "note": "Nota precedente", "photo": "", "hydration": 65,
       "totalHours": 24, "balls": 4, "ballWeight": 260, "flour": 600, "water": 390, "freshYeastG": 1}
NEW = dict(OLD, id="p-import", title="Pizzata importata")
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0uQAAAAASUVORK5CYII=")

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

class StorageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}/"
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"), args=["--no-sandbox"])

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        self.ctx = self.browser.new_context(service_workers="block", accept_downloads=True)
        self.ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(self.base) else route.abort())
        self.page = self.ctx.new_page()
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.ctx.add_init_script("""(() => {
          const stateKey = 'pizza-state-v1', diaryKey = 'pizza-diary-v1';
          if (!localStorage.getItem('test-seeded')) {
            localStorage.setItem(stateKey, JSON.stringify({bakeAt:'2099-01-01T20:30',theme:'light'}));
            localStorage.setItem(diaryKey, JSON.stringify(OLD));
            localStorage.setItem('test-seeded', '1');
          }
          localStorage.setItem('pizza-seen-version', VERSION);
          const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
          Storage.prototype.setItem = function(k,v) {
            const f = window.failStorage;
            if (f && ((f.diary && k === diaryKey) ||
                      (f.state && k === stateKey) ||
                      (f.rollback && k === stateKey && JSON.parse(v).theme === 'light'))) {
              throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
            }
            return set.call(this,k,v);
          };
          Storage.prototype.removeItem = function(k) {
            if (window.failStorage?.rollback && k === stateKey)
              throw new DOMException('Synthetic rollback failure', 'QuotaExceededError');
            return remove.call(this,k);
          };
        })()""".replace("OLD", json.dumps([OLD])).replace("VERSION", json.dumps(self.version())))
        self.page.goto(self.base)

    def tearDown(self):
        self.ctx.close()
        self.assertEqual(self.errors, [])

    @staticmethod
    def version():
        import re
        return re.search(r'var APP_VER = "(.*?)"', (ROOT / "index.html").read_text()).group(1)

    def storage(self):
        return self.page.evaluate("() => [localStorage.getItem('pizza-state-v1'), localStorage.getItem('pizza-diary-v1')]")

    def entries(self):
        return json.loads(self.storage()[1])

    def tab(self, name):
        self.page.locator(f'[data-tab="{name}"]').click()

    def inject_failure(self, **flags):
        self.page.evaluate("(flags) => window.failStorage = flags", flags)

    def diary_form(self, photo=False):
        self.tab("diary")
        if photo:
            self.page.locator("#diaryPhotoInput").set_input_files({"name":"pizza.png","mimeType":"image/png","buffer":PNG})
            self.page.locator('img[alt="Anteprima"]').wait_for()
        self.page.locator("#diaryTitle").fill("Nuova pizzata")
        self.page.locator("#diaryNote").fill("Nota da non perdere")
        if photo:
            return self.page.locator('img[alt="Anteprima"]').get_attribute("src")

    def import_backup(self, payload):
        old_input = self.page.locator("#backupImport").element_handle()
        old_input.set_input_files({"name":"backup.json", "mimeType":"application/json",
            "buffer": json.dumps(payload).encode() if not isinstance(payload, bytes) else payload})
        old_input.wait_for_element_state("hidden")
        self.page.locator(".banner").wait_for()

    def backup(self):
        state = json.loads(self.storage()[0])
        return {"version": self.version(), "state": dict(state, theme="dark"), "diary": [NEW]}

    def assert_error(self):
        self.assertGreater(self.page.locator(".banner.err").count(), 0)
        self.assertEqual(self.page.locator(".banner.ok").count(), 0)

    def test_quota_failed_add_keeps_draft_photo_and_old_diary_then_retry_once(self):
        photo = self.diary_form(photo=True)
        self.inject_failure(diary=True)
        self.page.locator('[data-action="diary-save"]').click()
        self.assert_error()
        self.assertEqual(self.entries(), [OLD])
        self.assertEqual(self.page.locator('[data-action="diary-delete"]').count(), 1)
        self.assertEqual(self.page.locator("#diaryTitle").input_value(), "Nuova pizzata")
        self.assertEqual(self.page.locator("#diaryNote").input_value(), "Nota da non perdere")
        self.assertEqual(self.page.locator('img[alt="Anteprima"]').get_attribute("src"), photo)
        self.inject_failure()
        self.page.locator('[data-action="diary-save"]').click()
        self.assertEqual([x["title"] for x in self.entries()], ["Nuova pizzata", OLD["title"]])
        self.assertEqual(self.entries()[0]["photo"], photo)
        self.page.reload()
        self.tab("diary")
        self.assertEqual(self.page.locator('[data-action="diary-delete"]').count(), 2)

    def test_failed_delete_keeps_visible_and_persistent_record_then_success(self):
        self.diary_form()
        self.inject_failure(diary=True)
        self.page.locator('[data-action="diary-delete"]').click()
        self.assert_error()
        self.assertEqual(self.entries(), [OLD])
        self.assertEqual(self.page.locator('[data-action="diary-delete"]').count(), 1)
        self.assertEqual(self.page.locator("#diaryTitle").input_value(), "Nuova pizzata")
        self.inject_failure()
        self.page.locator('[data-action="diary-delete"]').click()
        self.assertEqual(self.entries(), [])
        self.page.reload()
        self.tab("diary")
        self.assertEqual(self.page.locator('[data-action="diary-delete"]').count(), 0)

    def test_backup_state_write_failure_leaves_both_keys(self):
        self.tab("settings")
        before = self.storage()
        self.inject_failure(state=True)
        self.import_backup(self.backup())
        self.assert_error()
        self.assertEqual(self.storage(), before)
        self.assertEqual(self.page.locator("html").get_attribute("data-theme"), "light")

    def test_backup_diary_write_failure_compensates_state_and_preserves_draft(self):
        self.diary_form()
        self.tab("settings")
        before = self.storage()
        payload = self.backup()
        self.inject_failure(diary=True)
        self.import_backup(payload)
        self.assert_error()
        self.assertEqual(self.storage(), before)
        self.assertEqual(self.page.locator("html").get_attribute("data-theme"), "light")
        self.inject_failure()
        self.tab("diary")
        self.assertEqual(self.page.locator("#diaryNote").input_value(), "Nota da non perdere")
        self.tab("settings")
        self.import_backup(payload)
        self.assertEqual(self.entries(), [NEW])
        self.assertEqual(self.page.locator(".banner.ok").count(), 1)
        self.page.reload()
        self.tab("diary")
        self.assertEqual(self.page.locator('[data-action="diary-delete"]').count(), 1)
        self.assertIn(NEW["title"], self.page.locator("body").inner_text())

    def test_rollback_failure_explicit_partial_recovery_and_retry(self):
        self.tab("settings")
        payload = self.backup()
        self.inject_failure(diary=True, rollback=True)
        self.import_backup(payload)
        self.assert_error()
        self.assertIn("parzial", self.page.locator(".banner.err").inner_text().lower())
        self.assertEqual(self.entries(), [OLD])
        self.assertEqual(self.page.locator("html").get_attribute("data-theme"), "light")
        self.inject_failure()
        self.import_backup(payload)
        self.assertEqual(self.entries(), [NEW])
        self.assertEqual(self.page.locator("html").get_attribute("data-theme"), "dark")

    def test_invalid_or_incomplete_backup_never_changes_either_key(self):
        self.tab("settings")
        before = self.storage()
        for bad in (b"{broken", {}, {"state": {"theme":"dark"}}, {"diary":[NEW]},
                    {"state": {"theme":"dark"}, "diary":[None]},
                    {"state": {"theme":"dark", "recipe":None}, "diary":[]}, {"state":{}, "diary":[]}):
            with self.subTest(payload=bad):
                self.import_backup(bad)
                self.assert_error()
                self.assertEqual(self.storage(), before)

    def test_actual_browser_quota_blocks_add_without_losing_existing_record(self):
        self.diary_form()
        # Fill ONLY this fresh test origin to its real browser storage limit.
        remaining = self.page.evaluate("""() => {
          let lo = 0, hi = 10 * 1024 * 1024;
          while (lo < hi) {
            const mid = Math.ceil((lo + hi) / 2);
            try { localStorage.setItem('test-filler', 'x'.repeat(mid)); lo = mid; }
            catch (e) { if (e.name !== 'QuotaExceededError') throw e; hi = mid - 1; }
          }
          return lo;
        }""")
        self.assertGreater(remaining, 0)
        self.page.locator('[data-action="diary-save"]').click()
        self.assert_error()
        self.assertEqual(self.entries(), [OLD])
        self.assertEqual(self.page.locator("#diaryTitle").input_value(), "Nuova pizzata")
        self.page.evaluate("localStorage.removeItem('test-filler')")
        self.page.locator('[data-action="diary-save"]').click()
        self.assertEqual(len(self.entries()), 2)

    def test_personal_preset_failed_write_is_not_reported_saved(self):
        # App saves a custom preset through the real prompt and button.
        self.tab("dough")
        before = self.storage()
        self.page.on("dialog", lambda dialog: dialog.accept("Preset sintetico"))
        self.inject_failure(state=True)
        self.page.locator('[data-action="save-custom-preset"]').click()
        self.assertGreater(self.page.locator(".banner.err").count(), 0)
        self.assertEqual(self.storage(), before)
        self.assertNotIn("salvato!", self.page.locator("#toastPill").inner_text())
        self.assertNotIn("Preset sintetico", self.page.locator("body").inner_text())
        self.inject_failure()
        self.page.locator('[data-action="save-custom-preset"]').click()
        self.assertEqual(json.loads(self.storage()[0])["customPresets"][0]["name"], "Preset sintetico")

    def test_failed_temperature_change_reverts_visible_value(self):
        self.tab("timeline")
        before = self.storage()
        self.inject_failure(state=True)
        self.page.locator('[data-tkey="mixAmb"]').fill("21,5")
        self.page.locator('[data-tkey="mixAmb"]').press("Tab")
        self.assert_error()
        self.assertEqual(self.storage(), before)
        self.assertEqual(self.page.locator('[data-tkey="mixAmb"]').input_value(), "")

    def test_successful_save_and_reopen(self):
        self.diary_form()
        self.page.locator('[data-action="diary-save"]').click()
        self.assertEqual([x["title"] for x in self.entries()], ["Nuova pizzata", OLD["title"]])
        self.page.reload()
        self.tab("diary")
        self.assertEqual(self.page.locator('[data-action="diary-delete"]').count(), 2)

if __name__ == "__main__":
    unittest.main(verbosity=2)
