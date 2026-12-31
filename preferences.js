// Appearance is separate from poster colors and from editing/export logic.
const kpsPalettes={
 Jade:['#196d63','#82c6b8','#f2f5f4','#101415','#466a86','#95b3c8','#926339','#d0aa80'],
 Ocean:['#245d98','#9acbff','#f1f5fa','#101822','#346ead','#9acbff','#926339','#e7bd8c'],
 Iris:['#6549a1','#c8b6ff','#f6f4fa','#181620','#6553a2','#c8b6ff','#926339','#e7bd8c'],
 Sand:['#89502e','#ecc29b','#faf6ef','#201b18','#6c726a','#bac7b8','#89502e','#ecc29b']
};
function applyAppPalette(key){
 if(!Object.hasOwn(kpsPalettes,key))key='Jade';
 localStorage.kpsPalette=key;
 const root=document.documentElement,dark=root.classList.contains('dark'),p=kpsPalettes[key],a=p[+dark],wash=p[2+Number(dark)];
 // Jade retains the exact current UI colors; other palettes match the previous site's choices.
 const jade=key==='Jade';
 const vars={a,wash,paper:dark?(jade?'#1b2021':'color-mix(in srgb,'+wash+' 91%, white)'):'#fff',ink:dark?'#e2e8e6':'#24312f',muted:dark?'#a2b1ae':'#596d68',btn:dark?(jade?'#102924':wash):'#fff',line:jade?(dark?'#303a3a':'#dce5e2'):'color-mix(in srgb,'+wash+' 82%, '+a+')',tone:jade?(dark?'#203b38':'#def0eb'):'color-mix(in srgb,'+wash+' 84%, '+a+')',field:jade?(dark?'#222a2b':'#f7faf9'):'color-mix(in srgb,'+wash+' 92%, '+a+')',blue:p[4+Number(dark)],sand:p[6+Number(dark)]};
 for(const [k,v] of Object.entries(vars))root.style.setProperty('--'+k,v);
}
function smartPref(k){const fallback={float:false,guides:true,snap:true,handles:true,reuse:false};return (localStorage['kps_smart_'+k]??(localStorage['kps_'+k]??(fallback[k]?'1':'0')))==='1'}
function setSmartPref(key,on){localStorage['kps_smart_'+key]=on?'1':'0';window.__smartTemplateEditor?.refreshPreferences?.()}
function setAppPalette(key){applyAppPalette(key);preferences()}
function preferences(){
 const opts=[['float','Floating text toolbar'],['guides','Alignment guides'],['snap','Snap to centre'],['handles','Adjustment handles'],['reuse','Remember last text style']];
 const smartOpen=!!document.getElementById('smartStudio')?.classList.contains('open');
 const rows=(smart)=>opts.map(([k,label])=>'<label class=kpsSettingLine><span>'+(smart&&k==='handles'?'Selection outline':label)+'</span><input type=checkbox '+((smart?smartPref(k):pref(k))?'checked':'')+' onchange="'+(smart?'setSmartPref':'setPref')+'(\''+k+'\',this.checked)"></label>').join('');
 show('Settings',H('Appearance')+row(['Light','Dark','Auto'].map(v=>B(v==='Auto'?'monitor':v==='Light'?'sun':'moon',v,"theme('"+v+"');preferences()",mode===v?'on':'')).join(''))+
 '<p>Auto follows your device theme.</p>'+H('App theme')+'<div class=kpsPalettes>'+Object.entries(kpsPalettes).map(([k,v])=>B('','<span class=kpsThemeDot style="background:'+v[+document.documentElement.classList.contains('dark')]+'"></span>'+k,"setAppPalette('"+k+"')",localStorage.kpsPalette===k?'on':'')).join('')+'</div>'+
 '<details '+(!smartOpen?'open':'')+'><summary>Photo Editor preferences</summary>'+rows(false)+'</details><details '+(smartOpen?'open':'')+'><summary>Smart Templates preferences</summary>'+rows(true)+'</details>'+B('check','Done','dialog.close()','primary wide'))
}
