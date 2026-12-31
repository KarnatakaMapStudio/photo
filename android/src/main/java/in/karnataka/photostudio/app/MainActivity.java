package in.karnataka.photostudio.app;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.*;
import android.widget.*;
import android.app.Dialog;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import org.json.JSONObject;
import java.io.*;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String HOME="https://appassets.androidplatform.net/";
    private WebView browser;
    private ValueCallback<Uri[]> picker;
    private final Exporter exporter=new Exporter();
    private FrameLayout shell;
    private OnBackInvokedCallback backCallback;
    private volatile int[] appearance={0xff1b2021,0xffe2e8e6,0xff82c6b8,0xff102924,0xff303a3a,0xff101415};
    private volatile boolean glass=false, darkTheme=true;

    private int dp(float n){ return Math.round(n*getResources().getDisplayMetrics().density); }
    private GradientDrawable surface(int fill,int edge,float corner){
        GradientDrawable drawable=new GradientDrawable();
        drawable.setColor(fill); drawable.setCornerRadius(dp(corner));
        if(edge!=0)drawable.setStroke(dp(1),edge);
        return drawable;
    }
    private void dialogColors(){
        if(shell==null)return;
        shell.setBackgroundColor(appearance[5]);
        if(android.os.Build.VERSION.SDK_INT>=30){
            android.view.WindowInsetsController c=getWindow().getInsetsController();
            if(c!=null){
                int flags=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(darkTheme?0:flags,flags);
            }
        }
    }
    private void themedDialog(String heading,String content,String positive,String negative,String preset,java.util.function.Consumer<String> accept,Runnable decline){
        final int[] c=appearance;
        Dialog popup=new Dialog(this);
        popup.requestWindowFeature(Window.FEATURE_NO_TITLE);
        LinearLayout box=new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);box.setPadding(dp(22),dp(20),dp(22),dp(16));
        GradientDrawable background=surface(c[0],c[4],20);
        if(glass){
            background.setOrientation(GradientDrawable.Orientation.TL_BR);
            background.setColors(new int[]{c[0],c[5]});
        }
        box.setBackground(background);
        TextView title=new TextView(this); title.setText(heading);title.setTextSize(19);title.setTypeface(Typeface.DEFAULT,Typeface.BOLD);title.setTextColor(c[1]);
        box.addView(title);
        ScrollView scroll=new ScrollView(this);TextView body=new TextView(this);body.setText(content);body.setTextSize(16);body.setTextColor(c[1]);body.setLineSpacing(dp(3),1f);scroll.addView(body);
        LinearLayout.LayoutParams textParams=new LinearLayout.LayoutParams(-1,-2);textParams.topMargin=dp(14);textParams.bottomMargin=dp(16);
        box.addView(scroll,textParams);
        EditText input=preset==null?null:new EditText(this);
        if(input!=null){input.setSingleLine(true);input.setText(preset);input.setTextColor(c[1]);input.setHintTextColor(c[1]);input.setPadding(dp(12),dp(10),dp(12),dp(10));input.setBackground(surface(c[5],c[4],10));box.addView(input,new LinearLayout.LayoutParams(-1,-2));}
        LinearLayout row=new LinearLayout(this);row.setOrientation(LinearLayout.HORIZONTAL);row.setGravity(Gravity.END);
        LinearLayout.LayoutParams rowParams=new LinearLayout.LayoutParams(-1,-2);rowParams.topMargin=dp(10);box.addView(row,rowParams);
        final boolean[] decided={false};
        Runnable cancel=()->{ if(!decided[0]){decided[0]=true;decline.run();} };
        if(negative!=null){
            Button no=new Button(this);no.setText(negative);no.setAllCaps(false);no.setTextColor(c[1]);no.setBackground(surface(c[0],c[4],12));no.setMinHeight(dp(46));no.setPadding(dp(16),0,dp(16),0);
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-2,dp(46));lp.rightMargin=dp(8);row.addView(no,lp);
            no.setOnClickListener(v->{cancel.run();popup.dismiss();});
        }
        Button yes=new Button(this);yes.setText(positive);yes.setAllCaps(false);yes.setTextColor(c[3]);yes.setBackground(surface(c[2],0,12));yes.setMinHeight(dp(46));yes.setPadding(dp(22),0,dp(22),0);
        row.addView(yes,new LinearLayout.LayoutParams(-2,dp(46)));
        yes.setOnClickListener(v->{if(!decided[0]){decided[0]=true;accept.accept(input==null?"":input.getText().toString());}popup.dismiss();});
        popup.setContentView(box);popup.setCanceledOnTouchOutside(false);popup.setOnCancelListener(d->cancel.run());popup.setOnDismissListener(d->cancel.run());
        Window win=popup.getWindow();
        if(win!=null){win.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));win.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);WindowManager.LayoutParams a=win.getAttributes();a.dimAmount=.48f;win.setAttributes(a);}
        popup.show();
        if(win!=null)win.setLayout(Math.min(getResources().getDisplayMetrics().widthPixels-dp(32),dp(420)),-2);
    }
    private String alertTitle(String s){return s.startsWith("Choose between 2 and 10 photos")?"Select photos":s.startsWith("Export failed")?"Export failed":"Karnataka Photo Studio";}
    private void handleBack(){
        if(browser==null||isFinishing())return;
        browser.evaluateJavascript("(()=>{if(typeof window.KPSAndroidBack==='function'){window.KPSAndroidBack();return true;}return false;})()",result->{
            if(!"true".equals(result)&&!isFinishing())themedDialog("Exit Photo Studio","Close Karnataka Photo Studio?","Exit","Stay",null,v->finish(),()->{});
        });
    }

    private TextView currentNotice;
    private void themedNotice(String s){
        if(shell==null||isFinishing())return;
        if(currentNotice!=null)shell.removeView(currentNotice);
        final int[] c=appearance;
        TextView notice=new TextView(this);
        notice.setText(s);notice.setTextColor(c[1]);notice.setTextSize(15);
        notice.setPadding(dp(16),dp(12),dp(16),dp(12));notice.setGravity(Gravity.CENTER);
        GradientDrawable bg=surface(c[0],c[4],14);
        if(glass){bg.setOrientation(GradientDrawable.Orientation.TL_BR);bg.setColors(new int[]{c[0],c[5]});}
        notice.setBackground(bg);notice.setElevation(dp(6));
        FrameLayout.LayoutParams lp=new FrameLayout.LayoutParams(-2,-2,Gravity.BOTTOM|Gravity.CENTER_HORIZONTAL);
        lp.setMargins(dp(20),0,dp(20),dp(88));notice.setMaxWidth(Math.min(getResources().getDisplayMetrics().widthPixels-dp(40),dp(420)));
        shell.addView(notice,lp);currentNotice=notice;
        notice.postDelayed(()->{if(shell!=null)shell.removeView(notice);if(currentNotice==notice)currentNotice=null;},2900);
    }
    private void message(String s) {
        runOnUiThread(()->{
            if(browser!=null&&!isFinishing())browser.evaluateJavascript("(()=>{if(typeof msg==='function'){msg("+JSONObject.quote(s)+");return true;}return false;})()",r->{if(!"true".equals(r)&&!isFinishing())themedNotice(s);});
        });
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
        shell=new FrameLayout(this);
        shell.addView(browser,new FrameLayout.LayoutParams(-1,-1));
        if(android.os.Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().setStatusBarColor(Color.TRANSPARENT);
            getWindow().setNavigationBarColor(Color.TRANSPARENT);
            shell.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets z=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(z.left,z.top,z.right,z.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(shell); shell.requestApplyInsets();dialogColors();
        if(android.os.Build.VERSION.SDK_INT>=33){
            backCallback=()->handleBack();
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,backCallback);
        }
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
            @Override public boolean onJsAlert(WebView w,String url,String text,JsResult result){
                themedDialog(alertTitle(text),text,"OK",null,null,v->result.confirm(),()->result.confirm());return true;
            }
            @Override public boolean onJsConfirm(WebView w,String url,String text,JsResult result){
                themedDialog("Confirm",text,"Continue","Cancel",null,v->result.confirm(),()->result.cancel());return true;
            }
            @Override public boolean onJsPrompt(WebView w,String url,String text,String defaultValue,JsPromptResult result){
                themedDialog("Karnataka Photo Studio",text,"OK","Cancel",defaultValue==null?"":defaultValue,v->result.confirm(v),()->result.cancel());return true;
            }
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
    @Override public void onBackPressed(){handleBack();}
    @Override protected void onDestroy(){
        if(android.os.Build.VERSION.SDK_INT>=33&&backCallback!=null)getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
        if(browser!=null){browser.destroy();browser=null;}
        exporter.cancel();super.onDestroy();
    }
    public final class Exporter {
        @JavascriptInterface public void setAppearance(String panel,String ink,String accent,String button,String line,String wash,boolean glossy,boolean night){
            try{
                int[] parsed={Color.parseColor(panel),Color.parseColor(ink),Color.parseColor(accent),Color.parseColor(button),Color.parseColor(line),Color.parseColor(wash)};
                appearance=parsed;glass=glossy;darkTheme=night;runOnUiThread(()->dialogColors());
            }catch(IllegalArgumentException ignored){}
        }
        @JavascriptInterface public void exitApp(){runOnUiThread(()->{if(!isFinishing())MainActivity.this.finish();});}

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
