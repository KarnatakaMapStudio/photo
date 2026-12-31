/* Smart Templates loads only when opened. Draft listing does not load the editor. */
let stLoadPromise;
function stLoadEditor(){
 if(window.__smartTemplateEditor)return Promise.resolve(window.__smartTemplateEditor);
 if(stLoadPromise)return stLoadPromise;
 stLoadPromise=new Promise((resolve,reject)=>{
   let css=document.createElement('link');css.rel='stylesheet';css.href='smart.css?v=28';
   let js=document.createElement('script');js.src='smart.js?v=28';
   let cssReady=new Promise(ok=>{css.onload=ok;css.onerror=ok});js.onload=()=>window.__smartTemplateEditor?cssReady.then(()=>resolve(window.__smartTemplateEditor)):reject(new Error('Smart Templates did not initialize'));
   js.onerror=()=>reject(new Error('Smart Templates failed to load'));
   document.head.append(css,js);
 }).catch(e=>{stLoadPromise=null;if(typeof msg==='function')msg('Smart Templates could not load. Please try again.');throw e});
 return stLoadPromise;
}
async function stListDrafts(){
 if(window.__smartTemplateEditor)return window.__smartTemplateEditor.listDrafts();
 try{let db=await new Promise((ok,no)=>{let r=indexedDB.open('KPSSmartTemplates',1);r.onupgradeneeded=()=>r.result.createObjectStore('templates',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=no});let list=await new Promise((ok,no)=>{let r=db.transaction('templates').objectStore('templates').getAll();r.onsuccess=()=>ok(r.result);r.onerror=no});db.close();return list.map(a=>({smart:true,p:{id:a.id,name:a.name||'Template '+(Number(a.kind)+1),ratio:a.kind===0?'1:1':a.ratio||'1:1'},date:a.updated||Date.now()}))}catch{return []}
}
window.ST={listDrafts:stListDrafts};
for(let name of ['gallery','open','resume','remove','importProject','importData','draftRename','duplicate','draftBackup','exportImage','exportPreview','backup','close']){
 window.ST[name]=(...args)=>stLoadEditor().then(editor=>editor[name](...args)).catch(e=>console.error(e))
}
