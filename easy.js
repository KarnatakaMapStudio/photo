const converter=new Kn(),legacy=k=>fontMode(k)==='legacy'
const legacyPart=t=>/[\u0c80-\u0cff\u200c\u200d0-9]/.test(t)
function ascii(t){return converter.unicode_to_ascii(t,false,false)}
function typeface(k){
 if(!fonts.includes(k)||document.fonts.check('16px "'+k+'"')&&[...document.fonts].some(f=>f.family===k&&f.status==='loaded'))return
 return document.fonts.load('16px "'+k+'"').then(()=>{if(!landing)render()}).catch(()=>msg('Cannot load '+k))
}
// The picker shares the editing sheet, so the canvas and navigation stay live.
const kannadaFamilies=['Anek Kannada','Noto Sans Kannada','Noto Serif Kannada','Baloo Tamma 2','Tiro Kannada','Hubballi','Akaya Kanadaka']
let fontView=null
function sampleHTML(key,text,weight){
 const sample=text.trim().replace(/\s+/g,' ')||'ನಮಸ್ಕಾರ ಕರ್ನಾಟಕ'
 const value=legacy(key)?sample.split(/([\u0c80-\u0cff\u200c\u200d0-9]+)/).map((part,i)=>i%2?esc(ascii(part)):'<span style="font-family:Anek Kannada,sans-serif">'+esc(part)+'</span>').join(''):esc(sample)
 return '<span class="specimen" style="font-family:&quot;'+esc(key)+'&quot;,&quot;Anek Kannada&quot;,sans-serif;font-weight:'+Number(weight)+'">'+value+'</span>'
}
function closeFonts(refresh=false){
 if(!fontView)return
 const pos=fontView.pos
 fontView=null
 $('fontSheet')?.remove()
 $('panel').hidden=false
 if(refresh)ui()
 $('side').scrollTop=pos
}
function faceList(){
 const o=O()
 if(!o?.font)return
 ensureSheet()
 fontView={o,pos:$('side').scrollTop}
 $('panel').hidden=true
 $('side').insertAdjacentHTML('beforeend','<section id="fontSheet"><div class="fontHead"><input type="search" placeholder="Search fonts" aria-label="Search fonts" oninput="filterFonts(this.value)">'+B('upload','Import','importFont()','flat')+B('check','Done','closeFonts(true)','primary')+'</div><div id="fontEncodingControl"></div><div id="families"></div></section>')
 drawFonts()
 $('side').scrollTop=0
}
function drawFonts(){
 const {o}=fontView
 const installed=[...fonts,...Object.keys(custom)]
 const previous=(localStorage.recentFamilies||'').split('|').filter(v=>installed.includes(v))
 const favourites=(localStorage.starFonts||'').split('|').filter(v=>installed.includes(v))
 const names=[...new Set([o.font,...favourites,...previous,...Object.keys(custom),...kannadaFamilies,...fonts])]
 const list=$('families');$('fontEncodingControl').innerHTML=fontEncodingUI(o.font)
 list.innerHTML=names.map(k=>'<button type="button" class="'+(k===o.font?'on':'')+'" aria-pressed="'+(k===o.font)+'" data-key="'+esc(k)+'">'+sampleHTML(k,o.text,o.weight)+'<small><span role="button" aria-label="Favourite font" class=fontStar>'+(favourites.includes(k)?'★':'☆')+'</span>'+esc(fontName(k))+(validFamily(k)?' · '+esc(fontModeLabel(k)):'')+'</small></button>').join('')
 list.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||o!==O()||o.locked)return
  const k=b.dataset.key
  if(e.target.closest('.fontStar')){localStorage.starFonts=(favourites.includes(k)?favourites.filter(a=>a!==k):[k,...favourites]).join('|');drawFonts();return}
  if(k!==o.font){set('font',k,false);$('fontEncodingControl').innerHTML=fontEncodingUI(k);localStorage.recentFamilies=[...new Set([k,...(localStorage.recentFamilies||'').split('|')])].slice(0,5).join('|')}
  for(const el of list.children){
   el.classList.toggle('on',el===b)
   el.setAttribute('aria-pressed',el===b)
  }
 }
 filterFonts($('fontSheet').querySelector('input').value)
}
function filterFonts(q){
 let count=0
 for(const el of $('families').children){
  el.hidden=!(el.dataset.key+' '+fontName(el.dataset.key)+' '+fontModeLabel(el.dataset.key)).toLowerCase().includes(q.trim().toLowerCase())
  if(!el.hidden)count++
 }
 $('families').classList.toggle('emptyList',!count)
}
function photoPanel(f,addPhotos,n){
 if(!f)return addPhotos
 let adj=['Light','Color','Crop'].map(t=>B('',t,"photoMode='"+t+"';ui()",photoMode==t?'on':'')).join('')
 let tools=photoMode=='Light'?range('brightness','Brightness',0,200)+range('contrast','Contrast',0,200):photoMode=='Color'?range('saturation','Saturation',0,220)+range('warmth','Warmth',0,100)+range('mono','Black and white',0,100):range('z','Zoom',1,6,.01)+row(B('rotate-ccw','','turn(-90)','','Rotate left')+B('rotate-cw','','turn(90)','','Rotate right')+B('flip-horizontal','','set("flip",-F().flip)','','Flip horizontally')+B('','Flip Y','set("fy",-F().fy)'))+range('r','Rotation',-360,360)+D('Fine positioning',range('dx','Horizontal',-1,1,.01)+range('dy','Vertical',-1,1,.01))
 return (n>1?thumbs():'')+'<div class="row modes">'+adj+'</div>'+tools+row(B('refresh-cw','Replace',"pick('replace')")+B('rotate-ccw','Reset','change(()=>Object.assign(F(),photo(F().id)))'))+(n>1?row(B('arrow-up','Earlier','movePhoto(-1)')+B('arrow-down','Later','movePhoto(1)')):'')+(n<10?addPhotos:'')+B('trash-2','Remove photo','change(()=>{p.photos.splice(ix,1);ix=0})','wide flat')
}
let photoMode='Crop'
function quick(n){
 choose('image/*',n>1,async list=>{
 if(list.length!==n)return msg('Choose '+n+' photos for this layout')
 let a=fresh(),photos={}
 Object.assign(a,{name:'Quick post · '+formatDisplayDate(new Date()),ratio:'4:5',fixed:true,bg:'#000000',gap:0,layout:n==2?4:0})
 for(let file of list){let id=uid();photos[id]=await data(file);a.photos.push(photo(id))}
 for(let k of ['top','bottom'])Object.assign(a[k],{fitLines:true,weight:800,size:56,height:135,pad:12,color:k=='top'?'#ffe233':'#ffffff',text:k=='top'?'ನಿಮ್ಮ ಶೀರ್ಷಿಕೆ':'ಇಲ್ಲಿ ಬರೆಯಿರಿ'})
 await openProject({p:a,photos});barKey='top';go('Bars');update();$('words').select()
 })
}
function keepBars(){
 for(let k of ['top','bottom']){
 let {text,runs,...s}=p[k];localStorage['quick'+k]=JSON.stringify(s)
 }
 msg('Quick post style saved. Apply it manually when needed.')
}
function applyQuickStyle(){change(()=>{for(let k of ['top','bottom']){try{Object.assign(p[k],JSON.parse(localStorage['quick'+k]||'{}'))}catch{}}});msg('Saved bar style applied to this post')}
function layoutTile(n,title,info){
 return '<button class="post" onclick="quick('+n+')"><span class="sample grid'+n+'">'+('<u></u>'.repeat(n))+'</span><span>'+title+'<small>'+info+'</small></span>'+I('chevron-right')+'</button>'
}
function homeCards(all){return library.slice(0,all?undefined:4).map(card).join('')||'<div class=blank>'+I('folder-open')+'<span>Your projects will appear here</span>'+B('upload','Import project','restore()','flat accent')+'</div>'}
function startPage(all){
 $('head').innerHTML=brand+'<i></i>'+B('upload','<span class=mobilehide>Import project</span>','restore()','flat','Import project')+themeBtn()
 $('rail').innerHTML=''
 let actions=[['image-plus','Edit photo','photo'],['layout-dashboard','Collage','collage'],['type','Text poster','poster'],['folder','My projects','projects']]
 let start='<h1>What will you create?</h1><div class=starts>'+actions.map(([ic,t,k])=>B(ic,t,k=='projects'?'home(true)':"begin('"+k+"')")).join('')+'</div>'+B('layout-dashboard','Smart Templates','ST.gallery()','stHome')+'<div class="row qhead"><h2>Quick post</h2><small>4:5</small></div><div class=posts>'+layoutTile(1,'Single photo','1 photo')+layoutTile(2,'Stacked','2 photos')+layoutTile(3,'Spotlight','3 photos')+'</div>'
 $('home').innerHTML=(all?'':start)+'<div class="row qhead" id=homeRecentHead>'+(all?B('arrow-left','','home()','flat','Back'):'')+'<h2>'+(all?'My projects':'Recent projects')+'</h2><i></i>'+(all?B('plus','New','createMenu()','primary'):library.length?'<span id=homeSeeAll>'+B('chevron-right','See all','home(true)','flat accent')+'</span>':'')+'</div>'+(all?'<input id=homeSearch class=wide placeholder="Search projects" oninput="searchDrafts(this.value)">':'')+'<div id=cards>'+(library.length?homeCards(all):'<div class=blank><span>Loading your projects…</span></div>')+'</div>'
 $('home').scrollTop=0
}
const handle=document.getElementById('grip')
let pull=null,ignoreTap=false,layoutFrame=0
function sheetHeight(h){
 const max=Math.max(92,Math.min(innerHeight*.60,innerHeight-252))
 const height=Math.round(Math.min(max,Math.max(32,h)))
 document.body.style.setProperty('--sheet',height+'px')
 handle.setAttribute('aria-expanded',height>60)
}
function ensureSheet(){
 if($('side').offsetHeight<145)sheetHeight(innerHeight*.38)
}
function sheetSize(){
 if(ignoreTap){ignoreTap=false;return}
 sheetHeight($('side').offsetHeight>110?32:innerHeight*.38)
}
handle.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 ignoreTap=false
 pull={id:e.pointerId,y:e.clientY,h:$('side').offsetHeight}
 handle.setPointerCapture(e.pointerId)
}
handle.onpointermove=e=>{
 if(!pull||e.pointerId!==pull.id)return
 const delta=pull.y-e.clientY
 if(!ignoreTap&&Math.abs(delta)<4)return
 ignoreTap=true
 pull.next=pull.h+delta
 if(!layoutFrame)layoutFrame=requestAnimationFrame(()=>{
  layoutFrame=0
  if(pull)sheetHeight(pull.next)
 })
}
handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=e=>{
 if(pull?.id!==e.pointerId)return
 if(ignoreTap)sheetHeight(pull.next<65?32:pull.next)
 pull=null
}
handle.onkeydown=e=>{
 ignoreTap=false
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault()
  sheetHeight($('side').offsetHeight+(e.key==='ArrowUp'?48:-48))
 }
}
function toolRail(){
 const rail=$('rail'),tools=['Photos','Collage','Text','Bars','Shade','More']
 if(!rail.childElementCount)rail.innerHTML=tools.map(t=>B(tabs[t]||'sliders-horizontal',t==='Shade'?'Overlay':t,`switchTool('${t}')`)).join('')
 const active=tab==='Crop'?'Photos':tools.includes(tab)?tab:'More'
 for(let i=0;i<tools.length;i++){
  rail.children[i].classList.toggle('on',tools[i]===active)
  rail.children[i].setAttribute('aria-pressed',tools[i]===active)
 }
}
let fontReady
// Cache only the photo composition. Full-resolution export always draws originals.
let photoCache,blendCache,previewPass=null
const reducedPhotos=new WeakMap()
function previewSource(im){
 if(!previewPass||Math.max(im.width,im.height)<=1280)return im
 let reduced=reducedPhotos.get(im)
 if(!reduced){
  const factor=1120/Math.max(im.width,im.height)
  reduced=surface(im.width*factor,im.height*factor)
  reduced.getContext('2d').drawImage(im,0,0,reduced.width,reduced.height)
  reducedPhotos.set(im,reduced)
 }
 return reduced
}
function releaseMasks(){
 if(!blendCache)return
 for(const entry of blendCache.entries)if(entry){entry.mask.width=entry.tile.width=0;if(entry.source)entry.source.width=0}
 blendCache=null
}
function makeBlendKey(q,fast,adjusting){
 return JSON.stringify([p.id,p.creative,p.layout,p.family,p.variant,p.gap,p.radius,p.shape,adjusting,adjusting?null:[p.fadePower,p.fadeWidth,p.fadeSoft],p.singleFade,
 p.feather,p.mixMode,p.mixAngle,p.mixWidth,p.mixPos,h,q.canvas.width,q.canvas.height,fast,
 p.photos.map(f=>adjusting?[f.frameW,f.frameH]:[f.frameW,f.frameH,f.fadeWidth,f.fadePower,f.fadeSoft])])
}
function previewPhotos(c,w,d){
 const {top,bottom,layers,shades,cinemaLayers,...layout}=p;layout.cinematicFeather=(cinemaLayers||[]).filter(o=>o.type==='Cinematic Blend'&&o.enabled).map(({target,opacity,intensity,softness})=>({target,opacity,intensity,softness}))
 const fast=!!(rangeGesture||pinch||drag?.moved&&(drag.frame||drag.f===F()))
 const budget=p.creative==='Mix'&&[4,6].includes(p.mixMode)?Math.min(1,Math.sqrt(3600000/(w*d*p.photos.length))):1
 const factor=Math.min(budget,fast?540/Math.max(w,d):1)
 const cw=Math.round(w*factor),ch=Math.round(d*factor)
 const key=JSON.stringify([layout,cw,ch,Y,h])
 if(photoCache?.key!==key){
  const base=photoCache?.base||document.createElement('canvas')
  const q=base.getContext('2d')
  if(base.width!==cw||base.height!==ch){base.width=cw;base.height=ch}
  else{q.resetTransform();q.clearRect(0,0,cw,ch)}
  const matrix=c.getTransform()
  q.setTransform(matrix.a*cw/w,0,0,matrix.d*ch/d,0,matrix.f*ch/d)
  q.imageSmoothingQuality=fast?'low':'medium'
  const adjusting=!!rangeGesture?.dataset?.blend
  if(seamActive()){
   const token=makeBlendKey(q,fast,adjusting)
   if(blendCache?.token!==token){releaseMasks();blendCache={token,entries:[]}}
  }else releaseMasks()
  previewPass={fast,adjusting,entries:blendCache?.entries}
  try{composePhotos(q)}finally{previewPass=null}
  photoCache={key,base,boxes}
 }
 boxes=photoCache.boxes
 c.save()
 c.resetTransform()
 c.drawImage(photoCache.base,0,0,w,d)
 c.restore()
}
