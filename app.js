
const $=id=>document.getElementById(id),I=n=>icons[n]||'',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),B=(n,t,a,c='',title=t)=>`<button title="${esc(title)}" class="${c}" onclick="${esc(a)}">${I(n)}${t}</button>`,row=s=>'<div class=row>'+s+'</div>',H=t=>'<h4>'+t+'</h4>',D=(t,s)=>'<details><summary>'+t+'</summary>'+s+'</details>',copy=structuredClone.bind(window),uid=()=>crypto.randomUUID(),fonts=['Anek Kannada','Noto Sans Kannada','Noto Serif Kannada','Baloo Tamma 2','Tiro Kannada','Poppins','Montserrat','Roboto','Anton','Oswald'],tabs={Shade:'blend',Photos:'images',Collage:'layout-dashboard',Text:'type',Bars:'panels-top-left',Overlay:'blend',Crop:'crop',Watermark:'stamp',Layers:'layers'},ratios={'Original':0,'1:1':1,'4:5':.8,'3:4':.75,'9:16':9/16,'2:3':2/3,'5:4':1.25,'9:19':9/19,'21:9':21/9,'16:9':16/9,'3:2':1.5,'4:3':4/3,'2:1':2}
let projectTextStyle=null;let lastSize={},pics={},files={},p,tab='Collage',ix=0,sel=-1,barKey='top',zoom=1,undo=[],redo=[],timer,notice,drag,db,bounds=[],boxes=[],Y=0,h=0,dirty=false,clip,custom={},styleList=[],recent=[],sample=true
const C=$('cv'),ctx=C.getContext('2d'),dialog=$('modal'),photo=id=>({id,brightness:100,contrast:100,saturation:100,mono:0,warmth:0,z:1,dx:0,dy:0,r:0,flip:1,fy:1}),style=()=>({font:fonts[0],size:70,color:'#ffffff',weight:700,align:'center',line:1.2,space:0,word:0,pad:14,stroke:0,outline:'#111111',outer:0,edge:'#ffffff',shadow:0,blur:0,direction:60,shade:'#000000',bg:'#000000',alpha:0,round:0,grad:false,end:'#fab04b',bgEnd:'#5146dc',effect:'Plain',runs:[]}),txt=(kind='Text',text='')=>({kind,text,x:.5,y:.5,r:0,opacity:100,sx:1,sy:1,skew:0,flip:1,mode:'Single',gap:280,...style()}),fresh=()=>({id:uid(),name:'Untitled project',photos:[],layers:[],ratio:'1:1',layout:0,gap:12,radius:0,shape:'Rectangle',bg:'#ffffff',top:txt(),bottom:txt()})
function msg(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,2900)}
function load(id,url){let im=new Image();im.src=url;pics[id]=im;return im.decode()}
async function face(n,url){let f=new FontFace(n,'url("'+url+'")',{weight:'100 900'});document.fonts.add(await f.load())}
function oldRects(n,l){
let a=[],split=(n,c,x=0,y=0,w=1,h=1)=>{let rows=Math.ceil(n/c);for(let i=0;i<n;i++){let r=Math.floor(i/c),m=Math.min(c,n-r*c);a.push([x+i%c*w/m,y+r*h/rows,w/m,h/rows])}}
if(n<2)return [[0,0,1,1]]
if(l==0||l==1){a.push([0,0,1,.55]);split(n-1,Math.ceil(Math.sqrt(n-1)),0,.55,1,.45);if(l)a=a.map(([x,y,w,h])=>[y,x,h,w])}
if(l==2)split(n,Math.ceil(Math.sqrt(n)))
if(l==3)split(n,n)
if(l==4)split(n,1)
if(l==5){split(n-1,Math.ceil(Math.sqrt(n-1)),0,0,1,.5);a.push([0,.5,1,.5])}
return a}
function shape(c,w,h,s,r){c.beginPath()
if(s=='Oval')c.ellipse(w/2,h/2,w/2,h/2,0,0,7)
else if(['Diamond','Hexagon','Star','Heart'].includes(s)){
c.save();c.scale(w,h)
if(s=='Heart'){c.moveTo(.5,1);c.bezierCurveTo(-.55,.25,.32,-.25,.5,.16);c.bezierCurveTo(.68,-.25,1.55,.25,.5,1)}
else{let n=s=='Diamond'?4:s=='Star'?10:6;for(let i=0;i<n;i++){let t=i*Math.PI*2/n,b=n==10&&i%2?.23:.5;c.lineTo(.5+b*Math.sin(t),.5-b*Math.cos(t))}}c.restore()}
else c.roundRect(0,0,w,h,Math.min(w/2,h/2,r));c.closePath();c.clip()}
function picture(c,f,w,h,s,r,skipCine=false){let im=pics[f.id];if(!im?.naturalWidth)return
if(!skipCine&&p?.photos?.includes(f)){let o=cineBlendFor(p.cinemaLayers,cinePhotoId(f));if(o&&w>0&&h>0)return cineFeatherPhoto(c,w,h,o,q=>picture(q,f,w,h,s,r,true))}
c.save();shape(c,w,h,s,r);c.translate(w/2,h/2);let a=f.r*Math.PI/180,b=Math.abs(Math.cos(a)),d=Math.abs(Math.sin(a)),z=Math.max((w*b+h*d)/im.width,(h*b+w*d)/im.height)*f.z
c.rotate(a);c.scale(f.flip,f.fy);let W=im.width*z,H=im.height*z;if(f.brightness!=null&&[f.brightness,f.contrast,f.saturation,f.mono,f.warmth].join()!= '100,100,100,0,0')c.filter=`brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturation}%) sepia(${f.warmth}%) grayscale(${f.mono}%)`;c.drawImage(previewSource(im),-W/2+f.dx*(W-w*b-h*d)/2,-H/2+f.dy*(H-h*b-w*d)/2,W,H);c.restore()}
function gradient(c,a,b,w){let g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,a);g.addColorStop(1,b);return g}
const segment=new Intl.Segmenter('kn',{granularity:'grapheme'})
function lettering(c,o,bar=false,measure=false){
if(!o.text)return [0,0];prep(o)
let size=o.size,lines=[[]],width=0,max=Math.max(10,(bar?1000:o.textWidth||1000)-2*o.pad-2*strokeTotal(o)),step=size*o.line,as=0,de=0
function font(f){c.font=(o.italic?'italic ':'')+f.weight+' '+f.size+'px "'+f.font+'","Anek Kannada",sans-serif';c.letterSpacing=o.space+'px';c.wordSpacing=o.word+'px'}
let units=[]
for(let {segment:t,index:j} of segment.segment(o.text)){
let prev=units.at(-1)
if(prev&&(legacyPart(t)===legacyPart(prev.t)||!legacy(o.font)&&!o.runs.some(r=>legacy(r.style.font)))&&(/[್]‍?$/.test(prev.t)||(!o.curve&&!o.wave&&!o.perspective&&!['Arc','Circle'].includes(o.effect)&&!o.runs.some(r=>r.a===j||r.b===j)&&!/\s/.test(t+prev.t)&&prev.t.length<2000)))prev.t+=t
else units.push({t,j})}
// Measure the longest word before wrapping so the first rows don't jump
// when a wider Kannada word occurs later in the caption.
const wrapping=!bar&&o.wrapBox&&!o.fitWidth
if(wrapping){
 let wordWidth=0
 for(const {t,j} of units){
  if(!t.trim()){wordWidth=0;continue}
  let f=o
  for(const r of o.runs)if(j>=r.a&&j<r.b)f={...f,...r.style}
  if(legacy(f.font)&&!legacyPart(t))f={...f,font:'Anek Kannada'}
  font(f)
  wordWidth+=c.measureText(legacy(f.font)&&legacyPart(t)?ascii(t):t).width
  max=Math.min(1000,Math.max(max,wordWidth))
 }
}
for(let {t,j} of units){
if(t=='\n'){lines.push([]);width=0;continue}
let f=o;for(let r of o.runs)if(j>=r.a&&j<r.b)f={...f,...r.style}
if(legacy(f.font)){if(legacyPart(t))t=ascii(t);else f={...f,font:'Anek Kannada'}}
font(f);let m=c.measureText(t)

if(!(bar?o.fitLines:o.fitWidth)&&m.width>max&&t.length>1&&!legacy(f.font)){let segments=[...segment.segment(t)],cut=0
for(let seg of segments){let end=seg.index+seg.segment.length;if(c.measureText(t.slice(0,end)).width>max&&cut)break;if(!t.slice(0,end).endsWith("್"))cut=end}
if(cut&&cut<t.length){units.splice(units.findIndex(u=>u.j===j)+1,0,{t:t.slice(cut),j:j+cut});t=t.slice(0,cut);m=c.measureText(t)}}let w=m.width;as=Math.max(as,m.actualBoundingBoxAscent);de=Math.max(de,m.actualBoundingBoxDescent);step=Math.max(step,f.size*o.line)
if(wrapping&&!t.trim()&&!width)continue
if(width+w>max+.001&&width&&!(bar?o.fitLines:o.fitWidth)){
 if(wrapping){
  if(!t.trim()){lines.push([]);width=0;continue}
  let row=lines.at(-1),space=row.findLastIndex(e=>!e.t.trim())
  if(space>=0){const next=row.splice(space+1);row.pop();lines.push(next);width=next.reduce((n,e)=>n+e.w,0)}
  else{lines.push([]);width=0}
 }else{lines.push([]);width=0}
}
lines.at(-1).push({t,f,w,j});width+=w}
if(wrapping)for(const row of lines)while(row.length&&!row.at(-1).t.trim())row.pop()
let widths=lines.map(l=>l.reduce((a,b)=>a+b.w,0)),W=bar?1000:(o.wrapBox&&!o.fitWidth?max:o.fitWidth?Math.min(max,Math.max(...widths)):Math.max(...widths))+2*o.pad,A=Math.max(as,size*.58),E=Math.max(de,o.under?size*.15:0),pad=o.pad+strokeTotal(o)
step=Math.max(step,A+E);let H=Math.ceil(step*(lines.length-1)+A+E+2*pad)
if(measure)return [W,H,Math.max(...widths)+2*pad]
c.save();c.lineJoin='round'
if(!bar&&!o.eachLine){
 let left=0,right=0,top=0,bottom=0
 lines.forEach((l,j)=>{
  let [x,y]=o.offsets?.[j]||[0,0],bend=(o.curve||0)*widths[j]/500
  left=Math.min(left,x);right=Math.max(right,x)
  top=Math.min(top,y+Math.min(0,bend));bottom=Math.max(bottom,y+Math.max(0,bend))
 })
 c.save();c.translate((left+right)/2,(top+bottom)/2)
 textBack(c,o,W+right-left+2*((o.padX??o.pad)-o.pad),H+bottom-top+2*((o.padY??o.pad)-o.pad));c.restore()
}
let wordIndex=-1
lines.forEach((l,i)=>{
c.save();let avail=bar?max:W-2*o.pad,w=widths[i],x=o.align=='left'||o.align=='justify'?-avail/2:o.align=='right'?avail/2-w:-w/2,y=-H/2+pad+A+i*step,spaces=l.filter(e=>e.t==' ').length
if(!bar){
 const shift=o.offsets?.[i]||[0,0];x+=shift[0];y+=shift[1]
 if(o.eachLine){c.save();c.translate(x+w/2,y+(E-A)/2);textBack(c,o,w+2*(o.padX??o.pad),A+E+2*(o.padY??o.pad));c.restore()}
 if((o.equalLines||o.fitWidth)&&w){let scale=o.equalLines?avail/w:Math.min(1,avail/w);let base=o.align==='left'?-avail/2:o.align==='right'?avail/2:0;c.translate(base,0);c.scale(scale,1);c.translate(-base,0)}
 if(c===ctx&&!o.moveWords&&o.lineMove&&L()===o&&tab==='Text'&&!o.locked)moveLine(c,o,i,x-30,y-A/2)
}
const startX=x,lineW=Math.max(1,w)
let inWord=false
for(let e of l){let {t,f,w}=e;font(f);c.save()
 if(!bar&&t.trim()){
  if(!inWord)wordIndex++
  const [dx,dy]=o.wordPoints?.[wordIndex]||[0,0];c.translate(dx,dy)
  if(!inWord&&c===ctx&&o.moveWords&&L()===o&&tab==='Text'&&!o.locked)moveLine(c,o,wordIndex,x,y-A-15,true)
  inWord=true
 }else inWord=false
 if(!bar&&(o.wave||o.perspective)){
  let u=(x+w/2-startX)/lineW
  c.translate(x+w/2,y+(o.wave||0)*Math.sin(u*2*Math.PI));c.scale(1,1+(o.perspective||0)/100*(2*u-1));c.translate(-x-w/2,-y)
 }
 c.globalAlpha*=o.ink/100;c.fillStyle=(f!==o&&f.color!==o.color?f.color:inkPaint(c,o,f,W,H,y,A,E));relief(c,o,t,x,y)
if(!bar&&o.curve){
 const u=(x+w/2-startX)/lineW*2-1,k=o.curve*lineW/500
 c.translate(x+w/2,y+k*(1-u*u));c.rotate(Math.atan(-4*k*u/lineW));c.translate(-x-w/2,-y)
}else if(!bar&&['Arc','Circle'].includes(o.effect)){let rad=o.effect=='Circle'?Math.max(110,widths[i]/6):430,a=(x+w/2)/rad;c.translate(rad*Math.sin(a),y+rad*(1-Math.cos(a))-(o.effect=='Circle'?rad:40));c.rotate(a);c.translate(-x-w/2,-y)}
if(['3D','Long shadow'].includes(o.effect)){c.save();c.fillStyle=o.shade;for(let k=o.effect=='3D'?o.depth*2:o.depth*7;k>0;k--){const a=(o.depthAngle??45)*Math.PI/180;c.fillText(t,x+k*1.414*Math.cos(a),y+k*1.414*Math.sin(a))};c.restore()}
glyph(c,o,f,t,x,y,w,A,E);if(['Diamond','Glitter'].includes(o.effect)){c.save();c.shadowColor='transparent';c.fillStyle='#fff';for(let j=0;j<Math.floor(w/16);j++){let xx=x+((j*29+7)%w),yy=y-A*((j*13%17)/17);c.fillRect(xx-2,yy,5,1);c.fillRect(xx,yy-2,1,5)}c.restore()}if(o.under)c.fillRect(x,y+f.size*.08,w,f.size*.052);if(o.strike)c.fillRect(x,y-f.size*.29,w,f.size*.05)
c.restore();x+=w+(o.align=='justify'&&i<lines.length-1&&spaces&&t==' '?(avail-widths[i])/spaces:0)
}c.restore()})
c.restore();return [W,H]}
let previewFrame=null
function queueDragPreview(){
 if(previewFrame!==null)return
 previewFrame=requestAnimationFrame(()=>{previewFrame=null;if(drag||pinch||rangeGesture)render()})
}
let handles=null;function render(out=C,res=1200){if(out===C){
 clearTimeout(settleRange)
 if(previewFrame!==null){cancelAnimationFrame(previewFrame);previewFrame=null}
 if(rangeGesture||drag?.moved||pinch)res=Math.min(res,600)
 lineDots=[];barRects={}}
let c=out.getContext('2d'),im=pics[p.photos[0]?.id],rot=p.photos[0]?.r%180==90,ratio=(p.ratio=='Custom'?p.custom:0)||ratios[p.ratio]||(im?(rot?im.height/im.width:im.width/im.height):1)
defaults12();h=1000/ratio;Y=heightFor(c,p.top);let bot=heightFor(c,p.bottom);let barScale=p.fixed?Math.min(1,h*.8/Math.max(1,Y+bot)):1;Y*=barScale;bot*=barScale;if(p.fixed)h-=Y+bot;let total=Y+h+bot,z=res?res/Math.max(total,1000):(im?(rot?im.height:im.width)/1000:1.08)
let ow=Math.round(1000*z),oh=Math.round(total*z);if(out===C)lastSize={total,original:im?(rot?im.height:im.width):1080};if(out===C&&ow===out.width&&oh===out.height&&c.reset)c.reset();else{out.width=ow;out.height=oh}c.scale(out.width/1000,out.height/total);c.imageSmoothingQuality=out===C?'medium':'high';c.fillStyle=p.bgGrad&&hexOK(p.bgMid)&&hexOK(p.bgEnd)?fillGradient(c,[p.bg,p.bgMid,p.bgEnd],1000,total,90,false,500,total/2):p.bg;c.fillRect(0,0,1000,total);c.save();c.translate(0,Y);c.beginPath();c.rect(0,0,1000,h);c.clip()
if(out===C)previewPhotos(c,ow,oh);else composePhotos(c)
shadePaint(c);cineRenderPhoto(c);cineRenderPhoto(c,true,h);if(out===C)handles=null;bounds=[];p.layers.forEach((o,i)=>{if(o.hidden)return
function draw(x,y){c.save();c.translate(x,y);c.globalAlpha=o.opacity/100;c.rotate(o.r*Math.PI/180);c.transform(o.sx*o.flip,0,o.skew/100,o.sy,0,0)
let W=o.w,H=W*pics[o.id]?.height/pics[o.id]?.width
if(o.kind==='Map')H=drawMap(c,o);else if(o.kind=='Overlay'){c.save();c.translate(-W/2,-H/2);picture(c,{...photo(o.id)},W,H,o.shape,o.round);c.restore()}else [W,H]=lettering(c,o)
if(out===C&&!clean&&pref('handles')&&i===sel&&!o.fixedPos&&(!drag||drag.wrap)&&!(tab==='Text'&&(o.lineMove||o.moveWords))&&o.mode=='Single'&&!o.locked){
 let m=c.getTransform(),map=(u,v)=>[(m.a*u+m.c*v+m.e)*1000/out.width,(m.b*u+m.d*v+m.f)*total/out.height-Y]
 handles={resize:map(W/2,H/2),rotate:map(W/2,-H/2)}
 if(handles.rotate[1]<20||handles.rotate[0]>980)handles.rotate=map(-W/2,-H/2)
 if(o.kind==='Text'&&tab==='Text'&&o.text){
  const grip=(u)=>map(u,0).map((v,j)=>clampAt(v,26,(j?h:1000)-26))
  handles.wrapLeft=grip(-W/2);handles.wrapRight=grip(W/2)
 }
 if(o.kind==='Text'||o.kind==='Watermark'||o.kind==='Map'){
  const clampCorner=([a,b])=>[Math.max(40,Math.min(960,a)),Math.max(40,Math.min(h-40,b))]
  const candidates=[map(-W/2,-H/2),map(-W/2,H/2),map(W/2,-H/2)].map(clampCorner)
  const corner=candidates.find(([a,b])=>Object.values(handles).every(([x,y])=>Math.hypot(a-x,b-y)>85&&Math.hypot(a-o.x*1000,b-o.y*h)>58))
  if(corner)handles.remove=corner
 }
 c.strokeStyle='#ffffff';c.lineWidth=2;c.strokeRect(-W/2,-H/2,W,H)
 c.save();c.setTransform(out.width/1000,0,0,out.height/total,0,Y*out.height/total)
 for(let [k,[u,v]] of Object.entries(handles)){
 if(k.startsWith('wrap')){
  const px=1000/Math.max(120,C.clientWidth||320),half=Math.min(9*px,Math.max(5*px,H*o.sy*.25))
  c.save();c.globalAlpha=1;c.translate(u,v);c.rotate(o.r*Math.PI/180)
  c.lineCap='round';c.beginPath();c.moveTo(0,-half);c.lineTo(0,half)
  c.strokeStyle='#123e39';c.lineWidth=5*px;c.stroke()
  c.strokeStyle='#fff';c.lineWidth=3*px;c.stroke();c.restore();continue
 }
 if(k==='remove'){
  c.globalAlpha=1;c.fillStyle='#a33441';c.beginPath();c.arc(u,v,35,0,Math.PI*2);c.fill();c.lineWidth=4;c.stroke()
  c.beginPath();c.lineWidth=6;c.lineCap='round';c.moveTo(u-12,v-12);c.lineTo(u+12,v+12);c.moveTo(u-12,v+12);c.lineTo(u+12,v-12);c.stroke();continue
 }
 c.fillStyle='#216b61';c.beginPath();c.arc(u,v,22,0,Math.PI*2);c.fill();c.lineWidth=3;c.stroke()
 c.fillStyle='white';c.font='bold 31px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k=='rotate'?'↻':'↘',u,v+1)}
 c.restore()}
bounds[i]=[x,y,W*o.sx,H*o.sy];c.restore()}
if(o.mode=='Grid'||o.mode=='Diagonal'){for(let y=0;y<=h+o.gap;y+=o.gap)for(let x=0;x<=1000+o.gap;x+=o.gap)draw(x+o.x*o.gap-(y/o.gap%2)*o.gap/2,y+o.y*o.gap)}
else draw(o.x*1000,o.y*h)})
if(out===C&&!clean){if(pref('guides'))guideLines(c);if(pref('handles'))markLines(c)}c.restore();drawBar(c,p.top,Y/2,Y);drawBar(c,p.bottom,total-bot/2,bot);drawBarCaption(c,p.top,Y/2,Y);drawBarCaption(c,p.bottom,total-bot/2,bot);if(p.edgeAt=='Canvas')border(c,1000,total)
if(out===C&&!clean&&tab=='Crop'&&boxes[ix]){let [x,y,w,d,path]=boxes[ix];c.save();c.translate(0,Y);c.clip(path);c.strokeStyle='rgba(255,255,255,.62)';c.lineWidth=1.6;c.beginPath();for(let k of [1/3,2/3]){c.moveTo(x+w*k,y);c.lineTo(x+w*k,y+d);c.moveTo(x,y+d*k);c.lineTo(x+w,y+d*k)}c.stroke();c.restore()}if(out===C&&!(drag?.wrap&&drag.moved)){fit();syncFloat();let d=$('dims');if(d)d.textContent=(p.ratio=='Custom'?Number(p.custom.toFixed(3))+':1':p.ratio)+' · '+out.width+' × '+out.height+' preview'}}
function fit(){let s=$('stage'),z=zoom*Math.min((s.clientWidth-28)/C.width,(s.clientHeight-18)/C.height);C.style.width=Math.max(1,C.width*z)+'px';C.style.height=Math.max(1,C.height*z)+'px'}
new ResizeObserver(fit).observe($('stage'))


const L=()=>p.layers[sel],F=()=>p.photos[ix],O=()=>tab=='Shade'?shadeCurrent():tab=='Bars'?p[barKey]:['Photos','Crop'].includes(tab)?F():tab=='Collage'?p:L()
function remember(){undo.push(copy(p));if(undo.length>45)undo.shift();redo=[];dirty=true}
// A slider gesture is one edit, even if the browser sends many input events.
let rangeGesture=null,rangeEvent=null,settleRange
document.addEventListener('input',e=>{
 if(e.target.type!=='range'||!e.target.closest('#panel'))return
 rangeEvent=e.target
},true)
document.addEventListener('input',()=>{rangeEvent=null})
function finishRange(){
 if(!rangeGesture)return
 // Paint the final position before doing a detailed pass between gestures.
 if(previewFrame!==null)render()
 rangeGesture=null;rangeEvent=null
 update(false,false)
 clearTimeout(settleRange)
 settleRange=setTimeout(()=>{if(!landing&&!rangeGesture&&!drag&&!pinch)render()},140)
}
document.addEventListener('change',e=>{if(e.target===rangeGesture)finishRange()},true)
// Keep the native slider for painting, keyboard and accessibility, but never
// allow the browser's native touch/track gesture to edit it. The wrapper owns
// pointer gestures; vertical motion wins permanently until the next touch.
let rangeTouch=null;
function rangeParent(el){return el.parentElement.classList.contains('kpsSliderSurface')?el.parentElement.parentElement:el.parentElement}
function rangePrevious(el){return (el.parentElement.classList.contains('kpsSliderSurface')?el.parentElement:el).previousElementSibling}
function guardSlider(el){
 if(el.parentElement?.classList.contains('kpsSliderSurface'))return;
 const surface=document.createElement('span');surface.className='kpsSliderSurface';
 el.before(surface);surface.append(el)
}
function guardSliders(root){
 if(root.nodeType!==1)return;
 if(root.matches('input[type=range]'))guardSlider(root);
 else root.querySelectorAll('input[type=range]').forEach(guardSlider)
}
guardSliders(document.body);
new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)guardSliders(node)}).observe(document.body,{childList:true,subtree:true});
function trackRange(e){
 const t=rangeTouch;if(!t||e.pointerId!==t.id||t.cancelled)return;
 if(!t.el.isConnected){rangeTouch=null;return}
 const dx=e.clientX-t.x,dy=e.clientY-t.y,ax=Math.abs(dx),ay=Math.abs(dy);
 if(!t.moved){
  if(ay>=7&&ay>=ax*.75){t.cancelled=true;return}
  if(ax<8||ax<ay*1.5)return;
  t.moved=true;
  try{t.surface.setPointerCapture(e.pointerId)}catch{}
  t.el.dispatchEvent(new Event('kps-slider-start',{bubbles:true}))
 }
 const {el,width,lo,hi,start}=t,old=el.value;
 el.value=start+(hi-lo)*dx/width;
 if(el.value!==old){t.changed=true;el.dispatchEvent(new Event('input',{bubbles:true}))}
 if(e.cancelable)e.preventDefault()
}
function releaseRange(e){
 if(!rangeTouch||rangeTouch.id!==e.pointerId)return;
 const {el,moved,changed}=rangeTouch;rangeTouch=null;
 if(changed)el.dispatchEvent(new Event('change',{bubbles:true}));
 if(moved)el.dispatchEvent(new Event('kps-slider-end',{bubbles:true}))
}
document.addEventListener('pointerdown',e=>{
 if(rangeTouch)return;
 const surface=e.target.closest?.('.kpsSliderSurface'),el=surface?.querySelector('input[type=range]');
 if(rangeGesture&&el!==rangeGesture)finishRange();
 if(!el||el.disabled||e.isPrimary===false||e.button!==0)return;
 const rect=el.getBoundingClientRect(),lo=Number(el.min||0),hi=Number(el.max||100),start=Number(el.value);
 if(rect.width<=16||hi<=lo)return;
 const width=rect.width-16,thumb=rect.left+8+width*(start-lo)/(hi-lo);
 // No action until the finger starts at the handle and moves horizontally.
 if(Math.abs(e.clientX-thumb)>14||Math.abs(e.clientY-(rect.top+rect.height/2))>15)return;
 rangeTouch={el,surface,id:e.pointerId,x:e.clientX,y:e.clientY,width,lo,hi,start,moved:false,changed:false,cancelled:false}
},true);
document.addEventListener('pointermove',trackRange,{capture:true,passive:false});
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,releaseRange,true);
// Also suppress the implicit click forwarded by a wrapping <label>.
document.addEventListener('click',e=>{if(e.target.closest?.('.kpsSliderSurface')&&e.detail){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('focusout',e=>{if(e.target===rangeGesture)finishRange()},true)
function change(fn,redraw=true){
 if(rangeEvent&&!redraw){
  if(rangeGesture!==rangeEvent){rangeGesture=rangeEvent;remember();clearTimeout(timer)}
  rangeEvent=null;fn();queueDragPreview();return
 }
 remember();fn();update(redraw)
}
function update(redraw=true,paint=true){if(redraw)ui();if(paint)render();if(tab==='Text'&&L()&&pref('reuse'))projectTextStyle=styleOf(L());dirty=true;clearTimeout(timer);timer=setTimeout(save,450);$('status').textContent='Saving…'}
function historyGo(a,b){if(!a.length)return;b.push(p);p=a.pop();if(!L())sel=-1;if(!F())ix=0;if(['Overlay','Watermark','Text','Map'].includes(tab)&&L()?.kind!==tab)sel=p.layers.findLastIndex(v=>v.kind===tab&&!v.hidden);update()}
function go(t){let needsPaint=clean||tab==='Bars'||t==='Bars'||tab=='Crop'||t=='Crop'||sel>=0||handles;clean=false;tab=t;drop=false;document.body.classList.remove('full');if(['Crop','Photos','Collage','Tools','Shade','Bars'].includes(t))sel=-1;ui();if(needsPaint)render();$('side').scrollTop=0}
function set(k,v,r=false){if(k=='font'){typeface(v);localStorage.lastFont=v}if(O()?.locked)return;change(()=>{if(tab==='Bars'&&lineMode(O())==='Two lines'){
 if(k==='size'){let delta=v-O().size;for(let field of ['firstSize','secondSize'])O()[field]=clampAt((O()[field]||O().size)+delta,1,500)}
 if(k==='color')O().firstInk=v
}if(tab==='Text'&&v&&k==='moveWords')O().lineMove=false
if(tab==='Text'&&v&&k==='lineMove')O().moveWords=false
if(tab==='Bars'&&k==='fitLines')O().captionMode='Manual'
if(tab==='Bars'&&k==='captionMode'&&v==='Two lines')O().firstInk??=O().color
if(tab==='Bars'&&k==='freeBarText'&&v&&!O().fixedPos)O().adjustBar=true
O()[k]=v;if(k==='pad'&&tab==='Text')O().padX=O().padY=v;if(k==="bg" &&O()===p)p.bgGrad=false;if(k=='text'){delete O().pieceStart;delete O().wordPoints;const label=document.querySelector('.fontpick .specimen');if(label)label.outerHTML=sampleHTML(O().font,v,O().weight);O().runs=[];O().hiddenBar=false;const el=$('pieceOptions');if(el){const opened=el.firstChild.open;el.innerHTML=wordOptions(O(),tab==='Bars');el.firstChild.open=opened}};if(k=='layout')p.creative='Grid';if(k=='color'&&metallic[O().effect])O().effect='Plain';if(tab=='Bars')syncBars(O());if(k=='mode'){O().r=v=='Diagonal'?-35:0;O().x=v=='Corner'?.8:.5;O().y=v=='Corner'?.92:.5}},r)}
function fontSizeInput(n){return `<input class=kpsFontNumber aria-label="Font size" type=number inputmode=numeric min=1 max=500 value="${Number(n)}" onchange="commitFontSize(this)" onkeydown="if(event.key==='Enter')this.blur()">`}
function commitFontSize(el){let v=Number(el.value);if(!el.value||!Number.isFinite(v)){el.value=O().size;return}set('size',clampAt(Math.round(v),1,500),true)}
function commitRangeNumber(el,k){let adjacent=el.parentElement.nextElementSibling,slider=adjacent.matches('input[type=range]')?adjacent:adjacent.querySelector('input[type=range]');if(!el.value||!Number.isFinite(Number(el.value))){el.value=slider.value;return}slider.value=el.value;el.value=slider.value;set(k,+slider.value,true)}
function range(k,t,a,b,s=1){return H(`<input class=kpsRangeNumber type=number inputmode=decimal aria-label="${esc(t)} precise value" min="${a}" max="${b}" step="${s}" value="${O()[k]}" onchange="commitRangeNumber(this,'${k}')" onkeydown="if(event.key==='Enter')this.blur()">${t}`)+`<input type=range aria-label="${esc(t)}" min="${a}" max="${b}" step="${s}" value="${O()[k]}" oninput="rangePrevious(this).firstChild.value=this.value;set('${k}',+this.value)">`}
const options=(arr,v)=>arr.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`).join(''),select=(k,t,arr)=>H(t)+`<select onchange="set('${k}',${typeof arr[0]=='number'?'+':''}this.value,true)">${options(arr,O()[k])}</select>`,color=colorRow,toggle=(k,t,n)=>B(n,t,`set('${k}',!O().${k},true)`,O()[k]?'on':'',k),shapes=['Rectangle','Oval','Diamond','Heart','Hexagon','Star']
function rememberColor(c){recent=[c,...recent.filter(x=>x!=c)].slice(0,14);try{localStorage.colors=JSON.stringify(recent)}catch{}}
function swatch(k,colors){return '<div class="row wrap">'+colors.map(x=>`<button class="dot ${O()[k]==x?'on':''}" style="background:${x};flex:none" onclick="set('${k}','${x}',true)"></button>`).join('')+'</div>'}
function thumbs(){return '<div id=thumbs>'+p.photos.map((f,i)=>`<button onclick="ix=${i};go('Crop')" class="${F()==f?'on':''}"><img src="${pics[f.id].src.startsWith('data:')?thumb(f.id):pics[f.id].src}"></button>`).join('')+'</div>'}
let mini={}
function thumb(id){if(!mini[id]){let c=document.createElement('canvas');c.width=c.height=110;picture(c.getContext('2d'),photo(id),110,110,'Rectangle',0);mini[id]=c.toDataURL('image/jpeg')}return mini[id]}
function writing(){return ['Text','Watermark','Bars'].includes(tab)}
function removeWords(){
 if((!writing()&&tab!=='Map')||O()?.locked)return
 if(tab==='Bars'){set('text','',true);return}
 if(!L()||L().kind!==tab)return
 drag=null;lastTextTap=null
 change(()=>{p.layers.splice(sel,1);sel=-1})
 $('side').scrollTop=0
}
function add(kind){change(()=>{let o=txt(kind,kind=='Watermark'?'Karnataka Prapancha':'ನಮಸ್ಕಾರ');if(kind=='Watermark')Object.assign(o,{size:32,opacity:45});else{Object.assign(o,{blur:6,shadow:3});if(pref('reuse')&&projectTextStyle)Object.assign(o,structuredClone(projectTextStyle))}sel=p.layers.push(o)-1;tab=kind});$('side').scrollTop=0;$('words').select()}
function styleOf(o){
 const exclude='kind text x y r sx sy flip skew group locked hidden mode runs offsets wordPoints lineMove moveWords fixedPos pieceStart pieceEnd shadeId'.split(' ')
 return Object.fromEntries(Object.entries(o).filter(([k,v])=>!exclude.includes(k)&&typeof v!=='object'))
}
function preset(i){change(()=>Object.assign(O(),style(),[{color:'#ffdb36',stroke:6,size:88},{alpha:100,bg:'#c82033',size:56},{size:55,grad:true,end:'#fa9be3',blur:10},{size:86,stroke:5,weight:800},{space:5,size:48,blur:9,shadow:4}][i]))}
function rich(){let t=$('words'),a=t.selectionStart,b=t.selectionEnd;if(a==b)return msg('Select words in the text box first');typeface($('rf').value);change(()=>O().runs.push({a,b,style:{font:$('rf').value,size:+$('rs').value,color:$('rc').value}}))}
function editor(o,bar){
let fs=[...fonts,...Object.keys(custom)]
return textControls(o,bar)+(bar?'':backgroundUI(o))+'<details id=format><summary>Formatting & effects</summary>'+


row(B('bold','',"set('weight',O().weight>=700?400:700,true)",o.weight>=700?'on':'','Bold')+toggle('italic','','italic')+toggle('under','','underline')+toggle('strike','','strikethrough'))+
range('size','Font size',1,500)+color('color','Text color')+
D('Font & spacing',select('weight','Weight',[100,200,300,400,500,600,700,800,900])+select('align','Alignment',['left','center','right','justify'])+range('space','Letters',-3,24)+range('word','Words',0,40)+range('line','Line height',1,2.5,.05)+range('pad','Padding',0,100)+(localStorage.lastFont&&fs.includes(localStorage.lastFont)?B('','Last font',"set('font',localStorage.lastFont,true)"):''))
+D('Selected words',`<p>Set the style here, then highlight words above and apply. Editing the text clears word styles.</p><select id=rf>${options(fs,o.font)}</select><div class=row><input id=rs type=range min=1 max=500 value="${o.size}"><input type=hidden id=rc value="#ffcf35"><button id=wordSwatch style="background:#ffcf35;color:black" onclick="pickerPanel('wordColor')">Color ＋</button></div>`+row(B('','Apply','rich()')+B('','Clear',"set('runs',[],true)")))
+D('Effects & outlines',range('stroke','Outline',0,18)+color('outline','Outline color')+range('outer','Second outline',0,15)+color('edge','Outer color')+range('shadow','Shadow distance',0,40)+range('direction','Direction',0,360)+range('blur','Blur',0,50)+color('shade','Shadow color'))

+D('Presets & favorites',B('layers','Apply to selected layers','clip=styleOf(O());selectTextLayers()','wide')+'<div class="row wrap">'+['Thumbnail','News','Instagram','Meme','Cinema'].map((t,i)=>B('',t,`preset(${i})`)).join('')+'</div>'+row(B('','Copy style','clip=styleOf(O());msg("Style copied")')+B('','Paste style','if(clip)change(()=>Object.assign(O(),clip))'))+B('plus','Save favorite','styleList.push(styleOf(O()));localStorage.styles=JSON.stringify(styleList);ui()','wide')+styleList.map((v,i)=>B('','Favorite '+(i+1),`change(()=>Object.assign(O(),styleList[${i}]))`,'wide')).join(''))+'</details>'
}
function ratioUI(){return `<select aria-label="Aspect ratio" onchange="ratioChange(this.value)">${options([...Object.keys(ratios),'Custom'],p.ratio)}</select>`}
function ratioChange(v){if(v=='Custom')return show('Custom ratio','<p>Enter the width and height proportions for the photo area.</p>'+row('<input type=number id=rw value=4> × <input type=number id=rh value=5>')+B('check','Apply',`let a=+$('rw').value,b=+$('rh').value;if(a>0&&b>0&&a/b>=.2&&a/b<=5){dialog.close();change(()=>{p.ratioSet=true;p.custom=a/b;p.ratio='Custom'})}else alert('Choose a ratio between 1:5 and 5:1')`,'primary wide'))
change(()=>{p.ratio=v;p.ratioSet=true})}
function ui(){cancelPicker();closeFonts();defaults12();if(F())for(let [k,v] of Object.entries(photo(F().id)))F()[k]??=v;
let o=O(),l=L(),f=F(),s='<h2>'+tab+'</h2>',n=p.photos.length
$('status').textContent=sample?'Sample project':'On device';let prev=$('side').scrollTop,scrolls=[...document.querySelectorAll('#panel .strip,#panel .chips,#panel .designs,#panel .looks')].map(e=>e.matches(".designs,.looks")?e.scrollTop:e.scrollLeft),opened=[...document.querySelectorAll('#panel details[open]')].map(e=>e.id||e.firstChild.textContent),same=$('panel').dataset.tool==tab
toolRail()
$('bar').innerHTML=B('scaling',p.ratio=='Custom'?Number(p.custom.toFixed(3))+':1':p.ratio,'ratioPanel()','','Image ratio')+'<i></i>'+B('layers','','go("Layers")','','Layers')+B('expand','','document.body.classList.toggle("full");fit()','','Expand preview')
$('foot').innerHTML=row(B('minus','','scaleBy(-.2)','flat','Zoom out')+`<span>${Math.round(zoom*100)}%</span>`+B('plus','','scaleBy(.2)','flat','Zoom in')+B('maximize','','zoom=1;ui();fit()','flat','Fit'))+'<small id=dims></small>'
$('title').textContent=p.name
let addPhotos=B('plus',sample?'Choose photos':'Add photos',"pick('add')",'primary wide')
if(tab=='Collage'){
s=collage(n,addPhotos)
}else if(tab=='Shade'){s='<div class=cine-switchbar>'+B('','Gradient overlays','cinePhotoOpen=false;ui()',cinePhotoOpen?'':'on')+B('','Cinematic library','cinePhotoOpen=true;ui()',cinePhotoOpen?'on':'')+'</div>'+(cinePhotoOpen?cinePhotoPanel():shadePanel())}else if(tab=='Tools'){s=toolGrid()}else if(tab=='Photos'||tab=='Crop'){
s=photoPanel(f,addPhotos,n)
}else if(tab=='Bars')s=editor(o,true)
else if(tab=='Layers'){
s+=B('type','Select text layers','selectTextLayers()','wide')+'<div class=layerRows>';s+=p.layers.map((v,i)=>row(B('',esc((v.text||(v.kind==='Overlay'?'Photo layer':v.kind)).slice(0,13)),`sel=${i};go(L().kind)`)+B(v.hidden?'eye-off':'eye','',`change(()=>p.layers[${i}].hidden=!p.layers[${i}].hidden)`,'','Visibility')+B(v.locked?'lock':'lock-open','',`change(()=>p.layers[${i}].locked=!p.layers[${i}].locked)`,'','Lock'))).reverse().join('')||'<p>Add text, a watermark or an overlay to manage layers here.</p>'
s+='</div>'+H('Link movement')+p.layers.map((v,i)=>`<label><input type=checkbox ${v.group?'checked':''} onchange="change(()=>p.layers[${i}].group=this.checked)"> ${esc((v.text||(v.kind==='Overlay'?'Photo layer':v.kind)).slice(0,16))}</label><br>`).join('')
}else{
let plus=tab==='Map'?'':B('plus',tab==='Overlay'?'Add Photo Layer':'Add '+tab.toLowerCase(),tab=='Overlay'?"pick('overlay')":`add('${tab}')`,'primary wide');s=''
if(l?.kind==tab){
if(l.locked)s+=B('lock','Unlock','change(()=>L().locked=false)','wide')
else {let actions=row(B('copy','','change(()=>{let v=copy(L());delete v.shadeId;v.y+=.05;sel=p.layers.push(v)-1})','','Duplicate')+B('arrow-up','','move(1)','','Forward')+B('arrow-down','','move(-1)','','Backward')+B('trash-2','','change(()=>{p.layers.splice(sel,1);sel=-1})','','Delete'));s+=(tab==='Map'?mapControls(l):tab=='Overlay'?range('w','Width',20,2000)+range('opacity','Opacity',0,100)+row(B('refresh-cw','Replace',"pick('swap')")+B('flip-horizontal','Flip','set("flip",-O().flip)'))+select('shape','Mask',shapes)+range('round','Corners',0,300):editor(l,false))+D('Position & transform',range('x','Horizontal',0,1,.001)+range('y','Vertical',0,1,.001)+range('r','Rotate',-180,180)+range('opacity','Opacity',0,100)+range('sx','Stretch X',.2,4,.05)+range('sy','Stretch Y',.2,4,.05)+range('skew','Skew',-100,100)+B('flip-horizontal','Flip','set("flip",-O().flip)'))+actions}
}else s+='<p>Choose a layer on the canvas or add a new one.</p>';s+=plus
}
$('panel').innerHTML=s;miniatures();if(tab==='Shade'&&cinePhotoOpen)cineThumbs($('panel'));$('panel').dataset.tool=tab;if(same){document.querySelectorAll('#panel details').forEach(e=>e.open=opened.includes(e.id||e.firstChild.textContent));document.querySelectorAll('#panel .strip,#panel .chips,#panel .designs,#panel .looks').forEach((e,i)=>e[e.matches(".designs,.looks")?'scrollTop':'scrollLeft']=scrolls[i]||0);$('side').scrollTop=prev}else $('side').scrollTop=0
}
function turn(d){if(!F())return;change(()=>{F().r=(F().r+d)%360})}
function move(d){if(p.layers[sel+d])change(()=>{let a=p.layers.splice(sel,1)[0];p.layers.splice(sel+=d,0,a)})}
function movePhoto(d){if(p.photos[ix+d])change(()=>{let a=p.photos.splice(ix,1)[0];p.photos.splice(ix+=d,0,a)})}
function scaleBy(d){zoom=Math.max(.4,Math.min(4,zoom+d));ui();fit()}
function resetEdits(){if(confirm('Reset formatting, crops and layers?'))change(()=>{p={...fresh(),id:p.id,name:p.name,photos:p.photos.map(v=>photo(v.id)),gap:p.photos.length>1?12:0};sel=-1;tab='Collage'})}


function fixedUI(){return row(`<label><input type=checkbox ${p.fixed?'checked':''} onchange="change(()=>p.fixed=this.checked)"> Include bar inside ratio</label>`)}
let drop=false;function pos(e){let b=C.getBoundingClientRect();return [(e.clientX-b.left)*1000/b.width,(e.clientY-b.top)*1000/b.width-Y]}
let fingers=new Map(),pinch
const span=()=>{let [a,b]=[...fingers.values()];return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
function release(e){fingers.delete(e.pointerId);if(drag?.pinchSpan&&fingers.size<2){drag=null;update()}if(pinch&&fingers.size<2){pinch=null;update()}}
let pendingRemove=null
C.onpointercancel=e=>{pendingRemove=null;release(e)}
C.onpointerup=e=>{
 if(drag?.wrap&&!drag.moved&&drag.f===L()&&L().text.trim().split(/\s+/).length>1){
  release(e);drag=null;breakPanel();return
 }
 const tap=pendingRemove
 pendingRemove=null;release(e)
 if(tap&&tap.id===e.pointerId&&L()===tap.layer&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<10)removeWords()
}
C.onpointerdown=e=>{
if(paintSession||clean)return
pendingRemove=null;clearTimeout(swapTimer);if(e.pointerType=='touch'){
 fingers.set(e.pointerId,e);C.setPointerCapture(e.pointerId)
 if(fingers.size>1){if(drag?.barBox){drag.pinchSpan=span();drag.start=drag.f.size;drag.first=drag.f.firstSize||drag.start;drag.second=drag.f.secondSize||drag.start;return}if(!pinch&&F()&&tab=='Crop'){clearTimeout(swapTimer);remember();pinch={start:span(),z:F().z};drag=null}return}
}
if(drop){let b=C.getBoundingClientRect(),pixel=ctx.getImageData((e.clientX-b.left)*C.width/b.width,(e.clientY-b.top)*C.height/b.height,1,1).data;drop=false;let v='#'+[...pixel].slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join('');rememberColor(v);set('color',v,true);return}let [x,y]=pos(e);const barHit=hitBarText(x,y);if(barHit){onBar(e,x,y,barHit);return}if(y<0||y>h){onBar(e,x,y);return}
if(lineGrab(e,x,y))return
if(tab==='Shade'&&cinePhotoOpen)return;
if(tab==='Shade'){
 const o=shadeCurrent(),box=o&&overlayBox(o)
 if(!o||o.hidden||!box)return
 if(box[4]){ctx.save();ctx.resetTransform();const hit=ctx.isPointInPath(box[4],x,y);ctx.restore();if(!hit)return}
 drag={x,y,f:o,a:o.left,b:o.up,overlay:true,width:box[2],height:box[3]}
 C.setPointerCapture(e.pointerId);return
}
let b=bounds[sel];if(b&&L()&&!L().locked&&handles){
const distance=([type,[u,v]])=>Math.hypot(x-u,y-v)
 for(let [type,[u,v]] of Object.entries(handles).sort((a,b)=>distance(a)-distance(b)))if(Math.hypot(x-u,y-v)<(type.startsWith('wrap')?Math.max(38,19000/Math.max(120,C.clientWidth||320)):type==='remove'?45:35)){
 if(type.startsWith('wrap')){
  const f=L();drag={x,y,f,wrap:type==='wrapLeft'?-1:1,start:b[2]/f.sx+2*strokeTotal(f),angle:f.r*Math.PI/180}
  C.setPointerCapture(e.pointerId);return
 }
if(type==='remove'){pendingRemove={id:e.pointerId,layer:L(),x:e.clientX,y:e.clientY};C.setPointerCapture(e.pointerId);return}
drag={x,y,f:L(),resize:type=='resize',rotate:type=='rotate',r:L().r,start:L().w||L().size,cx:b[0],cy:b[1]};C.setPointerCapture(e.pointerId);return}}
const textOnly=writing()
let i=bounds.findLastIndex((b,i)=>b&&(!textOnly||!['Overlay','Map'].includes(p.layers[i].kind))&&!p.layers[i].locked&&Math.abs(x-b[0])<b[2]/2+10&&Math.abs(y-b[1])<b[3]/2+10)
if((textOnly||tab==='Map')&&i<0)return
if(!textOnly&&tab!=='Map'&&tab!=='Collage'&&tab!=='Crop')ensureSheet()
if(i>=0){
 sel=i;tab=L().kind
 const now=Date.now()
 if(tab==='Text'&&lastTextTap?.obj===L()&&now-lastTextTap.time<380&&!L().locked){lastTextTap=null;ui();$('side').scrollTop=0;$('words').focus();$('words').select();return}
 lastTextTap={obj:L(),time:now}
}else{
 sel=-1
 // Frame paths and pointer coordinates both use the 1000-unit design space.
 ctx.save();ctx.resetTransform()
 const hit=boxes.findLastIndex(([a,b,w,d,path])=>ctx.isPointInPath(path,x,y))
 ctx.restore()
 if(hit<0){render();return}
 ix=hit;if(!F())return
 if(tab==='Collage'&&p.creative==='Free'){
  const [a,b,w,d]=boxes[ix]
  drag={x,y,f:F(),frame:true,a:(a+w/2)/1000,b:(b+d/2)/h}
  C.setPointerCapture(e.pointerId);ui();return
 }
 tab='Crop';photoMode='Crop';swapTimer=setTimeout(swapMenu,540)
}
let f=L()||F();if(f?.fixedPos){ui();render();return}drag={x,y,f,a:f.x??f.dx,b:f.y??f.dy,group:p.layers.filter(v=>v.group&&!v.locked&&!v.fixedPos&&v!=f&&(!writing()||v.kind!=='Overlay')).map(v=>[v,v.x,v.y])};C.setPointerCapture(e.pointerId);ui();render()}
C.onpointermove=e=>{
if(fingers.has(e.pointerId))fingers.set(e.pointerId,e)
if(pinch&&F()){F().z=Math.min(6,Math.max(1,Math.round(100*pinch.z*span()/pinch.start)/100));queueDragPreview();return}
if(!drag)return
let [x,y]=pos(e),{a,b,f,group}=drag,dx=x-drag.x,dy=y-drag.y
if(!drag.moved){if(!drag.pinchSpan&&Math.hypot(dx,dy)<(drag.wrap?3500/Math.max(120,C.clientWidth||320):3))return;lastTextTap=null;clearTimeout(swapTimer);remember();drag.moved=true}
if(drag.wrap){
 const delta=(dx*Math.cos(drag.angle)+dy*Math.sin(drag.angle))*drag.wrap*2/f.sx
 const next=clampAt(Math.round(drag.start+delta),100,1000)
 if(f.wrapBox&&f.textWidth===next&&!f.fitWidth)return
 f.fitWidth=false;f.wrapBox=true;f.textWidth=next
 queueDragPreview();return
}
if(drag.barBox){
 const t=drag.barBox
 if(drag.pinchSpan||drag.sizing)sizeCaption(f,drag.pinchSpan?span()/drag.pinchSpan:Math.max(.1,1+dx/260+dy/180))
 else{
  let x1=t.x+dx,y1=t.y+dy;if(!t.free){x1=clampAt(x1,-t.dx,t.dx);y1=clampAt(y1,-t.dy,t.dy)}else{x1=clampAt(x1,-500,500);y1=clampAt(y1,-Y-h*2,Y+h*2)}
  f.barX=Math.round((Math.abs(x1)<8?0:x1)-t.ax*t.dx)
  f.barY=Math.round((Math.abs(y1)<3?0:y1)-t.ay*t.dy)
 }
 queueDragPreview();return
}
if(drag.dot){
 const m=drag.dot.m,det=m.a*m.d-m.b*m.c
 if(!det)return
 let key=drag.dot.word?'wordPoints':'offsets';f[key]??=[];f[key][drag.dot.i]=[a+(m.d*dx-m.c*dy)*C.width/1000/det,b+(m.a*dy-m.b*dx)*C.width/1000/det]
 queueDragPreview();return
}
if(drag.overlay){
 const limit=n=>Math.max(0,Math.min(100,Math.round(n)))
 f.left=limit(a+dx*100/drag.width);f.up=limit(b+dy*100/drag.height);queueDragPreview();return
}
if(drag.frame){f.frameX=Math.max(0,Math.min(1,a+dx/1000));f.frameY=Math.max(0,Math.min(1,b+dy/h));queueDragPreview();return}
if(drag.rotate){f.r=Math.round(drag.r+180/Math.PI*(Math.atan2(y-drag.cy,x-drag.cx)-Math.atan2(drag.y-drag.cy,drag.x-drag.cx)));f.r=((f.r%360+540)%360)-180;queueDragPreview();return}
if(drag.resize){let ov=f.kind=='Overlay'||f.kind==='Map';f[ov?'w':'size']=Math.max(ov?12:1,Math.min(ov?2000:500,Math.round(drag.start*(Math.hypot(x-drag.cx,y-drag.cy)/Math.max(10,Math.hypot(drag.x-drag.cx,drag.y-drag.cy))))));queueDragPreview();return}let clamp=v=>Math.max(-1,Math.min(1,v)),snap=v=>pref('snap')&&Math.abs(v-.5)<.015?.5:Math.max(0,clamp(v))
if(L()){f.x=snap(a+dx/1000);f.y=snap(b+dy/h);if(pref('snap'))for(let k of ['x','y']){let a=p.layers.filter(v=>v!==f&&!v.hidden&&!v.group).map(v=>v[k]);for(let x of a){if(Math.abs(f[k]-x)<.009)f[k]=x;for(let y of a)if(x!==y&&Math.abs(f[k]-(x+y)/2)<.007)f[k]=(x+y)/2}}
if(f.group)for(let [v,j,k] of group){v.x=j+f.x-a;v.y=k+f.y-b}}
else{
 const im=pics[f.id],box=boxes[ix]
 if(!im||!box)return
 const r=f.r*Math.PI/180,cos=Math.cos(r),sin=Math.sin(r)
 const w=box[2]*Math.abs(cos)+box[3]*Math.abs(sin),d=box[3]*Math.abs(cos)+box[2]*Math.abs(sin)
 const scale=Math.max(w/im.width,d/im.height)*f.z
 const extraX=im.width*scale-w,extraY=im.height*scale-d
 if(extraX<=.01&&extraY<=.01&&!drag.hinted){
  drag.hinted=true;msg('Pinch to zoom, then drag to reposition')
 }
 if(extraX>.01)f.dx=clamp(a+f.flip*(dx*cos+dy*sin)*2/extraX)
 if(extraY>.01)f.dy=clamp(b+f.fy*(dy*cos-dx*sin)*2/extraY)
}
queueDragPreview()}
C.oncontextmenu=e=>e.preventDefault()
C.onlostpointercapture=e=>{pendingRemove=null;clearTimeout(swapTimer);release(e);let m=drag?.moved;drag=null;if(m)update();else render()}
function show(t,s){cancelPicker();dialog.scrollTop=0;dialog.innerHTML=B('x','','dialog.close()','flat close','Close')+'<h2>'+t+'</h2>'+s;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;syncWebNav()}
function back(){if(document.body.classList.contains('full')){document.body.classList.remove('full');return true}if(!landing){home();return true}return false}
function choose(accept,multiple,cb){let a=document.createElement('input');a.type='file';a.accept=accept;a.multiple=multiple;a.hidden=true;document.body.append(a);a.oncancel=()=>a.remove();a.onchange=()=>{let files=[...a.files];a.remove();if(files.length)cb(files).catch(e=>{console.error(e);msg('Cannot open this file')})};a.click()}
function data(file){return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
function pick(mode){choose('image/*',!['replace','swap'].includes(mode),async arr=>{
let first=sample&&mode=='add',limit=mode=='add'?10-(first?0:p.photos.length):mode=='replace'?1:10
if(arr.length>limit)return msg('Choose up to '+limit+' more photos')
let ids=[]
for(let file of arr){let id=uid(),url=await data(file);if(!url.startsWith('data:image/'))throw Error();await load(id,url);files[id]=url;ids.push(id)}
change(()=>{if(first){p.photos=[];p.name='My photo';p.id=uid();sample=false}
if(mode=='swap'){L().id=ids[0]}else if(mode=='replace'){p.photos[ix]=photo(ids[0]);sample=false}
else if(mode=='overlay'){for(let id of ids)sel=p.layers.push({...txt('Overlay'),id,w:400,shape:'Rectangle'})-1;tab='Overlay'}
else{if(!p.photos.length){if(!p.ratioSet)p.ratio=ids.length==1?'Original':'1:1';p.gap=ids.length==1?0:12}else if(!p.gap)p.gap=12;p.photos.push(...ids.map(photo));ix=0;sel=-1;tab=p.photos.length>1?'Collage':'Crop'}})
if(first){undo=[];ui()};navigator.storage?.persist?.().catch(()=>{})})}

function transaction(method,...args){return new Promise((ok,no)=>{let tx=db.transaction('projects','readwrite'),r=tx.objectStore('projects')[method](...args);tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error)})}
function pack(){let photos={};if(p.bgPhoto&&files[p.bgPhoto])photos[p.bgPhoto]=files[p.bgPhoto];for(let f of [...p.photos,...p.layers])if(files[f.id])photos[f.id]=files[f.id]
const usedFonts=projectFonts();return {p,photos,custom:usedFonts,fontModes:fontModes(Object.keys(usedFonts)),sample,date:Date.now()}}
async function save(manual=false){clearTimeout(timer);if(!manual&&!dirty)return
try{if(!db)throw Error();let a=pack(),id=p.id;dirty=false;await transaction('put',a,id);if(p.id!==id||landing)return;localStorage.lastProject=id;$('status').textContent='Saved on device';if(manual)msg('Draft saved on this device')}
catch(e){dirty=true;$('status').textContent='Save failed';msg('Storage unavailable. Export a project backup.')}}
async function openProject(a){await (fontReady??=initFonts());if(!p||p.id!==a.p.id)projectTextStyle=null;if(a.p.mapFrame&&silhouettes.includes(a.p.mapFrame))await loadGeo('collagemaps');await ensureProjectMaps(a.p.layers);mini={};photoCache=null;releaseMasks();let f=a.photos||{},fontsIn=a.custom||{}
for(let [k,url] of Object.entries(f)){if(!/^data:image\//.test(url)||!/^[\da-f-]+$/.test(k))throw Error();await load(k,url)}
let missingFonts=[];for(let [k,url] of Object.entries(fontsIn)){if(!validFamily(k)||!/^data:[\w.+/-]*;base64,[\w+/=]+$/.test(url))continue;try{await loadFamily(k,url)}catch{missingFonts.push(k)}}applyFontModes(a.fontModes,Object.keys(fontsIn))
for(let k of Object.keys(pics))if(!['0','1','3'].includes(k)&&!Object.hasOwn(f,k))delete pics[k];files=f;custom={...savedFonts,...fontsIn};p=a.p;p.cinemaLayers=cineClean(p.cinemaLayers);cinePhotoOpen=false;cinePhotoIndex=0;detachOldShades(p);sample=!!a.sample;photoMode='Crop';await Promise.all([typeface(fonts[0]),...[p.top,p.bottom,...p.layers].flatMap(o=>[typeface(o.font),...(o.runs||[]).map(r=>typeface(r.style.font))])]);sel=-1;ix=0;undo=[];redo=[];zoom=1;dialog.close();enter();go(p.photos.length>1?'Collage':'Photos');render();localStorage.lastProject=p.id;if(missingFonts.length)msg(missingFonts.length+' project font(s) unavailable; re-import before exporting.')}
async function projectList(){let all=[];if(db)await new Promise((ok,no)=>{let r=db.transaction('projects').objectStore('projects').openCursor();r.onerror=no;r.onsuccess=()=>{let c=r.result;if(!c)return ok();let {p,preview,date}=c.value;all.push({p,preview,date});c.continue()}})
return all.sort((a,b)=>b.date-a.date)}

async function readDraft(id,dup){if(opening)return;opening=true;try{let a=await transaction('get',id);if(dup){a.p.id=uid();a.p.name+=' copy'}await openProject(a);if(dup)save(true)}catch(e){dialog.close();msg('Cannot open draft. Check available device storage.')}finally{opening=false}}

function rename(){show('Project name',`<input class=wide id=rn value="${esc(p.name)}">`+B('check','Save',`p.name=$('rn').value||'Untitled';dialog.close();ui();save(true)`,'primary wide'))}
async function backup(){await send(new Blob([JSON.stringify(pack())]),'kps')}
function restore(){choose('*/*',false,async ([f])=>{let a=JSON.parse(await f.text());if(a&&Number.isInteger(a.kind)&&Array.isArray(a.items)&&!a.p)return ST.importData(a);if(!a.p||!Array.isArray(a.p.photos)||a.p.photos.length>10||!Array.isArray(a.p.layers))throw Error()
if(a.p.bgPhoto&&(!Object.hasOwn(a.photos||{},a.p.bgPhoto)||!['bgZoom','bgPanX','bgPanY','bgFade','bgSoft','bgMargin'].every(k=>Number.isFinite(a.p[k]))))throw Error()
if(a.p.shades!==undefined&&(!Array.isArray(a.p.shades)||a.p.shades.some(v=>!v||!shadeKinds.includes(v.type)||!hexOK(v.color)||!hexOK(v.end)||(v.middle!=null&&!hexOK(v.middle))||['rotation','start','finish','power'].some(k=>v[k]!=null&&(!Number.isFinite(v[k])||Math.abs(v[k])>360))||['strength','softness','left','up','sw','sh','blurAmount','angle'].some(k=>!Number.isFinite(v[k])||v[k]<0||v[k]>360))))throw Error()
if(a.p.creative==='Art'&&(!Number.isInteger(a.p.family)||!collections[a.p.family]||!Number.isInteger(a.p.variant)||a.p.variant<0||a.p.variant>11))throw Error()
for(let o of [a.p,a.p.top,a.p.bottom,...a.p.layers,...a.p.photos]){
if(!o||Object.keys(o).some(k=>['__proto__','prototype','constructor'].includes(k)))throw Error()
for(let [k,v] of Object.entries(o)){if(['name','text'].includes(k)){if(typeof v!='string')throw Error();continue}
if(['offsets','wordPoints'].includes(k)&&Array.isArray(v)&&v.every(z=>z===null||Array.isArray(z)&&z.length===2&&z.every(Number.isFinite)))continue
if(['top','bottom','layers','photos','runs','shades','cinemaLayers'].includes(k))continue
if(typeof v=='string'&&!/^[A-Za-z0-9 #.:-]+$/.test(v)||typeof v=='object')throw Error()}
if(o.barGap!==undefined&&(!Number.isFinite(o.barGap)||o.barGap<1))throw Error();if(o.height!==undefined&&(!(typeof o.height=='number')||o.height<1||o.height>500))throw Error();if(o.kind&&['Grid','Diagonal'].includes(o.mode)&&!(typeof o.gap=='number'&&o.gap>=100))throw Error()}
for(let f of [...a.p.photos,...a.p.layers.filter(o=>o.kind=='Overlay')])if(!['0','1','3'].includes(f.id)&&!Object.hasOwn(a.photos,f.id))throw Error()
if(!Number.isFinite(a.p.edgeStep??38)||(a.p.edgeStep??38)<1)throw Error();if(a.p.ratio=='Custom'&&!(a.p.custom>=.2&&a.p.custom<=5))throw Error()
if(a.p.bgPhoto&&!Object.hasOwn(a.photos||{},a.p.bgPhoto))throw Error();a.p.id=uid();await openProject(a);save(true)})}
async function send(blob,ext,title=p.name){let name=title.replace(/[^\p{L}\p{M}\d _-]/gu,'').slice(0,70)+'-'+Date.now()+'.'+ext
if(window.Phone){if(!Phone.begin(name))return msg('Cannot start download');let ok=false;try{for(let i=0;i<blob.size;i+=196608){let v=await data(blob.slice(i,i+196608));if(!Phone.write(v.split(',')[1]))throw Error()}ok=true}finally{Phone.finish(ok)}}
else{let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
dialog.close()}

function dimensions(){render($('proof'),440);$('qualityBox').hidden=$('fmt').value=='PNG';let m=+$('res').value,r=lastSize.total/1000,w=m?m/Math.max(1,r):lastSize.original;$('size').textContent=Math.round(w)+' × '+Math.round(w*r)+' px'+(m>4000?' · 8K needs more free memory.':'')}
async function downloadImage(btn){btn.disabled=true;btn.textContent='Rendering…';let c=document.createElement('canvas')
try{await cineReady(p.cinemaLayers);await ensureExportFonts([p.top,p.bottom,...p.layers].flatMap(o=>[o.font,...(o.runs||[]).map(r=>r.style.font)]));let ext=$('fmt').value.toLowerCase(),mime='image/'+(ext=='jpg'?'jpeg':ext);render(c,+$('res').value);let blob=await new Promise(ok=>c.toBlob(ok,mime,+$('quality').value/100));if(!blob||blob.type!=mime)throw Error();await send(blob,ext)}
catch(e){alert(e?.message?.startsWith('Imported font')?e.message+'. Re-import the font before exporting.':e?.message?.startsWith('Overlay PNG')?e.message:'Export failed. Try a lower resolution or PNG.')}finally{c.width=0;btn.disabled=false;btn.textContent='Save image'}}
let studioDbReady;
function start(){
fonts.push(...extraFonts);theme(mode);dialog.onclose=()=>{dialog.classList.remove('large');scheduleWebNavSync()}
p=fresh()
for(let k of fonts)document.fonts.add(new FontFace(k,'url("'+k.replaceAll(' ','')+'.ttf")',{weight:'100 900'}))
fontReady=null;try{styleList=JSON.parse(localStorage.styles||'[]');recent=JSON.parse(localStorage.colors||'[]')}catch(e){console.warn('Local preferences could not be loaded',e)}
studioDbReady=new Promise((ok,no)=>{let r=indexedDB.open('photoStudio',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects');r.onsuccess=()=>ok(r.result);r.onerror=no}).then(d=>{db=d}).catch(e=>{console.error(e);msg('Draft storage unavailable. Use project backups.')});
home()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
document.addEventListener('DOMContentLoaded',start,{once:true})