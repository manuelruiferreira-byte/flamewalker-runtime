package com.holtron.theon.preview;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collections;

public final class TheonActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/theon-analyst.html";
    private static final int PICK = 1, SAVE = 2;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private String pending;

    private void notice(String value) {
        Toast.makeText(this,value,Toast.LENGTH_SHORT).show();
    }
    private void launch(Intent intent,int code) {
        try {
            startActivityForResult(intent,code);
        } catch (ActivityNotFoundException e) {
            notice("No document picker available");
            onActivityResult(code,RESULT_CANCELED,null);
        }
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root=new FrameLayout(this);
        root.setFitsSystemWindows(true);
        root.setBackgroundColor(0xff071218);
        web=new WebView(this);
        web.setBackgroundColor(0xff071218);
        root.addView(web,new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        WebSettings settings=web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req) {
                if(HOME.equals(req.getUrl().toString()) && req.isForMainFrame()) {
                    try {
                        return new WebResourceResponse("text/html","UTF-8",getAssets().open("theon-analyst.html"));
                    } catch(IOException e) {
                        throw new IllegalStateException(e);
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",
                    Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req) {
                Uri u=req.getUrl();
                if (req.isForMainFrame() && "https".equals(u.getScheme()) &&
                    Arrays.asList("chatgpt.com","gemini.google.com","claude.ai","grok.com",
                        "chat.deepseek.com","www.google.com").contains(u.getAuthority())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW,u));
                    } catch(ActivityNotFoundException e) {notice("No browser available");}
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if(picker!=null || !HOME.equals(view.getUrl()))return false;
                picker=callback;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                String[] types=params.getAcceptTypes();
                i.setType(types.length==1 && "image/*".equals(types[0])?"image/*":"*/*");
                launch(i,PICK);
                return true;
            }
            @Override public boolean onJsPrompt(WebView view,String url,String message,
                    String data,JsPromptResult result) {
                if(!HOME.equals(url)||!"THEON_SAVE_PACKET".equals(message))return false;
                if(pending!=null || data==null) {result.cancel();return true;}
                pending=data;
                result.confirm("");
                launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"theon-scholar.json"),SAVE);
                return true;
            }
        });
        web.loadUrl(HOME);
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        Uri uri=result==RESULT_OK && data!=null ? data.getData():null;
        if(uri!=null && !"content".equals(uri.getScheme()))uri=null;
        if(code==PICK && picker!=null) {
            picker.onReceiveValue(uri==null?null:new Uri[]{uri});
            picker=null;
        } else if(code==SAVE) {
            final String content=pending;
            pending=null;
            if(uri==null || content==null)return;
            final Uri dest=uri;
            new Thread(()->{
                try(OutputStream out=getContentResolver().openOutputStream(dest,"wt")){
                    if(out==null)throw new IOException();
                    out.write(content.getBytes(StandardCharsets.UTF_8));
                }catch(IOException|RuntimeException e){
                    runOnUiThread(()->notice("Could not save report"));
                    return;
                }
                runOnUiThread(()->notice("Scholar packet saved"));
            }).start();
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("(function(){const m=document.querySelector('.modal.open');if(m){closeModal(m.id);return true}if(!document.body.classList.contains('reviewing')){document.getElementById('returnReview').click();return true}return false})()",
            value->{if(!"true".equals(value))finish();});
    }
    @Override protected void onDestroy(){
        if(picker!=null)picker.onReceiveValue(null);
        web.destroy();
        super.onDestroy();
    }
}
