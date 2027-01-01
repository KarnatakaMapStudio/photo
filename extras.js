const extraFonts=['Hubballi','Akaya Kanadaka','Bebas Neue','League Spartan','Archivo Black','Bangers','DM Sans','Inter','Playfair Display','Pacifico','Dancing Script','Righteous','Cinzel','Outfit']
let savedFonts={},fontDb,loadedFaces=new Map(),fontMeta=Object.create(null),fontImporting=false
const validFamily=k=>typeof k==='string'&&/^(Custom \d+|Imported [a-zA-Z0-9 -]{1,75})$/.test(k)
const fontExt=/\.(ttf|otf|woff2?)$/i, fontFileMax=32*1024**2, fontArchiveMax=200*1024**2
const fontBuiltinInfo=k=>['Anek Kannada','Noto Sans Kannada','Noto Serif Kannada','Baloo Tamma 2','Tiro Kannada','Hubballi','Akaya Kanadaka'].includes(k)?'unicode':'latin'
const knownNudi=s=>/(?:^|[^a-z])nudi(?:[^a-z]|web|kvk|akshar|$)|(?:^|[^a-z])akshra(?:[^a-z]|$)/i.test(s)&&!/(?:unicode|\buni\b)/i.test(s)
const fontMode=k=>{const m=fontMeta[k];return m?.mode&&m.mode!=='auto'?m.mode:m?.detected||(knownNudi(k)?'legacy':validFamily(k)?'unknown':fontBuiltinInfo(k))}
const fontModeLabel=k=>fontMeta[k]?.mode==='unicode'?'Unicode / English':({legacy:'Nudi ASCII',unicode:'Unicode Kannada',latin:'English / Unicode',unknown:'Check encoding'}[fontMode(k)]||'Unicode')
const fontName=k=>fontMeta[k]?.name||k.replace(/^Imported /,'')
const fontModeOptions=[['auto','Auto detect'],['unicode','Unicode / English'],['legacy','Nudi-compatible ASCII']]
function fontEncodingUI(k){
 if(!validFamily(k))return ''
 const m=fontMeta[k],id=esc(k);
 return '<label class="kps-font-encoding"><span>Font encoding · '+esc(fontModeLabel(k))+'</span><select aria-label="Font encoding" onchange="setFontEncoding(&quot;'+id+'&quot;,this.value)">'+fontModeOptions.map(([v,t])=>'<option value="'+v+'" '+((m?.mode||'auto')===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
}
function fontBytes(url){let raw=atob(url.slice(url.indexOf(',')+1)),b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);return b}
function inspectFont(bytes,hint=''){
 // Read the actual sfnt/WOFF character map; filenames only help identify legacy mappings.
 let b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),v=new DataView(b.buffer,b.byteOffset,b.byteLength),tables={},family='',name='',style='',variable=false,hasKannada=false,hasLatin=false,readable=false
 const tag=(o)=>String.fromCharCode(...b.subarray(o,o+4))
 try{
  let signature=tag(0),woff=signature==='wOFF',sfnt=signature==='OTTO'||signature==='true'||signature==='typ1'||v.getUint32(0)===0x10000
  if(!woff&&!sfnt){if(signature!=='wOF2')throw Error('Unsupported font data');return {detected:knownNudi(hint)?'legacy':/unicode|\buni\b/i.test(hint)?'unicode':'unknown',name:hint,variable:false,readable:false}}
  let count=v.getUint16(woff?12:4),base=woff?44:12,step=woff?20:16
  if(count<1||count>512||base+count*step>b.length)throw Error('Invalid font tables')
  for(let i=0;i<count;i++){
   let o=base+i*step,t=tag(o),start=v.getUint32(o+(woff?4:8)),len=v.getUint32(o+(woff?8:12)),orig=woff?v.getUint32(o+12):len
   if(start>b.length||len>b.length-start||orig>fontFileMax)continue
   tables[t]={start,len,orig}
  }
  const table=t=>{let x=tables[t];if(!x)return null;let a=b.subarray(x.start,x.start+x.len);if(woff&&x.len!==x.orig)a=fflate.unzlibSync(a,{out:new Uint8Array(x.orig)});return new DataView(a.buffer,a.byteOffset,a.byteLength)}
  variable=!!tables.fvar
  let n=table('name'),names={}
  if(n&&n.byteLength>=6){
   let cnt=n.getUint16(2),strings=n.getUint16(4)
   for(let i=0;i<cnt&&6+12*i+12<=n.byteLength;i++){let o=6+12*i,id=n.getUint16(o+6),platform=n.getUint16(o),lang=n.getUint16(o+4),len=n.getUint16(o+8),start=strings+n.getUint16(o+10);if(![1,2,4,6,16,17].includes(id)||len>2048||start+len>n.byteLength)continue;let rank=(platform===3?4:platform===0?3:1)+(lang===1033?2:0);if(names[id]?.rank>=rank)continue;let a=new Uint8Array(n.buffer,n.byteOffset+start,len),s=new TextDecoder(platform===0||platform===3?'utf-16be':'latin1').decode(a).replace(/\0/g,'').trim();if(s)names[id]={s,rank}}
   family=names[16]?.s||names[1]?.s||'';style=names[17]?.s||names[2]?.s||'';name=names[4]?.s||family+(style&&!/^(regular|normal)$/i.test(style)?' '+style:'')
  }
  let c=table('cmap'),codes=[0x0C85,0x0C86,0x0C95,0x0C95+1,0x0C97,0x0C9A,0x0CA8,0x0CAE,0x0CB0,0x0CB8,0x0CB9],latin=[65,66,90,97,98,122]
  if(c&&c.byteLength>=4){
   let result=new Set(),cnt=c.getUint16(2)
   for(let i=0;i<cnt&&4+i*8+8<=c.byteLength;i++){
    let o=4+i*8,p=c.getUint16(o),enc=c.getUint16(o+2),a=c.getUint32(o+4);if((p!==0&&!(p===3&&(enc===1||enc===10||enc===0)))||a+6>c.byteLength)continue
    let fmt=c.getUint16(a)
    const glyph=cp=>{
     if(fmt===0)return cp<256&&a+6+cp<c.byteLength?c.getUint8(a+6+cp):0
     if(fmt===6){let start=c.getUint16(a+6),n=c.getUint16(a+8),pos=a+10+(cp-start)*2;return cp>=start&&cp<start+n&&pos+2<=c.byteLength?c.getUint16(pos):0}
     if(fmt===4&&a+16<=c.byteLength){
      let n=c.getUint16(a+6)/2,end=a+14,start=end+2*n+2,delta=start+2*n,range=delta+2*n
      if(n>10000||range+2*n>c.byteLength)return 0
      for(let j=0;j<n;j++){let e=c.getUint16(end+2*j);if(cp>e)continue;let s=c.getUint16(start+2*j);if(cp<s)return 0;let d=c.getInt16(delta+2*j),r=c.getUint16(range+2*j);if(!r)return (cp+d)&65535;let pos=range+2*j+r+2*(cp-s);if(pos+2>c.byteLength)return 0;let g=c.getUint16(pos);return g?(g+d)&65535:0}
     }
     if((fmt===12||fmt===13)&&a+16<=c.byteLength){let n=c.getUint32(a+12);if(n>100000||a+16+12*n>c.byteLength)return 0;let lo=0,hi=n-1;while(lo<=hi){let j=(lo+hi)>>1,o=a+16+12*j,s=c.getUint32(o),e=c.getUint32(o+4);if(cp<s)hi=j-1;else if(cp>e)lo=j+1;else return c.getUint32(o+8)+(fmt===12?cp-s:0)}}
     return 0
    }
    for(let cp of [...codes,...latin])if(glyph(cp))result.add(cp)
   }
   hasKannada=codes.filter(cp=>result.has(cp)).length>=4;hasLatin=latin.filter(cp=>result.has(cp)).length>=4;readable=true
  }
 }catch{}
 let detected=hasKannada?'unicode':knownNudi([hint,family,name].join(' '))?'legacy':hasLatin?'latin':'unknown'
 return {detected,name:(name||hint||family).slice(0,100),variable,readable}
}
function fontRecord(k,url){const m=fontMeta[k]||{};return {k,url,meta:{name:m.name,detected:m.detected,mode:m.mode||'auto',variable:!!m.variable,repaired:!!m.repaired}}}
async function persistFont(k,url){if(!fontDb)throw Error('Device font storage unavailable');return new Promise((ok,no)=>{let tx=fontDb.transaction('fonts','readwrite');tx.objectStore('fonts').put(fontRecord(k,url),k);tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error('Storage unavailable'));tx.onerror=()=>no(tx.error||Error('Storage unavailable'))})}
async function setFontEncoding(k,mode){
 if(!validFamily(k)||!['auto','unicode','legacy'].includes(mode)||!fontMeta[k])return
 fontMeta[k].mode=mode
 try{if(savedFonts[k])await persistFont(k,savedFonts[k])}catch{msg('Encoding changed for this session; device storage unavailable')}
 if(fontView){drawFonts();update(false,true)}else if(!landing&&!document.getElementById('smartStudio')?.classList.contains('open'))update(false,true)
 window.__smartTemplateEditor?.fontEncodingChanged?.()
}
function fontModes(used){return Object.fromEntries([...new Set(used)].filter(k=>validFamily(k)&&fontMeta[k]?.mode&&fontMeta[k].mode!=='auto').map(k=>[k,fontMeta[k].mode]))}
function applyFontModes(modes,allowed){if(!modes||typeof modes!=='object')return;for(let k of allowed)if(validFamily(k)&&fontMeta[k]&&['auto','unicode','legacy'].includes(modes[k]))fontMeta[k].mode=modes[k]}
async function loadFamily(k,url,info=null,bytes=null){
 const cached=loadedFaces.get(k);if(cached?.url===url||cached?.effectiveUrl===url){if(info?.mode&&['auto','unicode','legacy'].includes(info.mode))fontMeta[k].mode=info.mode;return cached.effectiveUrl||url}
 const b=bytes||fontBytes(url),parsed=inspectFont(b,info?.name||k);
 let m={...parsed,mode:['auto','unicode','legacy'].includes(info?.mode)?info.mode:'auto',repaired:!!info?.repaired},f,effectiveUrl=url;
 const options=m.variable?{weight:'100 900'}:{};
 async function direct(binary){const face=new FontFace(k,binary,options);await face.load();return face}
 try{f=await direct(b)}catch(first){
  try{f=await direct('url("'+url+'")')}catch(second){
   // Only use repaired bytes if this browser actually accepts them. No silent substitutions.
   for(let strip of [false,true])try{const fixed=repairTrueType(b,strip);f=await direct(fixed);effectiveUrl=await data(new Blob([fixed],{type:'font/ttf'}));m.repaired=true;break}catch{}
   if(!f)throw Error('Font rejected even after compatibility repair; unsupported or damaged font data');
  }
 }
 if(loadedFaces.has(k))document.fonts.delete(loadedFaces.get(k).f)
 document.fonts.add(f);loadedFaces.set(k,{url,effectiveUrl,f});fontMeta[k]=m;return effectiveUrl
}
async function initFonts(){
 try{fontDb=await new Promise((ok,no)=>{let r=indexedDB.open('KPSFonts',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('fonts'))r.result.createObjectStore('fonts')};r.onsuccess=()=>ok(r.result);r.onerror=no})
 let r=fontDb.transaction('fonts').objectStore('fonts').getAll()
 let entries=await new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=no})
 let failed=0
 for(let {k,url,meta} of entries)if(validFamily(k)&&typeof url==='string')try{const effective=await loadFamily(k,url,meta);savedFonts[k]=effective;if(effective!==url)try{await persistFont(k,effective)}catch{}}catch{failed++}
 if(failed)msg(failed+' saved font'+(failed===1?'':'s')+' could not load; other fonts are available')
 }catch{msg('Device fonts unavailable. Project fonts still work.')}
}
// Parse the ZIP directory once; extract and validate each font independently.
// This permits nested folders and avoids decompressing an entire large pack in memory.
function zipFontEntries(bytes){
 const b=bytes,v=new DataView(b.buffer,b.byteOffset,b.byteLength),u16=o=>v.getUint16(o,true),u32=o=>v.getUint32(o,true)
 let end=-1
 for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===b.length){end=i;break}
 if(end<0)throw Error('Invalid ZIP archive')
 let count=u16(end+10),offset=u32(end+16);if(count===65535||offset===4294967295)throw Error('ZIP64 archive: split into smaller ZIPs')
 if(count>20000||offset>end)throw Error('ZIP directory too large')
 let entries=[]
 for(let i=0;i<count;i++){
  if(offset+46>b.length||u32(offset)!==0x02014b50)throw Error('Damaged ZIP directory')
  let flags=u16(offset+8),method=u16(offset+10),size=u32(offset+20),original=u32(offset+24),n=u16(offset+28),extra=u16(offset+30),comment=u16(offset+32),local=u32(offset+42)
  if(offset+46+n+extra+comment>b.length)throw Error('Damaged ZIP directory')
  let name=new TextDecoder('utf-8').decode(b.subarray(offset+46,offset+46+n));offset+=46+n+extra+comment
  if(!fontExt.test(name)||/(^|\/)(__MACOSX|[.])/.test(name))continue
  entries.push({name,read(){
   if(flags&1)throw Error('Password-protected ZIP entry')
   if(original>fontFileMax)throw Error('Font exceeds 32 MB')
   if(local+30>b.length||u32(local)!==0x04034b50)throw Error('Damaged ZIP entry')
   let start=local+30+u16(local+26)+u16(local+28)
   if(start+size>b.length)throw Error('Truncated ZIP entry')
   let data=b.subarray(start,start+size),out
   if(method===0){if(size!==original)throw Error('Invalid entry size');out=data}
   else if(method===8)out=fflate.inflateSync(data,{out:new Uint8Array(original)})
   else throw Error('Unsupported ZIP compression')
   if(out.length!==original)throw Error('Invalid font size')
   return out
  }})
 }
 return entries
}
function fontDisplayReport(r){
 let h='<div class="kps-font-report"><div class="row">'+['Added','Already installed','Failed'].map((label,i)=>'<div class="kps-font-count"><b>'+[r.added.length,r.duplicates.length,r.failed.length][i]+'</b><small>'+label+'</small></div>').join('')+'</div>'
 if(r.localFailed.length)h+='<p>'+r.localFailed.length+' font(s) added for this session/project only. Device storage is full or unavailable.</p>'
 if(r.failed.length)h+='<details open><summary>Failed fonts ('+r.failed.length+')</summary>'+r.failed.map(e=>'<div class="kps-font-result"><b>'+esc(e.name)+'</b><small>'+esc(e.reason)+'</small></div>').join('')+'</details>'
 if(r.duplicates.length)h+='<details><summary>Already installed ('+r.duplicates.length+')</summary>'+r.duplicates.map(e=>'<div class="kps-font-result">'+esc(e.name)+'</div>').join('')+'</details>'
 if(r.added.length)h+='<details><summary>Imported fonts ('+r.added.length+')</summary>'+r.added.map(e=>'<div class="kps-font-result"><b>'+esc(fontName(e.key))+'</b><small>'+esc(fontModeLabel(e.key))+(fontMeta[e.key]?.repaired?' · Compatibility repaired':'')+'</small></div>').join('')+'</details>'
 return h+'</div>'+B('check','Done','dialog.close()','primary wide')
}
async function importFontFiles(list){
 if(fontImporting)return null
 fontImporting=true
 let r={added:[],duplicates:[],failed:[],localFailed:[],first:''}
 let known=new Map()
 let imported=0
 async function one(name,read){
  try{
   const b=read();if(!b.length)throw Error('Empty font file');if(b.length>fontFileMax)throw Error('Font exceeds 32 MB')
   let url=await data(new Blob([b],{type:'application/octet-stream'}))
   if(known.has(url)){const k=known.get(url);custom[k]=savedFonts[k]||custom[k]||url;r.first||=k;r.duplicates.push({name,key:k});return}
   let base='Imported '+(name.split('/').pop().replace(/\.[^.]+$/,'').replace(/[^A-Za-z0-9 -]/g,' ').trim().slice(0,58)||'Font'),k=base,j=2
   while(Object.hasOwn(savedFonts,k)||Object.hasOwn(custom,k))k=base+' '+j++
   const originalUrl=url;url=await loadFamily(k,url,{name:name.split('/').pop().replace(/\.[^.]+$/,'')},b);if(known.has(url)){let existing=known.get(url);document.fonts.delete(loadedFaces.get(k).f);loadedFaces.delete(k);delete fontMeta[k];custom[existing]=savedFonts[existing]||custom[existing]||url;r.first||=existing;r.duplicates.push({name,key:existing});known.set(originalUrl,existing);return}
   savedFonts[k]=custom[k]=url;known.set(url,k);known.set(originalUrl,k);r.added.push({name,key:k});r.first||=k
   try{await persistFont(k,url)}catch{r.localFailed.push(name)}
  }catch(e){r.failed.push({name,reason:e?.message||'Cannot read font'})}
  finally{if(++imported%8===0){msg('Importing fonts… '+imported+' checked');await new Promise(ok=>setTimeout(ok,0))}}
 }
 try{
  await(fontReady??=initFonts())
  known=new Map(Object.entries({...savedFonts,...custom}).map(([k,url])=>[url,k]))
  for(let f of list){
   try{
    if(f.size>fontArchiveMax)throw Error('Archive or file exceeds 200 MB; split into smaller packs')
    let bytes=new Uint8Array(await f.arrayBuffer())
    if(/\.zip$/i.test(f.name)){
     let entries=zipFontEntries(bytes);if(!entries.length)throw Error('No TTF, OTF, WOFF or WOFF2 fonts found')
     for(let entry of entries)await one(entry.name,entry.read)
    }else if(fontExt.test(f.name))await one(f.name,()=>bytes)
    else throw Error('Unsupported format; use TTF, OTF, WOFF, WOFF2 or ZIP')
   }catch(e){r.failed.push({name:f.name,reason:e?.message||'Cannot read file'})}
  }
 }finally{fontImporting=false}
 return r
}
function showFontReport(r){if(r)show('Font import complete',fontDisplayReport(r))}
async function installPack(list){
 const target=O(),r=await importFontFiles(list);if(!r)return
 if(r.first&&O()===target&&target?.font){set('font',r.first,!fontView);if(fontView){$('fontSheet').querySelector('input').value='';drawFonts();$('side').scrollTop=0}}
 showFontReport(r)
}
function importFont(){choose('.ttf,.otf,.woff,.woff2,.zip',true,installPack)}
function projectFonts(){
 let used=new Set()
 for(let o of [p.top,p.bottom,...p.layers]){used.add(o.font);for(let r of o.runs||[])used.add(r.style.font)}
 return Object.fromEntries(Object.entries(custom).filter(([k])=>used.has(k)))
}
async function ensureExportFonts(names){
 for(let k of new Set(names.filter(Boolean))){if(!validFamily(k))continue;let url=custom[k]||savedFonts[k];if(!url)throw Error('Imported font missing: '+k);try{await loadFamily(k,url)}catch{throw Error('Imported font cannot load: '+fontName(k))}}
 await document.fonts.ready
}
function barUI(o){
 return `<div class=row><b>Bar height</b><i></i><label><input type=checkbox ${p.linkBars!==false?'checked':''} onchange="change(()=>{p.linkBars=this.checked;if(this.checked)p.top.height=p.bottom.height=O().height})"> Link both</label></div><input type=range min=30 max=340 value="${o.height}" oninput="change(()=>{O().height=+this.value;if(p.linkBars!==false)p.top.height=p.bottom.height=+this.value},false)">`+
 D('Bar color & alignment',range('barOpacity','Opacity',0,100)+select('valign','Vertical alignment',['Top','Center','Bottom'])+select('align','Horizontal alignment',['left','center','right'])+range('pad','Padding',0,60))
}
function drawBar(c,o,y,H){
 if(!H)return
 c.save();c.translate(500,y);c.beginPath();c.rect(-500,-H/2,1000,H);c.clip()
 c.globalAlpha=o.barOpacity/100;c.fillStyle=o.bgGrad?fillGradient(c,hexOK(o.bgMid)?[o.bg,o.bgMid,o.bgEnd]:[o.bg,o.bgEnd],1000,H,o.bgAngle,o.bgRadial):o.bg;c.fillRect(-500,-H/2,1000,H);c.globalAlpha=1
 let margin=o.barEdge=='None'?0:Math.min(H*.23,o.barWidth*3);if(margin){c.save();c.translate(-500,-H/2);frame12(c,1000,H,o.barEdge,o.barLine,o.barLine2,o.barWidth,o.barGap);c.restore()}
 c.restore()
}
function drawBarCaption(c,o,y,H){
 if(!H||!o.text)return
 const margin=o.barEdge==='None'?0:Math.min(H*.23,o.barWidth*3);c.save();c.translate(500,y);if(!o.freeBarText){c.beginPath();c.rect(-500,-H/2,1000,H);c.clip()}captionDraw(c,o,H,margin,y);c.restore()
}
const bgNames=['None','Solid','Gradient','Rounded','Pill','Ribbon','Brush','Highlight','Torn paper','Glass','Bubble','News','Slanted','Flag','Neon','Floral','Comic','3D','Underline','Double','Ticket','Hexagon','Wave']
const borderNames=['None','Solid','Dotted','Dashed','Dash dot','Double','Triple','Gradient','Rainbow','Neon','Shadow','Flower','Leaves','Heart','Star','Zigzag','Wave','Corners','Temple','Filmstrip','Dots duo','Diamond','Scallop']
const creatives=['Grid','Blend','Follower','Flower','Circle','Fan','Polaroid','Filmstrip','Honeycomb','Spotlight','Heart','Before after']
function defaults12(){
 p.linkBars??=true
 for(let o of [p.top,p.bottom]){prep(o);o.height??=110;o.barOpacity??=100;o.valign??='Center'}
 p.creative??='Grid';p.feather??=55;p.edgeType??='None';p.edgeColor??='#ffffff';p.edgeEnd??='#ff4080';p.edgeWidth??=9;p.edgeStep??=38;p.edgeInset??=0;p.edgeOpacity??=100;p.edgeAt??='Canvas'
}
function motif(c,k,x,y,r,a,b,i){
 c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=i%2?b:a;c.beginPath()
 if(k=='Flower'||k=='Floral'){for(let j=0;j<6;j++){c.rotate(Math.PI/3);c.beginPath();c.ellipse(0,-.58,.32,.5,0,0,7);c.fill()}c.fillStyle=i%2?a:b;c.beginPath();c.arc(0,0,.33,0,7)}
 else if(k=='Heart'){c.moveTo(0,1);c.bezierCurveTo(-2,-.5,-.55,-1.4,0,-.56);c.bezierCurveTo(.55,-1.4,2,-.5,0,1)}
 else if(k=='Star'){for(let j=0;j<10;j++){let t=j*Math.PI/5,d=j%2?.45:1;c.lineTo(d*Math.sin(t),-d*Math.cos(t))}}
 else if(k=='Leaves')c.ellipse(0,0,.43,1,.75,0,7)
 else if(k=='Diamond'){c.moveTo(0,-1);c.lineTo(1,0);c.lineTo(0,1);c.lineTo(-1,0)}
 else if(k=='Filmstrip')c.rect(-.7,-.6,1.4,1.2)
 else if(k=='Temple'){c.moveTo(-1,1);c.lineTo(0,-1);c.lineTo(1,1)}
 else c.arc(0,0,1,0,7)
 c.fill();c.restore()
}
function frame12(c,w,h,k,a,b,t,step,inset=0){
 if(!k||k=='None')return
 c.save();let unit=Math.min(w,h),r=Math.min(unit*.1,t),d=Math.min(unit*.35,inset+r*1.65)
 c.translate(d,d);w-=2*d;h-=2*d;c.lineWidth=r;c.strokeStyle=a;c.lineJoin='round'
 if(['Gradient','Rainbow'].includes(k)){let g=c.createLinearGradient(0,0,w,h);(k=='Gradient'?[a,b]:[a,'#ff3030','#ffcf00','#16da83','#308bff','#9e32ff',b]).forEach((q,i,l)=>g.addColorStop(i/(l.length-1),q));c.strokeStyle=g}
 if(k=='Neon'||k=='Shadow'){c.shadowColor=b;c.shadowBlur=2*r*Math.abs(c.getTransform().a);if(k=='Shadow')c.shadowOffsetY=r}
 if(k=='Dotted'||k=='Dash dot'){c.lineCap='round';c.setLineDash(k=='Dotted'?[.05,step]:[step,r*2,.05,r*2])}
 if(k=='Dashed')c.setLineDash([step,step*.55])
 if(k=='Double'||k=='Triple'){c.lineWidth=r*.55;for(let j=0;j<(k=='Triple'?3:2);j++){c.strokeStyle=j==1?b:a;c.strokeRect(j*r,j*r,w-2*j*r,h-2*j*r)}}
 else if(['Solid','Dotted','Dashed','Dash dot','Gradient','Rainbow','Neon','Shadow'].includes(k))c.strokeRect(0,0,w,h)
 else{
 if(k=='Filmstrip'){c.lineWidth=r*2;c.strokeRect(0,0,w,h);a=b}
 for(let l=0;l<4;l++){
 let len=l%2?h:w,n=Math.max(1,Math.round(len/step))
 c.beginPath();c.moveTo(0,0)
 if(k=='Corners'){c.lineTo(len*.22,0);c.moveTo(len*.78,0);c.lineTo(len,0);c.stroke()}
 else if(['Zigzag','Wave','Scallop'].includes(k)){c.lineWidth=r*.55;for(let j=0;j<n;j++){let x=len*j/n,z=len/n;if(k=='Zigzag'){c.lineTo(x+z/2,-r);c.lineTo(x+z,0)}else c.quadraticCurveTo(x+z/2,k=='Wave'&&j%2?-2*r:2*r,x+z,0)}c.stroke()}
 else for(let j=0;j<n;j++)motif(c,k,j*len/n,0,Math.min(step*.45,r*1.35),a,b,j)
 c.translate(len,0);c.rotate(Math.PI/2)
 }}
 c.restore()
}
function border(c,w,h){c.save();c.globalAlpha=p.edgeOpacity/100;frame12(c,w,h,p.edgeType,p.edgeColor,p.edgeEnd,p.edgeWidth,p.edgeStep,p.edgeInset);c.restore()}
function textBack(c,o,W,H){
 let k=o.design||'Rounded';if(!o.alpha||k=='None')return
 c.save();c.translate(o.bgX||0,o.bgY||0);if(o.fullBg)W=1000;c.globalAlpha*=o.alpha/100;
 if(o.bgShadow){c.shadowColor=o.bgShade;c.shadowBlur=o.bgShadow*Math.hypot(c.getTransform().a,c.getTransform().b);c.shadowOffsetY=c.shadowBlur*.35}
 let w=W/2,h=H/2,r=Math.min(h*.5,w*.3,30)
 c.fillStyle=k=='Gradient'||o.bgGrad?fillGradient(c,hexOK(o.bgMid)?[o.bg,o.bgMid,o.bgEnd]:[o.bg,o.bgEnd],W,H,0,false):o.bg
 if(k=='Glass'){c.globalAlpha*=.5;c.strokeStyle='white';c.lineWidth=2}
 if(k=='Neon'){c.shadowBlur=18*Math.abs(c.getTransform().a);c.shadowColor=o.bgEnd;c.strokeStyle=o.bgEnd;c.lineWidth=4}
 if(['Double','3D','News'].includes(k)){c.save();c.fillStyle=o.bgEnd;c.fillRect(k=='News'?-w:-w+9,k=='News'?h-4:-h+9,W,k=='News'?14:H);c.restore()}
 c.beginPath()
 function poly(a){for(let [x,y] of a)c.lineTo(x,y)}
 if(k=='Slanted')poly([[-w+r,-h],[w+r,-h],[w-r,h],[-w-r,h]])
 else if(k=='Flag'||k=='Ribbon')poly([[-w-r,-h],[w+r,-h],[w,0],[w+r,h],[-w-r,h],[-w,0]])
 else if(k=='Hexagon')poly([[-w,-h],[w,-h],[w+r,0],[w,h],[-w,h],[-w-r,0]])
 else if(k=='Ticket'){c.moveTo(-w,-h);c.lineTo(w,-h);c.lineTo(w,-r);c.arc(w,0,r,-Math.PI/2,Math.PI/2,true);c.lineTo(w,h);c.lineTo(-w,h);c.lineTo(-w,r);c.arc(-w,0,r,Math.PI/2,Math.PI*1.5,true)}
 else if(k=='Highlight'||k=='Underline')c.rect(-w,k=='Highlight'?-h*.1:h*.62,W,k=='Highlight'?h*.95:h*.19)
 else if(k=='Brush'){for(let j=0;j<18;j++)c.fillRect(-w-Math.sin(j*9)*r*.7,-h+j*H/18,W+Math.cos(j*13)*r,H/16)}
 else if(k=='Torn paper'||k=='Wave'){for(let i=0;i<=36;i++)c.lineTo(-w+i*W/36,-h+Math.sin(i*(k=='Wave'?.62:21))*r*.32);for(let i=36;i>=0;i--)c.lineTo(-w+i*W/36,h+Math.sin(i*(k=='Wave'?.62:17))*r*.32)}
 else if(k=='Comic'){for(let j=0;j<40;j++){let t=j*Math.PI/20,z=j%2?1:1.24;c.lineTo(w*z*Math.sin(t),h*z*Math.cos(t))}}
 else c.roundRect(-w,-h,W,H,o.customCorners?[o.corner0,o.corner1,o.corner2,o.corner3]:k=='Pill'?h:k=='Rounded'?o.round:0)
 c.closePath()
 if(o.bgBlur){c.save();c.clip();const scale=Math.hypot(c.getTransform().a,c.getTransform().b);c.resetTransform();c.filter='blur('+scale*o.bgBlur+'px)';c.drawImage(c.canvas,0,0);c.restore()}
 c.fill();if(o.bgStroke){c.save();c.shadowColor='transparent';c.strokeStyle=o.bgStrokeInk;c.lineWidth=o.bgStroke;c.stroke();c.restore()}if(k=='Neon'||k=='Glass')c.stroke()
 if(k=='Bubble'){c.beginPath();poly([[-w*.6,h-1],[-w*.7,h+r],[-w*.3,h-1]]);c.fill()}
 if(k=='Ribbon'){c.fillStyle=o.bgEnd;c.fillRect(-w,h-5,W,5)}
 if(k=='Floral')for(let x of [-w,w])motif(c,'Flower',x,0,r,o.bgEnd,o.color,0)
 c.restore()
}


function creativeCells(c){
 let k=p.creative,n=p.photos.length
 if(k==='Mix'&&n>=2)return blendPhotos(c)
 if(k==='Free'&&n>=2)return freeFrames(c)
 if(k=='Art'&&n>=2)return drawArt(c)
 if(k=='Grid'||n<2)return drawCells(c)
 boxes=[]
 let unit=Math.min(1000,h),gap=p.gap
 function cell(i,x,y,w,d,s='Rectangle',angle=0,mask=false){
  let f=p.photos[i],a=Math.max(5,w-gap),b=Math.max(5,d-gap),path=new Path2D()
  path.rect(x-a/2,y-b/2,a,b);boxes[i]=[x-a/2,y-b/2,a,b,path]
  c.save();c.translate(x,y);c.rotate(angle);c.translate(-a/2,-b/2)
  if(k=='Polaroid'||k=='Fan'){c.fillStyle='#fff';c.shadowColor='#15152766';c.shadowBlur=9;c.fillRect(-8,-8,a+16,b+(k=='Polaroid'?45:16));c.shadowBlur=0}
  if(softPhoto(c,i,0,0,a,b,s,p.radius)){}else if(mask){let tmp=document.createElement('canvas'),z=Math.abs(c.getTransform().a)
   tmp.width=Math.max(1,Math.ceil(a*z));tmp.height=Math.max(1,Math.ceil(b*z))
   let q=tmp.getContext('2d');q.scale(tmp.width/a,tmp.height/b);picture(q,f,a,b,s,0)
   let g=q.createLinearGradient(0,0,a,0),mix=p.feather/100
   g.addColorStop(0,'transparent');g.addColorStop(Math.max(.01,mix/(1+mix)),'black');q.globalCompositeOperation='destination-in';q.fillStyle=g;q.fillRect(0,0,a,b);c.drawImage(tmp,0,0,a,b);tmp.width=0
  }else picture(c,f,a,b,s,p.radius)
  if(p.edgeAt=='Each photo')border(c,a,b)
  c.restore()
 }
 if(k=='Blend'||k=='Before after'){
  gap=0;let w=1000/n
  for(let i=0;i<n;i++){let extra=i&&k=='Blend'?w*p.feather/100:0;cell(i,(i+.5)*w-extra/2,h/2,w+extra,h,'Rectangle',0,extra>0)}
 }else if(k=='Follower'||k=='Spotlight'){
  let count=n-1,cols=Math.min(count,5),rows=Math.ceil(count/cols),height=Math.min(h*.48,rows*1000/cols)
  cell(0,500,(h-height)/2+height*.09,1000,h-height*.82)
  for(let i=0;i<count;i++){let r=Math.floor(i/cols),m=Math.min(cols,count-r*cols),size=Math.min(height/rows,1000/m);cell(i+1,500+(i%cols-(m-1)/2)*size,h-height+(r+.5)*height/rows,size,size,k=='Follower'?'Oval':'Rectangle')}
 }else if(k=='Fan'){
  for(let i=0;i<n;i++){let q=i/(n-1)-.5;cell(i,500+q*530,h*.5+q*q*unit*.4,unit*.42,unit*.59,'Rectangle',q*1.04)}
 }else if(['Flower','Circle','Heart'].includes(k)){
  let center=k=='Flower'&&n>=4?1:0,count=n-center
  for(let j=0;j<count;j++){
   let t=2*Math.PI*j/count+(count==2?Math.PI/2:0),size=unit*Math.min(.44,1.86/count),d=unit*.48-size/2
   let x=Math.sin(t)*d,y=-Math.cos(t)*d
   if(k=='Heart'&&count>2){x=d*Math.sin(t)**3;y=-d*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/18}
   cell(j+center,500+x,h/2+y,size*(k=='Flower'?.75:1),size*(k=='Flower'?1.1:1),k=='Heart'?'Heart':'Oval',k=='Flower'?t:0)
  }
  if(center)cell(0,500,h/2,unit*.32,unit*.32,'Oval')
 }else{
  let cols=Math.ceil(Math.sqrt(n*1000/h));cols=Math.min(n,Math.max(1,cols));let rows=Math.ceil(n/cols)
  for(let i=0;i<n;i++){let r=Math.floor(i/cols),m=Math.min(cols,n-r*cols),w=1000/m,d=h/rows
   if(k=='Honeycomb')cell(i,(i%cols+.5)*w,(r+.5)*d,w,d,'Hexagon')
   else if(k=='Filmstrip'){cell(i,(i%cols+.5)*w,(r+.5)*d,w,d*.85);c.fillStyle='#15151c';for(let v of [0,.925]){c.fillRect(i%cols*w,(r+v)*d,w,.075*d);c.fillStyle='white';for(let j=0;j<9;j++)c.fillRect(i%cols*w+(j+.2)*w/9,(r+v+.02)*d,w/16,.034*d);c.fillStyle='#15151c'}}
   else cell(i,(i%cols+.5)*w,(r+.47)*d,w*.82,d*.73,'Rectangle',i%2?.075:-.075)
  }
 }
}
function designButtons(list,key,fn){
 return '<div class=designs>'+list.map((name,i)=>`<button class="${O()[key]==name?'on':''}" onclick="${esc(fn(name))}"><canvas data-type="${key}" data-idx="${i}" width=140 height=80></canvas>${name}</button>`).join('')+'</div>'
}
function miniatures(){
 for(let el of document.querySelectorAll('#panel canvas[data-type]')){
 let c=el.getContext('2d'),i=+el.dataset.idx,t=el.dataset.type,a='#7438de',b='#16bcaa'
 if(t=='edgeType')frame12(c,140,80,borderNames[i],a,b,4,14,0)
 else if(t=='design'){c.translate(70,40);textBack(c,{design:bgNames[i],alpha:100,bg:a,bgEnd:b,round:11,color:'#fff'},106,48);c.fillStyle=i?'white':a;c.textAlign='center';c.font='bold 27px Arial';c.fillText('Aa',0,9)}
 else{c.fillStyle='#e8e5ff';c.fillRect(0,0,140,80);for(let j=0;j<3;j++){c.save();c.translate(70+(j-1)*38,40);c.rotate((j-1)*(i%3)*.17);c.fillStyle=[a,b,'#fe9a68'][j];c.beginPath();c.roundRect(-19,-23,38,46,i%2?19:5);c.fill();c.restore()}}
 }
}
function backgroundUI(o){o.padX??=o.pad;o.padY??=o.pad
 return D('Text background · add or remove',designButtons(bgNames,'design',n=>`change(()=>{O().design='${n}';O().alpha=${n=='None'?0:100};O().round=22;O().bgGrad=false})`)+colors('bg')+color('bgEnd','Second color')+range('alpha','Opacity',0,100)+range('round','Corners',0,100)+range('padX','X padding',0,150)+range('padY','Y padding',0,150))
}
function frameUI(){
 return row(['Canvas','Each photo'].map(k=>B('',k,`set('edgeAt','${k}',true)`,p.edgeAt==k?'on':'')).join(''))+designButtons(borderNames,'edgeType',n=>`set('edgeType','${n}',true)`)+colors('edgeColor')+color('edgeColor','Border color')+color('edgeEnd','Second color')+range('edgeWidth','Thickness',1,40)+range('edgeStep','Spacing',6,120)+range('edgeInset','Inset',0,100)+range('edgeOpacity','Opacity',0,100)
}

