from pathlib import Path
root=Path("web-assets")
index=root/"index.html"
s=index.read_text()
assert '<html lang=en>' in s and '</html>' in s
s=s.replace('<html lang=en>','<html lang=en class=kpsAndroid>',1)
# App footer is hidden; Android's own download is not advertised inside the app.
s=s.replace('<script defer src="studio-bundle.js?v=39"></script>', '<script>try{if(!localStorage.kpsMode)localStorage.kpsMode="Dark";if(!localStorage.kpsPalette)localStorage.kpsPalette="Liquid Glass";}catch{}</script><link rel="stylesheet" href="kps-android.css"><script defer src="studio-bundle.js?v=39"></script><script defer src="kps-android.js"></script>')
assert 'kps-android.js' in s
index.write_text(s)
smart=root/"smart.js"
s=smart.read_text()
anchor='async function close(){if(!state)return true;'
assert s.count(anchor)==1
back='''async function androidBack(){
 if(!state)return true;
 if(paintView){paintView=null;panel();schedule();return true}
 if(fontView){fontView=false;panel();return true}
 const r=el('smartStudio');
 if(r.classList.contains('stExpanded')){r.classList.remove('stExpanded');schedule();return true}
 if(reorderMode){toggleReorder();return true}
 if(showFloat){showFloat=false;updateFloatingToolbar();return true}
 if(matchMedia('(max-width:740px)').matches&&el('stSide').getBoundingClientRect().height>72){r.style.setProperty('--stSheet','36px');return true}
 if(dirtySmart){
   clearTimeout(autosave);
   const choice=await window.KPSNavChoice('Save changes?','Save your current template before returning to the homepage?',[
     {key:'save',label:'Save and return',primary:true},{key:'discard',label:'Discard unsaved changes'},{key:'stay',label:'Stay here'}]);
   if(choice==='stay'){if(dirtySmart)later();return true}
   if(choice==='discard'){clearTimeout(autosave);dirtySmart=false}
 }
 await close();return true
}
'''
s=s.replace(anchor,back+anchor,1)
anchor='backup,close,refreshPreferences,fontEncodingChanged,webBack,cineDispatch:smartCineDispatch};'
assert s.count(anchor)==1
s=s.replace(anchor,'backup,close,refreshPreferences,fontEncodingChanged,webBack,cineDispatch:smartCineDispatch,androidBack};',1)
smart.write_text(s)
