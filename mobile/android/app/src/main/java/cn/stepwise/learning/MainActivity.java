package cn.stepwise.learning;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

import java.net.URI;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = getBridge().getWebView();
        if (webView != null) {
            webView.addJavascriptInterface(new UpdateBridge(this), "StepwiseUpdate");
        }
    }

    public static class UpdateBridge {
        private final MainActivity activity;

        UpdateBridge(MainActivity activity) {
            this.activity = activity;
        }

        @JavascriptInterface
        public void download(String url) {
            if (url == null) return;
            final String safeUrl;
            try {
                URI uri = new URI(url);
                if (!"https".equalsIgnoreCase(uri.getScheme())) return;
                if (!"github.com".equalsIgnoreCase(uri.getHost())) return;
                if (uri.getPath() == null || !uri.getPath().contains("/releases/download/")) return;
                safeUrl = uri.toString();
            } catch (Exception ignored) {
                return;
            }
            activity.runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(safeUrl));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                } catch (Exception ignored) {
                    // The release page link remains available in the settings card.
                }
            });
        }
    }
}

