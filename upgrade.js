const silhouettes=["India", "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"]
function mapCollageUI(){
 p.mapScale??=94;p.mapLeft??=50;p.mapTop??=50;p.mapEdge??=0;p.mapInk??='#ffffff'
 return H('Fit collage inside')+'<select aria-label="Map outline" onchange="chooseFrame(this)">'+options(['None',...silhouettes],p.mapFrame||'None')+'</select>'+
 (p.mapFrame?range('mapScale','Outline size',25,100)+range('mapLeft','Horizontal',0,100)+range('mapTop','Vertical',0,100)+range('mapEdge','Outline width',0,18)+colorRow('mapInk','Outline colour')+colorRow('bg','Outside colour')+B('x','Remove outline',"set('mapFrame','',true)",'wide'):'<p>Keep the same photos and layout inside India or a state outline.</p>')
}
async function chooseFrame(el){
 const k=el.value
 if(k==='None')return set('mapFrame','',true)
 el.disabled=true
 try{await loadGeo('collagemaps');if(el.isConnected)set('mapFrame',k,true)}
 catch{el.disabled=false;el.value=p.mapFrame||'None';msg('Could not load maps. Try again.')}
}
// Gaps in irregular frames are cut out before the background is painted.
function collageBackdrop(c){
 const im=p.bgPhoto&&pics[p.bgPhoto]
 c.save();c.globalCompositeOperation='destination-over'
 if(im?.naturalWidth){
  const blur=clampAt(p.bgSoft,0,35),pad=blur*2,z=clampAt(p.bgZoom,1,5)*Math.max((1000+2*pad)/im.width,(h+2*pad)/im.height)
  const w=im.width*z,d=im.height*z
  const x=(1000-w)/2+clampAt(p.bgPanX,-1,1)*(w-1000-2*pad)/2
  const y=(h-d)/2+clampAt(p.bgPanY,-1,1)*(d-h-2*pad)/2
  c.save();c.globalAlpha=clampAt(p.bgFade,0,100)/100
  if(blur)c.filter='blur('+blur*Math.abs(c.getTransform().a)+'px)'
  c.drawImage(previewSource(im),x,y,w,d);c.restore()
 }
 c.fillStyle=p.bgGrad&&hexOK(p.bgMid)&&hexOK(p.bgEnd)?fillGradient(c,[p.bg,p.bgMid,p.bgEnd],1000,h,90,false,500,h/2):p.bg
 c.fillRect(0,0,1000,h);c.restore()
}
function composePhotos(c){
 const backdrop=p.bgPhoto||p.bgGrad&&p.photos.length>1
 if(backdrop){
  c.save();c.beginPath();c.rect(0,0,1000,h);c.clip();c.clearRect(0,0,1000,h)
  c.save();const m=p.bgPhoto?clampAt(p.bgMargin,0,180)*Math.min(1,h/1000):0
  c.beginPath();c.rect(m,m,1000-2*m,h-2*m);c.clip()
 }
 const geo=silhouettes.includes(p.mapFrame)&&outlines.collagemaps?.[p.mapFrame]
 let path
 if(geo){
  let [r,shape]=geo,w=Math.min(1000,h/r)*(p.mapScale||94)/100,d=w*r
  path=new Path2D();path.addPath(shape,new DOMMatrix([w/4096,0,0,d/4096,(1000-w)*p.mapLeft/100,(h-d)*p.mapTop/100]))
  c.save();c.clip(path,'evenodd')
 }
 seamSum=null
 creativeCells(c)
 seamSum=null
 if(path){c.restore();if(p.mapEdge){c.save();c.strokeStyle=p.mapInk;c.lineWidth=p.mapEdge;c.lineJoin='round';c.stroke(path);c.restore()}}
 if(backdrop){c.restore();collageBackdrop(c);c.restore()}
}
function blendUI(){
 p.fadeWidth??=52;p.fadePower??=100;p.fadeSoft??=75
 const special=['Mix','Blend'].includes(p.creative)
 const toggle='<label class=cSwitch>Blend photo edges<input type=checkbox '+(p.seams?'checked':'')+' onchange="set(\'seams\',this.checked,true)"></label>'
 const slider=(k,t)=>{
  const v=(p.singleFade?F()?.[k]:null)??p[k]
  return H('<output>'+v+'</output>'+t)+'<input type=range data-blend="true" aria-label="'+t+'" min=0 max=100 value="'+v+'" oninput="adjustSeam(this,\''+k+'\')">'
 }
 return toggle+(p.seams?
  row(B('','All photos',"set('singleFade',false,true)",p.singleFade?'':'on')+B('','One photo',"set('singleFade',true,true)",p.singleFade?'on':''))+
  (p.singleFade?thumbs().replaceAll("go('Crop')","ui()"):'')+
  slider('fadePower','Strength')+slider('fadeWidth','Width')+slider('fadeSoft','Softness')+
  B('rotate-ccw','Reset blend','resetSeams()','wide flat'):'<p>Blend the edges without changing your layout.</p>')+
  (special?D('Current layout settings',p.creative==='Mix'?specialLayouts():range('feather','Original blend width',10,100)):'')
}
function adjustSeam(el,k){
 el.previousElementSibling.firstChild.value=el.value
 change(()=>{(p.singleFade?F():p)[k]=+el.value},false)
}
function resetSeams(){
 change(()=>{for(const f of p.photos)for(const k of ['fadeWidth','fadeSoft','fadePower'])delete f[k]
 Object.assign(p,{seams:false,singleFade:false,fadeWidth:52,fadeSoft:75,fadePower:100})})
}
const seamActive=()=>p.seams&&p.photos.length>1&&(p.singleFade?p.photos.some(f=>(f.fadePower??p.fadePower)>0&&(f.fadeWidth??p.fadeWidth)>0):p.fadePower>0&&p.fadeWidth>0)
let seamSum=null
function surface(w,d){
 const t=document.createElement('canvas');t.width=Math.max(1,Math.ceil(w));t.height=Math.max(1,Math.ceil(d));return t
}
// Blur only the alpha mask. Replicate edge pixels so the outer canvas stays opaque.
function smoothMask(a,w,d,radius,passes,b){
 const r=Math.floor(radius),frac=radius-r,scale=1/(2*radius+1)
 function sweep(src,dst,n,m,step,stride){
  for(let j=0;j<m;j++){
   let start=j*stride,sum=src[start]*(r+1)
   for(let k=1;k<=r;k++)sum+=src[start+Math.min(k,n-1)*step]
   for(let i=0;i<n;i++){
    dst[start+i*step]=(sum+frac*(src[start+Math.max(0,i-r-1)*step]+src[start+Math.min(n-1,i+r+1)*step]))*scale
    sum+=src[start+Math.min(n-1,i+r+1)*step]-src[start+Math.max(0,i-r)*step]
   }
  }
 }
 for(let j=0;j<passes;j++){sweep(a,b,w,d,1,w);sweep(b,a,d,w,w,1)}
}
// Each layout supplies its real clip path and crop. Mask samples share a grid
// so a diagonal, wave or three-way junction has complementary weights.
function softPhoto(c,i,x,y,w,d,s,round,path,tiled=false){
 if(!seamActive()||w<=0||d<=0)return false
 const f=p.photos[i],value=k=>p.singleFade?f[k]??p[k]:p[k]
 const power=(value('fadePower')??100)/100,width=value('fadeWidth')??52,soft=value('fadeSoft')??75
 const z=Math.hypot(c.getTransform().a,c.getTransform().b),q=Math.min(z,(previewPass?(previewPass.fast?180:420):900)/Math.max(1000,h))
 const cols=Math.ceil(1000*q),rows=Math.ceil(h*q)
 const adjusting=previewPass?.adjusting,passes=2
 const unit=Math.min(w,d,Math.min(1000,h)/Math.sqrt(p.photos.length))*q*.0026/Math.sqrt(passes)
 const r=unit*width
 const margin=Math.ceil(adjusting?unit*100:r)*passes+2
 let l=Math.floor(x*q)-margin,t=Math.floor(y*q)-margin,endX=Math.ceil((x+w)*q)+margin,endY=Math.ceil((y+d)*q)+margin
 if(tiled){l=Math.max(0,l);t=Math.max(0,t);endX=Math.min(cols,endX);endY=Math.min(rows,endY)}
 const W=endX-l,H=endY-t
 if(W<1||H<1)return false
 const left=l/q-x,top=t/q-y,sw=W/q,sh=H/q
 const cache=previewPass?.entries
 const id=cache&&JSON.stringify([f,x,y,w,d,s,round,z])
 const entry=cache?.[i]
 if(!adjusting&&entry&&entry.id===id){c.drawImage(entry.tile,l/q,t/q,sw,sh);return true}
 // Shared masks depend on the layout and neighbouring masks, never on crop.
 // Keep immutable coverage and unmasked photo pixels for this drag only.
 let {mask,work,source}=entry||{}
 if(!mask||adjusting){
  if(!work){
   mask=surface(W,H)
   const m=mask.getContext('2d',{willReadFrequently:true})
   m.save();m.setTransform(q,0,0,q,-l,-t)
   if(path)m.clip(path)
   m.translate(x,y);shape(m,w,d,s,round);m.fillRect(0,0,w,d);m.restore()
   const pixels=m.getImageData(0,0,W,H),raw=new Uint8Array(W*H)
   for(let j=0;j<raw.length;j++)raw[j]=pixels.data[4*j+3]
   work={m,pixels,raw,a:new Float32Array(W*H),b:new Float32Array(W*H)}
  }
  const {m,pixels,raw,a,b}=work,data=pixels.data
  const shared=tiled&&s==='Rectangle'&&!round,sharp=(100-soft)/100
  if(shared)seamSum??=new Float32Array(cols*rows)
  // Strength and softness only remap the falloff, so reuse the blur.
  if(work.radius!==r){
   a.set(raw)
   if(r)smoothMask(a,W,H,r,passes,b)
   work.radius=r
  }
  for(let j=0;j<a.length;j++){
   const u=a[j]/255
   const alpha=r?u+sharp*(u*u*(3-2*u)-u):u
   let v=power*255*alpha+(1-power)*raw[j]
   if(shared){
    const slot=(t+Math.floor(j/W))*cols+l+j%W,total=seamSum[slot]+=v
    if(total>0)v=255*v/total
   }
   data[4*j+3]=v
  }
  m.putImageData(pixels,0,0)
 }
 const tile=entry?.tile||surface(sw*z,sh*z),dest=tile.getContext('2d')
 if(entry){dest.globalCompositeOperation='source-over';dest.clearRect(0,0,tile.width,tile.height)}
 if(!source){
 if(adjusting)source=surface(tile.width,tile.height)
 const g=source?source.getContext('2d'):dest
 g.imageSmoothingQuality=c.imageSmoothingQuality
 g.scale(tile.width/sw,tile.height/sh);g.translate(-left,-top)
 // Reflect just the overhang instead of zooming the user's crop.
 for(let u of [-1,0,1])for(let v of [-1,0,1]){
  if(u<0&&left>=0||u>0&&left+sw<=w||v<0&&top>=0||v>0&&top+sh<=d)continue
  g.save();g.translate(u>0?2*w:0,v>0?2*d:0);g.scale(u?-1:1,v?-1:1)
  picture(g,f,w,d,'Rectangle',0);g.restore()
 }
 g.resetTransform()
 }
 if(source)dest.drawImage(source,0,0)
 dest.globalCompositeOperation='destination-in';dest.drawImage(mask,0,0,tile.width,tile.height)
 c.drawImage(tile,l/q,t/q,sw,sh)
 if(cache)cache[i]={mask,tile,id,source,work:adjusting?work:null}
 else tile.width=mask.width=0
 return true
}

const palettes={
 Jade:['#196d63','#82c6b8','#f2f5f4','#101415'],
 Ocean:['#245d98','#9acbff','#f1f5fa','#101822'],
 Iris:['#6549a1','#c8b6ff','#f6f4fa','#181620'],
 Sand:['#89502e','#ecc29b','#faf6ef','#201b18']
}
function appPalette(key){
 if(!Object.hasOwn(palettes,key))key='Jade'
 localStorage.kpsPalette=key
 const root=document.documentElement,dark=root.classList.contains('dark'),a=palettes[key][+dark],bg=palettes[key][2+Number(dark)]
 for(let [k,v] of Object.entries({a,wash:bg,ink:dark?'#f0f1f4':'#262833',btn:dark?'#12161a':'#ffffff',paper:dark?'color-mix(in srgb,'+bg+' 91%, white)':'#fff',muted:dark?'#b2b5bf':'#565965',line:'color-mix(in srgb,'+bg+' 82%, '+a+')',tone:'color-mix(in srgb,'+bg+' 84%, '+a+')',field:'color-mix(in srgb,'+bg+' 92%, '+a+')'}))root.style.setProperty('--'+k,v)
}
function preferences(){
 show('Settings',H('Appearance')+row(['Light','Dark','Auto'].map(v=>B('',v,"theme('"+v+"');preferences()",mode===v?'on':'')).join(''))+
 H('App theme')+'<div class=mapChoices>'+Object.entries(palettes).map(([k,v])=>B('','<span class=themeDot style="background:'+v[+document.documentElement.classList.contains('dark')]+'"></span>'+k,"appPalette('"+k+"');preferences()",localStorage.kpsPalette===k?'on':'')).join('')+'</div>'+
 H('Editing')+[['float','Floating text toolbar'],['guides','Alignment guides'],['snap','Snap to centre'],['handles','Adjustment handles'],['reuse','Remember last text style']].map(([k,label])=>'<label class=settingLine>'+label+'<input type=checkbox '+(pref(k)?'checked':'')+' onchange="setPref(\''+k+'\',this.checked)"></label>').join('')+B('check','Done','dialog.close()','primary wide'))
}
function pref(k){return (localStorage['kps_'+k]??(k==='float'?'0':'1'))==='1'}
function setPref(k,on){localStorage['kps_'+k]=on?'1':'0';if(!landing)render()}
let clean=false,toolbarPoint=null,floatOwner=null
function dismissFloat(){
 floatOwner=null;toolbarPoint=null
 const el=document.getElementById('floatBar')
 if(el)el.hidden=true
}
// A redraw is not a new selection. Only a direct touch on the text reopens the toolbar.
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#floatBar'))dismissFloat()
},true)
document.addEventListener('pointerdown',e=>{
 if(e.target!==C||clean||paintSession||tab!=='Text'||!pref('float')||!L()||L().locked||pendingRemove)return
 const u=bounds[sel],[x,y]=pos(e)
 if(!u||Math.abs(x-u[0])>u[2]/2+10||Math.abs(y-u[1])>u[3]/2+10)return
 if(drag?.wrap||drag?.resize||drag?.rotate||drag?.dot)return
 if(drag?.f!==L()&&(!L().fixedPos||document.activeElement===$('words')))return
 floatOwner=L()
 if(!drag)syncFloat()
})
document.addEventListener('focusin',e=>{if(e.target.closest('#side,#modal,#rail,#head'))dismissFloat()})
document.addEventListener('scroll',e=>{
 if(!drag&&e.target.closest?.('#side'))dismissFloat()
},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissFloat()})
// Each panel owns its accordion. Keep ancestors open when switching nested strokes.
function openSection(el){
 const panel=document.getElementById('panel')
 if(!panel?.contains(el))return
 for(const other of panel.querySelectorAll('details[open]')){
  if(other!==el&&!other.contains(el)&&!el.contains(other))other.open=false
 }
}
document.addEventListener('toggle',e=>{
 const el=e.target
 if(el.tagName==='DETAILS'&&el.open&&el.closest('#panel')&&['Text','Bars','Watermark'].includes(tab)){
  openSection(el)
 }
},true)
function syncFloat(){
 let el=$('floatBar')
 if(!el){
  el=document.createElement('div');el.id='floatBar';document.body.append(el)
  el.innerHTML='<span title="Drag toolbar">⠿</span>'+[['pencil','Edit',"$('words').focus();$('words').select()"],['type','Font','faceList()'],['palette','Colour',"pickerPanel('color')"],['copy','Duplicate','duplicateText()'],['lock','Lock','change(()=>L().locked=true)'],['trash-2','Delete','removeWords()']].map(v=>B(v[0],v[1],v[2])).join('')
  el.querySelector('button:nth-child(5)').style.flex='1.55'
  el.addEventListener('click',e=>{if(e.target.closest('button'))dismissFloat()})
  new ResizeObserver(()=>{if(floatOwner)syncFloat()}).observe($('stage'))
  let grip=el.firstChild
  grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);const x=e.clientX-el.offsetLeft,y=e.clientY-el.offsetTop;grip.onpointermove=v=>{toolbarPoint=[v.clientX-x,v.clientY-y];place()}}
  grip.onlostpointercapture=()=>grip.onpointermove=null
 }
 el.hidden=!!(landing||!floatOwner||floatOwner!==L()||clean||drag||paintSession||fontView||tab!=='Text'||!pref('float')||!L()||L().locked||L().hidden)
 function place(){
  if(el.hidden)return
  const b=C.getBoundingClientRect(),u=bounds[sel],s=$('stage').getBoundingClientRect(),k=b.width/1000
  if(!u||s.width<180){el.hidden=true;return}
  el.style.maxWidth=(s.width-8)+'px'
  const width=el.offsetWidth,height=el.offsetHeight
  const lo=Math.max(0,s.top)+4,hi=Math.min(s.bottom,innerHeight)-height-4
  const above=b.top+(Y+u[1]-u[3]/2)*k-height-10
  const below=b.top+(Y+u[1]+u[3]/2)*k+10
  if(hi<lo||(!toolbarPoint&&above<lo&&below>hi)){el.hidden=true;return}
  const [x,y]=toolbarPoint||[b.left+u[0]*k-width/2,above>=lo?above:below]
  el.style.left=clampAt(x,s.left+4,s.right-width-4)+'px'
  el.style.top=clampAt(y,lo,hi)+'px'
 }
 place()
}
function duplicateText(){change(()=>{let v=copy(L());v.y=Math.min(.97,v.y+.06);sel=p.layers.push(v)-1})}
function clearView(){clean=!clean;render();$('previewToggle').textContent=clean?'Show controls':'Clean preview'}
function nudges(o){
 o.nudge??=1
 return D('Precise position',row([['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]].map(([s,x,y])=>B('',s,'nudge('+x+','+y+')')).join(''))+range('nudge','Step',1,30)+toggle('fixedPos','Lock position','lock')+toggle('equalLines','Equal line widths','type')+toggle('fitWidth','Fit to width','scaling')+range('wave','Wave',-100,100)+range('perspective','Perspective',-80,80)+B('rotate-ccw','Reset shape',"change(()=>Object.assign(O(),{curve:0,wave:0,perspective:0,equalLines:false,fitWidth:false,wrapBox:false,textWidth:1000,skew:0,sx:1,sy:1,r:0}))",'wide'))
}
function nudge(x,y){const o=O();if(!o.fixedPos)change(()=>{o.x=clampAt(o.x+x*o.nudge/1000,0,1);o.y=clampAt(o.y+y*o.nudge/h,0,1)})}
function advancedDefaults(o){
 const defaults={third:0,thirdInk:'#ffffff',outerAlpha:100,thirdAlpha:100,join:'Round',placement:'Outside',strokeEnd:'#ffe100',edgeEnd:'#ed365c',thirdEnd:'#149ca7',shadowX:0,shadowY:0,spread:0,blur2:10,shade2:'#000000',alpha2:60,dx2:5,dy2:5,innerInk:'#000000',innerBlur:6,glowInk:'#ffffff',glowSize:14,fillAlpha:100,textWidth:1000,wave:0,perspective:0,bgX:0,bgY:0,bgStroke:0,bgStrokeInk:'#ffffff',bgShade:'#000000',bgShadow:0,bgBlur:0,reflection:0,depthAngle:45,gradCenter:50,barBefore:0,barAfter:0,highlight:'#ffce22'}
 for(let [k,v] of Object.entries(defaults))o[k]??=v
 for(let j=0;j<4;j++)o['corner'+j]??=o.round
}
const strokeKeys=[['stroke','outline','strokeAlpha','strokeEnd'],['outer','edge','outerAlpha','edgeEnd'],['third','thirdInk','thirdAlpha','thirdEnd']]
function strokeTools(o){
 return select('placement','Position',['Outside','Centre','Inside'])+select('join','Corners',['Round','Sharp','Bevel'])+strokeKeys.map(([w,k,a,end],j)=>D(['First stroke','Second stroke','Third stroke'][j],row(B('',o[w+'Off']?'Enable':'Disable',"set('"+w+"Off',!O()."+w+"Off,true)",o[w+'Off']?'':'on')+B('','Reset',"change(()=>Object.assign(O(),{"+w+":0,"+a+":100,"+w+"Off:false,"+w+"Grad:false,"+k+":'"+['#111111','#ffffff','#ffffff'][j]+"'}))"))+range(w,'Thickness',0,35,.5)+colorRow(k,'Colour')+range(a,'Opacity',0,100)+toggle(w+'Grad','Gradient','palette')+(o[w+'Grad']?colorRow(end,'End colour'):''))).join('')
}
function shadowTools(o){
 return toggle('xyShadow','Use X / Y offsets','move')+(o.xyShadow?range('shadowX','X offset',-100,100)+range('shadowY','Y offset',-100,100):range('shadow','Distance',0,100)+range('direction','Angle',0,360))+colorRow('shade','Shadow colour')+range('shadeAlpha','Opacity',0,100)+range('blur','Blur / softness',0,90)+range('spread','Spread',0,25)+
 toggle('extraShadow','Second shadow','copy')+(o.extraShadow?colorRow('shade2','Colour')+range('dx2','X',-100,100)+range('dy2','Y',-100,100)+range('blur2','Blur',0,90)+range('alpha2','Opacity',0,100):'')+
 toggle('inner','Inner shadow','circle')+(o.inner?colorRow('innerInk','Inside colour')+range('innerBlur','Inner softness',1,35):'')+
 toggle('outerGlow','Outer glow','sun')+(o.outerGlow?colorRow('glowInk','Glow colour')+range('glowSize','Glow radius',1,70):'')+
 B('rotate-ccw','Reset shadows',"change(()=>Object.assign(O(),{extraShadow:false,xyShadow:false,shadowX:0,shadowY:0,spread:0,shadow:0,blur:0,direction:60,shade:'#000000',shadeAlpha:100,inner:false,outerGlow:false}))",'wide')
}
function bgTools(o){
 return D('Background options',toggle('eachLine','Separate each line','type')+toggle('fullBg','Full width','scaling')+range('bgX','Horizontal',-250,250)+range('bgY','Vertical',-250,250)+toggle('customCorners','Separate corners','square')+(o.customCorners?['Top left','Top right','Bottom right','Bottom left'].map((v,j)=>range('corner'+j,v,0,120)).join(''):'')+
 range('bgStroke','Border width',0,24)+colorRow('bgStrokeInk','Border colour')+range('bgShadow','Shadow',0,65)+colorRow('bgShade','Shadow colour')+range('bgBlur','Backdrop blur',0,40))
}
function gradients(o){
 const n=clampAt(+o.stops||2,2,10),keys=gradientKeys(n)
 for(let [i,k] of keys.entries())o[k]??=pickerShade(i/n,.72,.52)
 return select('stops','Colour stops',[2,3,4,5,6,7,8,9,10])+keys.map((k,i)=>colorRow(k,Math.round(100*i/(n-1))+'%')).join('')+toggle('radial','Radial')+(o.radial?'':range('angle','Angle',0,360))+range('gradCenter','Gradient balance',5,95)
}
function gradientKeys(n){return n===5?['color','q1','mid','q3','end']:Array.from({length:n},(_,i)=>!i?'color':i===n-1?'end':i*2===n-1?'mid':'stop'+i)}

function strokeTotal(o){return strokeKeys.reduce((n,[k])=>n+(o[k+'Off']?0:o[k]||0),0)}
function glyph(c,o,f,t,x,y,w,A,E){
 if(!t.trim())return
 const m=c.getTransform(),z=Math.hypot(m.a,m.b)||1,angle=o.direction*Math.PI/180
 const shadow=(ink,dx,dy,blur,alpha,spread=0)=>{
  if(!alpha||!(dx||dy||blur||spread))return
  c.save();let shift=c.canvas.width+Math.abs(m.e)+w*z+1000
  c.setTransform(m.a,m.b,m.c,m.d,m.e-shift,m.f)
  c.shadowOffsetX=shift+dx*z;c.shadowOffsetY=dy*z;c.shadowBlur=blur*z;c.shadowColor=ink;c.globalAlpha*=alpha/100
  c.fillStyle=c.strokeStyle='#000'
  if(spread){c.lineWidth=spread*2;c.strokeText(t,x,y)}
  c.fillText(t,x,y);c.restore()
 }
 if(o.extraShadow)shadow(o.shade2,o.dx2,o.dy2,o.blur2,o.alpha2)
 if(o.outerGlow)shadow(o.glowInk,0,0,o.glowSize,100)
 shadow(o.effect==='Neon'?f.color:o.shade,o.xyShadow?o.shadowX:o.shadow*Math.cos(angle),o.xyShadow?o.shadowY:o.shadow*Math.sin(angle),['Glow','Neon'].includes(o.effect)?25:o.blur,o.shadeAlpha,o.spread)
 const total=strokeTotal(o),inside=o.placement==='Inside',middle=o.placement==='Centre'
 const fill=()=>{c.save();c.globalAlpha*=(o.fillAlpha??100)/100
 if(o.photoInk&&p.photos.length){
 const im=pics[p.photos[0].id]
 if(im?.naturalWidth){let texture=c.createPattern(im,'repeat');texture.setTransform(new DOMMatrix().translate(-500,-A).scale(1000/im.width));c.fillStyle=texture}
 }
 c.fillText(t,x,y);c.restore()}
 if(total||o.inner){
 const metrics=c.measureText(t),pad=Math.ceil(total+Math.max(Math.abs(metrics.actualBoundingBoxLeft||0),(metrics.actualBoundingBoxRight||w)-w,0)+5)
 const W=w+2*pad,H=A+E+2*pad,scale=Math.min(z,8192/W,8192/H,Math.sqrt(12000000/(W*H)))
 const layer=surface(W*scale,H*scale),q=layer.getContext('2d')
 q.scale(layer.width/W,layer.height/H);q.font=c.font;q.letterSpacing=c.letterSpacing;q.wordSpacing=c.wordSpacing;q.lineJoin=o.join==='Sharp'?'miter':o.join==='Bevel'?'bevel':'round';q.miterLimit=3
 const X=pad,Y=A+pad,draw=()=>c.drawImage(layer,x-X,y-Y,W,H)
 if(inside||middle)fill()
 let last=0
 for(const [key,k,alpha,end] of strokeKeys){
  if(o[key+'Off']||!o[key]||o[alpha]===0)continue
  q.clearRect(0,0,W,H);q.save()
  const colours=o.effect==='Golden border'?metallic['Golden shine']:o[key+'Grad']?[o[k],o[end]]:null
  q.strokeStyle=colours?fillGradient(q,colours,w,A+E,90,false,W/2,H/2):o[k];q.lineWidth=(last+o[key])*(middle?1:2);q.strokeText(t,X,Y)
  if(last){q.globalCompositeOperation='destination-out';q.lineWidth=last*(middle?1:2);q.strokeText(t,X,Y)}
  if(!middle){q.globalCompositeOperation=inside?'destination-in':'destination-out';q.fillText(t,X,Y)}
  q.restore();c.save();c.globalAlpha*=(o[alpha]??o.strokeAlpha)/100;draw();c.restore();last+=o[key]
 }
 if(!inside&&!middle)fill()
 if(o.inner){
  q.clearRect(0,0,W,H);q.fillStyle=o.innerInk;q.fillRect(0,0,W,H)
  q.globalCompositeOperation='destination-out';q.fillText(t,X,Y);q.globalCompositeOperation='source-over'
  q.shadowColor=o.innerInk;q.shadowBlur=o.innerBlur*scale;q.shadowOffsetY=scale*2
  const temp=surface(layer.width,layer.height);temp.getContext('2d').drawImage(layer,0,0)
  q.drawImage(temp,0,0,W,H);q.shadowColor='transparent';q.globalCompositeOperation='destination-in';q.fillText(t,X,Y);draw();temp.width=0
 }
 layer.width=0
 }else fill()
 if(o.reflection){c.save();c.globalAlpha*=o.reflection/100;c.translate(0,2*(y+E)+3);c.scale(1,-1);fill();c.restore()}
}
function heightFor(c,o){
 if(!o.text||o.hiddenBar)return 0
 if(!o.autoHeight)return o.height
 const [,d,w]=lettering(c,splitCaption(o),true,true)
 return Math.max(30,Math.ceil(d*Math.min(1,1000/Math.max(w,1)))+(o.barBefore||0)+(o.barAfter||0)+2*(o.barEdge==='None'?0:o.barWidth*3))
}
function formatPanel(o,bar){
 advancedDefaults(o)
 return '<details id=outlines><summary>Stroke · three outlines</summary>'+strokeTools(o)+'</details><details id=shadows><summary>Shadow & glow</summary>'+shadowTools(o)+'</details>'+
 D('Fill & effects',range('fillAlpha','Fill opacity',0,100)+toggle('photoInk','Photo inside text','image-plus')+range('reflection','Reflection',0,100)+range('depthAngle','3D direction',0,360)+colorRow('shade','Depth colour'))+
 '<div id=pieceOptions>'+wordOptions(o,bar)+'</div>'+(bar?D('Bar sizing',toggle('autoHeight','Automatic height','scaling')+range('barBefore','Top padding',0,100)+range('barAfter','Bottom padding',0,100)):nudges(o)+bgTools(o))+
 (!bar?row(B('',clean?'Show controls':'Clean preview','clearView()','wide').replace('<button','<button id=previewToggle')+B('','Before / after','compareText()')):'')
}
function compareText(){
 const old=undo.at(-1)
 if(!old)return msg('Make an edit first')
 show('Before / after','<div class=compare><div>Before<canvas id=earlier></canvas></div><div>Current<canvas id=later></canvas></div></div>')
 const current=p
 try{p=copy(old);render($('earlier'),720)}finally{p=current;render($('later'),720);render()}
}
function pickSection(k){
 const el=$(k==='outline'?'outlines':'shadows');openSection(el);el.open=true;el.scrollIntoView({block:'start'})
}
function wordOptions(o,bar){
 let source=bar?splitCaption(o).text:o.text
 const entries=o.byLetter?[...segment.segment(source)].filter(v=>v.segment.trim()).map(v=>({0:v.segment,index:v.index})):[...source.matchAll(o.byLine?/[^\n]+/g:/\S+/g)]
 const tag=entries.map((m,i)=>B('',esc(m[0]),'choosePiece('+m.index+','+(m.index+m[0].length)+')',o.pieceStart===m.index?'on':'')).join('')
 o.pieceSize??=o.size
 return D('Words & lines',row(['Letters','Words','Lines'].map((k,i)=>B('',k,'change(()=>Object.assign(O(),{byLetter:'+(!i)+',byLine:'+(i===2)+'}))',(o.byLetter?0:o.byLine?2:1)===i?'on':'')).join(''))+
 '<div class=chipline>'+tag+'</div>'+colorRow('highlight','Highlight')+range('pieceSize','Size',12,250)+
 row(B('','Apply to selection','applyPiece()')+B('','Clear styles',"set('runs',[],true)"))+
 (!bar?toggle('moveWords','Move words on canvas','move')+B('','Reset word positions',"set('wordPoints',[],true)",'wide'):''))
}
function choosePiece(a,b){const o=O();o.pieceStart=a;o.pieceEnd=b;ui();$('words').setSelectionRange(a,b)}
function applyPiece(){
 const o=O()
 if(o.pieceStart==null)return msg('Select a word or line above')
 change(()=>{o.runs.push({a:o.pieceStart,b:o.pieceEnd,style:{size:o.pieceSize,color:o.highlight}})})
}
function breakPanel(){
 dismissFloat()
 const o=O(),bar=tab==='Bars',text=bar?splitCaption(o).text:o.text
 const words=[...text.matchAll(/\S+/gu)]
 if(words.length<2)return msg('Type at least two words to set a line break')
 const gaps=words.slice(1).map((word,i)=>[words[i].index+words[i][0].length,word.index])
 const stops=new Set(gaps.flatMap(([a,b],i)=>text.slice(a,b).includes('\n')?[i]:[]))
 let single=false
 const result=()=>{let i=0;return text.replace(/(\S)(\s+)(?=\S)/gu,(_,letter,space)=>letter+(stops.has(i++)?'\n':' ')+space.slice(1).replace(/\n/g,' '))}
 show('Adjust lines','<p>Tap │ between words to start a new line. Tap again to join.</p><div class="breakChoices" id="breakChoices"></div><div id=breakText></div><div id=dividers></div>'+row(B('plus','Add break','addBreak()')+B('','Single line','clearBreaks()'))+row(B('','Cancel','dialog.close()')+B('check','Apply','applyBreaks()','primary')))
 const preview=()=>{
  $('breakText').textContent=result()
  $('breakChoices').innerHTML=words.map((m,i)=>'<span>'+esc(m[0])+'</span>'+(i<gaps.length?B('',stops.has(i)?'↵':'│','toggleBreak('+i+')',stops.has(i)?'on':'','Break after '+m[0]):'')).join('')
 }
 const display=()=>{preview();$('dividers').innerHTML=[...stops].sort((a,b)=>a-b).map((n,i)=>row('<input aria-label="Break '+(i+1)+'" type=range min=1 max='+gaps.length+' value='+(n+1)+' oninput="moveBreak(this,+this.dataset.at,+this.value-1)" data-at="'+n+'" onchange="finishBreak()">'+B('x','','toggleBreak('+n+')','','Remove break'))).join('')}
 window.moveBreak=(slider,old,n)=>{if(stops.has(n)){slider.value=old+1;return}stops.delete(old);stops.add(n);slider.dataset.at=n;preview()}
 window.finishBreak=display
 window.clearBreaks=()=>{single=true;stops.clear();display()}
 window.toggleBreak=i=>{if(stops.has(i))stops.delete(i);else stops.add(i);single=!stops.size;display()}
 window.addBreak=()=>{let at=gaps.map((_,j)=>j).filter(j=>!stops.has(j)).sort((a,b)=>Math.abs(a+1-words.length/2)-Math.abs(b+1-words.length/2))[0];if(at!=null)window.toggleBreak(at)}
 window.applyBreaks=()=>{
  dialog.close();change(()=>{
   o.text=result()
   if(bar){o.captionMode=single?'Single':'Manual';o.fitLines=true}
   else{o.fitWidth=true;o.textWidth=1000;o.wrapBox=false}
  })
 }
 display()
}

function selectTextLayers(){
 let eligible=p.layers.map((o,i)=>o.kind==='Text'&&!o.locked?i:-1).filter(i=>i>=0)
 if(!eligible.length)return msg('Add or unlock text first')
 show('Select text layers',row(B('','Select all',"for(let box of dialog.querySelectorAll('input'))box.checked=true")+B('','Clear',"for(let box of dialog.querySelectorAll('input'))box.checked=false"))+
 eligible.map(i=>'<label class=settingLine>'+esc(p.layers[i].text.slice(0,32)||'Text')+'<input type=checkbox value="'+i+'" '+(p.layers[i].group||i===sel?'checked':'')+'></label>').join('')+
 row(B('','Group',"batchText('group')")+B('','Ungroup',"batchText('ungroup')"))+
 B('','Apply copied style',"batchText('style')",'wide'))
}
function batchText(action){
 const list=Array.from(dialog.querySelectorAll('input:checked'),el=>p.layers[+el.value])
 if(!list.length)return msg('Select text layers first')
 if(action==='style'&&!clip)return msg('Copy a style in Text first')
 dialog.close()
 change(()=>{for(const o of list){
 if(action==='style')Object.assign(o,clip)
 else o.group=action==='group'
 }})
}
function textRail(bar){
 const tabs=['Text','Fill','Stroke','Shadow',bar?'Bars':'BG','Effects',...(bar?[]:['Shape','Position']),'Presets']
 return '<div class="chips textRail">'+tabs.map(k=>B('',k,"jumpText('"+k+"')")).join('')+'</div>'
}
function jumpText(k){
 let details=Array.from($('panel').querySelectorAll('details'))
 const find=s=>details.find(el=>el.firstChild.textContent.startsWith(s))
 let el=({Text:find('Words & lines'),Fill:$('fillStart'),Stroke:$('outlines'),Shadow:$('shadows'),Bars:find('Bar style'),BG:find('Text background'),Effects:$('looks'),Shape:find('Text lines'),Position:find('Precise'),Presets:find('Presets')})[k]
 if(!el)return
 openSection(el)
 if(el.closest('#format'))$('format').open=true
 if(el.tagName==='DETAILS')el.open=true
 el.scrollIntoView({block:'start'})
}
