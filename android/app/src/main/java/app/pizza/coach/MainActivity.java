package app.pizza.coach;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import org.json.JSONObject;

import java.io.File;

public class MainActivity extends Activity {
    private static final int REQ_NOTIF = 101;
    private static final int REQ_FILE = 102;
    private static volatile MainActivity active;
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        active = this;
        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#0B0807"));
        setContentView(webView);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setDatabaseEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        try { webView.clearCache(true); } catch (Exception ignored) {}

        webView.addJavascriptInterface(new NativeBridge(this), "PizzaNative");
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = cb;
                try {
                    startActivityForResult(params.createIntent(), REQ_FILE);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }
        });
        webView.loadUrl(BuildConfig.START_URL);
    }

    @Override protected void onDestroy() {
        if (active == this) active = null;
        super.onDestroy();
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == REQ_FILE && fileCallback != null) {
            Uri[] out = (res == RESULT_OK && data != null && data.getData() != null) ? new Uri[]{data.getData()} : null;
            fileCallback.onReceiveValue(out);
            fileCallback = null;
        }
    }

    void ensureNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
        }
    }

    void applyTheme(final String hex, final boolean dark) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    int c = Color.parseColor(hex);
                    Window w = getWindow();
                    w.setStatusBarColor(c);
                    w.setNavigationBarColor(c);
                    WindowInsetsControllerCompat ctrl = WindowCompat.getInsetsController(w, w.getDecorView());
                    if (ctrl != null) {
                        ctrl.setAppearanceLightStatusBars(!dark);
                        ctrl.setAppearanceLightNavigationBars(!dark);
                    }
                } catch (Exception ignored) {}
            }
        });
    }

    void setKeepScreenOn(final boolean on) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    void exportFile(final String name, final String mime, final String base64, final String mode) {
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                    if (bytes.length > ExportFiles.MAX_BYTES) return;
                    String safeName = ExportNames.safeName(name);
                    String safeMime = ExportNames.safeMime(mime);
                    File f = ExportFiles.writeCache(MainActivity.this, safeName, bytes);
                    Uri uri = FileProvider.getUriForFile(MainActivity.this, "app.pizza.coach.files", f);
                    Intent share = new Intent(Intent.ACTION_SEND)
                            .setType(safeMime)
                            .putExtra(Intent.EXTRA_STREAM, uri)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(share, "Condividi"));
                } catch (Exception ignored) {}
            }
        }, "pizza-export").start();
    }

    void hardReload() {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    if (webView != null) {
                        webView.clearCache(true);
                        webView.loadUrl(BuildConfig.START_URL);
                    }
                } catch (Exception ignored) {}
            }
        });
    }

    static void notifyJs(final String fn, final String payload) {
        final MainActivity a = active;
        if (a == null || a.webView == null) return;
        a.runOnUiThread(new Runnable() {
            @Override public void run() {
                try {
                    String arg = payload == null ? "null" : JSONObject.quote(payload);
                    a.webView.evaluateJavascript("window." + fn + " && window." + fn + "(" + arg + ");", null);
                } catch (Exception ignored) {}
            }
        });
    }
}
