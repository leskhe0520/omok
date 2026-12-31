package io.github.leskhe0520.omok;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Locale;

/** 게임 화면(assets/index.html)을 띄우고, 웹 화면이 못 하는 일(파일 저장, 소리 내어 읽기)만 돕는다. */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
    static final int PICK = 1, SAVE = 2;
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsUp, ttsReady;
    private String lang = Locale.getDefault().toLanguageTag();
    private ValueCallback<Uri[]> picking;
    private byte[] saving;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.indigo));
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF1B3B69);
        root.addView(web);
        setContentView(root);
        // 상태 줄, 이동 막대, 카메라 구멍을 피한다
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Bridge(), "OmokApp");
        web.setWebViewClient(new WebViewClient() {
            // 화면에 필요한 파일은 앱 안에서만 준다. 그 밖의 주소는 모두 빈 답을 준다
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme())) return null;
                if (HOST.equals(u.getHost()) && "/index.html".equals(u.getPath())) {
                    try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html")); }
                    catch (IOException e) { throw new IllegalStateException(e); }
                }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
            // 메모리가 모자라 화면 프로세스가 꺼지면 앱을 끄지 않고 화면만 다시 연다. 두던 판은 저장돼 있다
            @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                android.util.Log.w("omok", "render gone, crash=" + d.didCrash());
                recreate();
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return open(r.getUrl()); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picking != null) picking.onReceiveValue(null);
                picking = cb;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(i, PICK); } catch (ActivityNotFoundException e) { picking = null; cb.onReceiveValue(null); }
                return true;
            }
            @Override public boolean onCreateWindow(WebView v, boolean dialog, boolean gesture, android.os.Message m) { return false; }
        });
        tts = new TextToSpeech(this, st -> { ttsUp = st == TextToSpeech.SUCCESS; voice(); });
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { spoken(id); }
            @Override public void onError(String id) { spoken(id); }
        });
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        web.loadUrl(HOME);
    }

    // 게임에서 고른 언어의 목소리를 쓴다. 그 목소리가 없으면 읽지 않는다
    private void voice() { ttsReady = ttsUp && tts.setLanguage(Locale.forLanguageTag(lang)) >= 0; }

    private boolean open(Uri u) {
        if (HOST.equals(u.getHost())) return false;
        if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
        return true;
    }
    private void spoken(String id) { if ("1".equals(id)) runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript("window.__ttsDone&&__ttsDone()", null); }); }
    private void back() {
        // 첫 화면이면 앱을 나가고, 아니면 웹 화면의 뒤로 가기를 쓴다
        web.evaluateJavascript("document.body.dataset.s!='home'||!!document.querySelector('dialog[open]')", r -> { if ("true".equals(r) && web.canGoBack()) web.goBack(); else moveTaskToBack(true); });
    }
    // 안드로이드 12까지만 불린다. 13부터는 위의 OnBackInvokedDispatcher를 쓴다
    @android.annotation.SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }

    @Override protected void onActivityResult(int code, int result, Intent d) {
        super.onActivityResult(code, result, d);
        Uri one = result == RESULT_OK && d != null ? d.getData() : null;
        if (code == PICK && picking != null) {
            Uri[] all = one == null ? null : new Uri[]{one};
            if (result == RESULT_OK && d != null && d.getClipData() != null) {
                all = new Uri[d.getClipData().getItemCount()];
                for (int i = 0; i < all.length; i++) all[i] = d.getClipData().getItemAt(i).getUri();
            }
            picking.onReceiveValue(all);
            picking = null;
        } else if (code == SAVE) {
            if (one != null && saving != null) {
                try (OutputStream o = getContentResolver().openOutputStream(one)) { o.write(saving); toast(R.string.saved); }
                catch (IOException | NullPointerException e) { toast(R.string.save_failed); }
            }
            saving = null;
        }
    }
    private void toast(int t) { Toast.makeText(this, t, Toast.LENGTH_SHORT).show(); }

    @Override protected void onPause() { super.onPause(); web.onPause(); if (tts != null) tts.stop(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { if (tts != null) tts.shutdown(); web.destroy(); super.onDestroy(); }

    class Bridge {
        @JavascriptInterface public void save(String name, String b64, String type) {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            runOnUiThread(() -> {
                saving = data;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name);
                try { startActivityForResult(i, SAVE); } catch (ActivityNotFoundException e) { saving = null; toast(R.string.no_saver); }
            });
        }
        @JavascriptInterface public void speak(String t, int id) { if (ttsReady) tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(id)); else spoken(String.valueOf(id)); }
        @JavascriptInterface public void lang(String tag) { runOnUiThread(() -> { lang = tag; voice(); }); }
        @JavascriptInterface public void hush() { if (ttsReady) tts.stop(); }
    }
}
