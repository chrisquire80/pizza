package app.pizza.coach;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.webkit.JavascriptInterface;

final class NativeBridge {
    static final int API_VERSION = 3;
    private final MainActivity activity;
    private final Context app;

    NativeBridge(MainActivity activity) {
        this.activity = activity;
        this.app = activity.getApplicationContext();
    }

    @JavascriptInterface public int version() { return API_VERSION; }
    @JavascriptInterface public String appVersion() { return BuildConfig.VERSION_NAME; }
    @JavascriptInterface public void setTheme(String bgHex, boolean dark) { activity.applyTheme(bgHex, dark); }
    @JavascriptInterface public void setKeepScreenOn(boolean on) { activity.setKeepScreenOn(on); }

    @JavascriptInterface
    public void startTimer(double endAtMs, int totalSec, String label, String mode, double vol) {
        activity.ensureNotificationPermission();
        TimerNotifier.start(app, (long) endAtMs, totalSec, label, mode, (float) vol);
    }

    @JavascriptInterface
    public void adjustTimer(double endAtMs, int totalSec, String label, String mode, double vol) {
        TimerNotifier.start(app, (long) endAtMs, totalSec, label, mode, (float) vol);
    }

    @JavascriptInterface public void stopTimer() { TimerNotifier.stop(app); }
    @JavascriptInterface public String getTimer() { return TimerNotifier.stateJson(app); }
    @JavascriptInterface public void setWatchOnly(boolean on) { TimerNotifier.setWatchOnly(app, on); }
    @JavascriptInterface public boolean isWatchOnly() { return TimerNotifier.isWatchOnly(app); }
    @JavascriptInterface public String islandStatus() { return IslandOverlay.statusJson(app); }
    @JavascriptInterface public void setIslandEnabled(boolean on) { IslandOverlay.setEnabled(app, on); }

    @JavascriptInterface
    public void scheduleSteps(String stepsJson) {
        activity.ensureNotificationPermission();
        StepReminderScheduler.scheduleAll(app, stepsJson);
    }

    @JavascriptInterface public String telegramDirectStatus() { return TelegramDirect.statusJson(app); }
    @JavascriptInterface public String telegramDirectSave(String tok, String chat, boolean auto) { return TelegramDirect.saveConfig(app, tok, chat, auto); }
    @JavascriptInterface public void telegramDirectClear() { TelegramDirect.clearConfig(app); }
    @JavascriptInterface public void telegramDirectDetect(String tok) { TelegramDirect.detectChatIdAsync(app, tok); }
    @JavascriptInterface public void telegramDirectSend(String text, String kind) { TelegramDirect.sendAsync(app, text, kind); }

    @JavascriptInterface public void exportFile(String name, String mime, String base64, String mode) { activity.exportFile(name, mime, base64, mode); }
    @JavascriptInterface public void checkUpdate() { UpdateChecker.checkAsync(app); }
    @JavascriptInterface public void checkUpdateNow() { UpdateChecker.checkAsync(app); }
    @JavascriptInterface public void installUpdate(String url) { UpdateChecker.downloadAndInstall(app, url); }
    @JavascriptInterface public void hardReload() { activity.hardReload(); }
    @JavascriptInterface public void updateWidget(String title, String subtitle) { PizzaWidgetProvider.saveAndRefresh(app, title, subtitle); }
    @JavascriptInterface public void updateWidgetPlan(String title, String subtitle, String stepsJson) {
        PizzaWidgetProvider.savePlan(app, title, subtitle, stepsJson);
    }
    @JavascriptInterface public String fridayReminderStatus() { return FridayReminderScheduler.statusJson(app); }
    @JavascriptInterface public String setFridayReminder(boolean enabled, int hour, int minute) {
        if (enabled) activity.ensureNotificationPermission();
        return FridayReminderScheduler.configure(app, enabled, hour, minute);
    }

    @JavascriptInterface
    public void haptic(String kind) {
        try {
            Vibrator vib = Build.VERSION.SDK_INT >= 31
                    ? ((VibratorManager) app.getSystemService(Context.VIBRATOR_MANAGER_SERVICE)).getDefaultVibrator()
                    : (Vibrator) app.getSystemService(Context.VIBRATOR_SERVICE);
            if (vib == null || !vib.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 29) {
                int eff = "heavy".equals(kind) ? VibrationEffect.EFFECT_DOUBLE_CLICK
                        : ("click".equals(kind) ? VibrationEffect.EFFECT_CLICK : VibrationEffect.EFFECT_TICK);
                vib.vibrate(VibrationEffect.createPredefined(eff));
            } else {
                vib.vibrate(VibrationEffect.createOneShot(14, VibrationEffect.DEFAULT_AMPLITUDE));
            }
        } catch (Exception ignored) {}
    }
}
