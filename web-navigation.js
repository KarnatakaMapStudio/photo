// Browser Back closes the current editor or temporary view before leaving the
// site. Android's native host continues using its own hardware Back handler.
let webNavBusy=false,webNavLeaving=false,webNavTimer;
const webNavKey='kpsEditorView';
function webNavActive(){
 return !landing||!!document.getElementById('smartStudio')?.classList.contains('open')||!!document.getElementById('homeSearch')||dialog.open
}
function syncWebNav(){
 if(window.Phone||webNavBusy||webNavLeaving)return;
 const active=webNavActive(),marked=!!history.state?.[webNavKey];
 if(active&&!marked){history.pushState({...history.state,[webNavKey]:true},'');return}
 if(!active&&marked){webNavLeaving=true;history.back()}
}
function scheduleWebNavSync(){clearTimeout(webNavTimer);webNavTimer=setTimeout(syncWebNav,250)}
async function handleWebBack(){
 if(dialog.open){dialog.close();return}
 const smart=document.getElementById('smartStudio');
 if(smart?.classList.contains('open')){
  if(typeof window.__smartTemplateEditor?.webBack==='function')await window.__smartTemplateEditor.webBack();
  else await ST.close();
  return
 }
 if(!landing){
  if(typeof paintSession!=='undefined'&&paintSession){cancelPicker();return}
  if(typeof fontView!=='undefined'&&fontView){closeFonts(true);return}
  if(document.body.classList.contains('full')){document.body.classList.remove('full');return}
  if(typeof clean!=='undefined'&&clean){clearView();return}
  if(document.getElementById('floatBar')&&!document.getElementById('floatBar').hidden){dismissFloat();return}
  await home();return
 }
 if(document.getElementById('homeSearch'))await home()
}
window.addEventListener('popstate',async ()=>{
 if(window.Phone)return;
 if(webNavLeaving){webNavLeaving=false;syncWebNav();return}
 if(webNavBusy||history.state?.[webNavKey]||!webNavActive())return;
 webNavBusy=true;
 try{await handleWebBack()}catch(e){console.error(e);msg('Could not go back. Your project remains open.')}
 finally{webNavBusy=false;if(webNavActive())syncWebNav()}
});
