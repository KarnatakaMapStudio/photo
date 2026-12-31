package in.karnataka.photostudio.app;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String HOME="https://appassets.androidplatform.net/";
    private WebView browser;
    private ValueCallback<Uri[]> picker;
    private final Exporter exporter=new Exporter();

    private void message(String s) {
        runOnUiThread(new Runnable(){public void run(){Toast.makeText(MainActivity.this,s,Toast.LENGTH_LONG).show();}});
    }
    private static String mime(String n) {
        switch(n.substring(n.lastIndexOf('.')+1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "js": return "application/javascript";
            case "css": return "text/css";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "jpg": return "image/jpeg";
            case "webp": return "image/webp"; case "ttf":return "font/ttf"; case "kps":return "application/octet-stream";
            case "json": return "application/json";
            case "csv": return "text/csv";
            case "zip": return "application/zip";
            case "woff": return "font/woff"; case "otf": return "font/otf"; case "woff2": return "font/woff2";
            case "txt": return "text/plain";
            default: return "application/octet-stream";
        }
    }
    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        browser=new WebView(this);
        android.widget.FrameLayout shell=new android.widget.FrameLayout(this);shell.addView(browser);
        if(android.os.Build.VERSION.SDK_INT>=35){
            getWindow().setDecorFitsSystemWindows(false);
            shell.setOnApplyWindowInsetsListener(new android.view.View.OnApplyWindowInsetsListener(){public android.view.WindowInsets onApplyWindowInsets(android.view.View v,android.view.WindowInsets insets){
                android.graphics.Insets z=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout()|android.view.WindowInsets.Type.ime());
                v.setPadding(z.left,z.top,z.right,z.bottom);
                return insets;}
            });
        }
        setContentView(shell);
        WebSettings config=browser.getSettings();
        config.setAllowFileAccess(false);
        config.setAllowContentAccess(false);
        config.setJavaScriptEnabled(true);
        config.setDomStorageEnabled(true);
        browser.addJavascriptInterface(exporter,"Phone");
        browser.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest req){
                Uri u=req.getUrl();
                String path=u.getPath();
                if(u.toString().startsWith(HOME)&&path!=null&&path.matches("/[a-zA-Z0-9_. ()-]+(?:/[a-zA-Z0-9_. ()-]+)*")&&!path.contains("..")){
                    String n=path.substring(1);
                    try{return new WebResourceResponse(mime(n),null,getAssets().open(n));}
                    catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){
                Uri uri=req.getUrl();
                if(req.isForMainFrame()&&"https".equals(uri.getScheme())&&!uri.toString().startsWith(HOME)){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}
                    catch(ActivityNotFoundException e){message("Browser unavailable");}
                }
                return true;
            }
        });
        browser.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams p){
                if(picker!=null)picker.onReceiveValue(null);
                picker=cb;
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType(p.getAcceptTypes().length==1&&"image/*".equals(p.getAcceptTypes()[0])?"image/*":"*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE,p.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE).addCategory(Intent.CATEGORY_OPENABLE),7);}
                catch(ActivityNotFoundException e){picker=null;cb.onReceiveValue(null);}
                return true;
            }
        });
        browser.loadUrl(HOME+"index.html");
    }
    @Override protected void onActivityResult(int id,int result,Intent data){
        super.onActivityResult(id,result,data);
        if(id==7&&picker!=null){
            if(result==RESULT_OK&&data!=null&&data.getClipData()!=null){ClipData c=data.getClipData();java.util.ArrayList<Uri> a=new java.util.ArrayList<>();for(int i=0;i<c.getItemCount();i++){Uri x=c.getItemAt(i).getUri();if(x!=null&&"content".equals(x.getScheme()))a.add(x);}picker.onReceiveValue(a.toArray(new Uri[0]));picker=null;return;}
            Uri u=result==RESULT_OK&&data!=null?data.getData():null;
            picker.onReceiveValue(u!=null&&"content".equals(u.getScheme())?new Uri[]{u}:null);
            picker=null;
        }
    }
    @Override public void onBackPressed(){
        browser.evaluateJavascript("(()=>{let d=document.querySelector('dialog[open]');if(d){d.close();return true}return window.back?back():false})()",new ValueCallback<String>(){public void onReceiveValue(String r){if(!"true".equals(r))finish();}});
    }
    @Override protected void onDestroy(){
        browser.destroy();
        exporter.cancel();
        super.onDestroy();
    }
    public final class Exporter {
        private Uri uri;
        private OutputStream stream;
        @JavascriptInterface public synchronized boolean begin(String name) {
            if(uri!=null||name==null||!name.toLowerCase(Locale.ROOT).matches(".+[.](png|jpg|webp|kps)"))return false;
            ContentValues values=new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME,name.replace('/','-').replace('\\','-'));
            values.put(MediaStore.MediaColumns.MIME_TYPE,mime(name));
            values.put(MediaStore.MediaColumns.RELATIVE_PATH,"Download/Karnataka Photo Studio");
            values.put(MediaStore.MediaColumns.IS_PENDING,1);
            try{
                uri=getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);
                if(uri==null)throw new IOException();
                stream=getContentResolver().openOutputStream(uri);
                if(stream==null)throw new IOException();
                return true;
            }catch(Exception e){cancel();message("Cannot create download");return false;}
        }
        @JavascriptInterface public synchronized boolean write(String data) {
            try{stream.write(Base64.decode(data,Base64.DEFAULT));return true;}
            catch(Exception e){return false;}
        }
        @JavascriptInterface public synchronized void finish(boolean ok) {
            try{
                if(!ok)throw new IOException();
                stream.close();
                ContentValues values=new ContentValues();
                values.put(MediaStore.MediaColumns.IS_PENDING,0);
                if(getContentResolver().update(uri,values,null,null)!=1)throw new IOException();
                uri=null;stream=null;
                message("Saved in Downloads / Karnataka Photo Studio");
            }catch(Exception e){cancel();message("Save failed. Check free storage.");}
        }
        synchronized void cancel(){
            if(stream!=null)try{stream.close();}catch(IOException ignored){}
            if(uri!=null)try{getContentResolver().delete(uri,null,null);}catch(Exception ignored){}
            uri=null;stream=null;
        }
    }
}
