
const extraFonts=['Hubballi','Akaya Kanadaka','Bebas Neue','League Spartan','Archivo Black','Bangers','DM Sans','Inter','Playfair Display','Pacifico','Dancing Script','Righteous','Cinzel','Outfit']
let savedFonts={},fontDb,loadedFaces=new Map()
const validFamily=k=>/^(Custom \d+|Imported [a-zA-Z0-9 -]{1,75})$/.test(k)
async function loadFamily(k,url){
 if(loadedFaces.get(k)?.url===url)return
 let f=new FontFace(k,'url("'+url+'")',{weight:'100 900'});await f.load()
 if(loadedFaces.has(k))document.fonts.delete(loadedFaces.get(k).f)
 document.fonts.add(f);loadedFaces.set(k,{url,f})
}
async function initFonts(){
 try{fontDb=await new Promise((ok,no)=>{let r=indexedDB.open('KPSFonts',1);r.onupgradeneeded=()=>r.result.createObjectStore('fonts');r.onsuccess=()=>ok(r.result);r.onerror=no})
 let r=fontDb.transaction('fonts').objectStore('fonts').getAll()
 let entries=await new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=no})
 for(let {k,url} of entries)if(validFamily(k)){await loadFamily(k,url);savedFonts[k]=url}
 }catch{msg('Device fonts unavailable. Project fonts still work.')}
}
function unzipFonts(bytes){
 let total=0,n=0
 let found=fflate.unzipSync(bytes,{filter:e=>{
 if(!/\.(ttf|otf|woff2?)$/i.test(e.name)||/(^|\/)(__MACOSX|[.])/.test(e.name))return false
 if(++n>120||e.originalSize>12*1024**2||(total+=e.originalSize)>40*1024**2)throw Error('Choose up to 120 fonts and 40 MB uncompressed.')
 return true}})
 return Object.entries(found)
}
async function installPack(list){
 const target=O()
 let n=0,skipped=0,first='',local=true,total=0
 for(let f of list){
 try{
 if(f.size>40*1024**2)throw Error('File above 40 MB')
 let bytes=new Uint8Array(await f.arrayBuffer())
 let arr=/\.zip$/i.test(f.name)?unzipFonts(bytes):[[f.name,bytes]]
 if(!arr.length)skipped++
 for(let [name,b] of arr){
 if(!/\.(ttf|otf|woff2?)$/i.test(name)||b.length>12*1024**2||n>=120||total+b.length>40*1024**2){skipped++;continue}
 let url=await data(new Blob([b],{type:'application/octet-stream'}))
 let duplicate=Object.keys(custom).find(k=>custom[k]===url)
 if(duplicate){first||=duplicate;skipped++;continue}
 let base='Imported '+(name.split('/').pop().replace(/\.[^.]+$/,"").replace(/[^A-Za-z0-9 -]/g,' ').trim().slice(0,58)||'Font'),k=base,j=2
 while(custom[k])k=base+' '+j++
 try{await loadFamily(k,url)}catch{skipped++;continue}
 savedFonts[k]=custom[k]=url;total+=b.length;n++;first||=k
 try{await new Promise((ok,no)=>{let tx=fontDb.transaction('fonts','readwrite');tx.objectStore('fonts').put({k,url},k);tx.oncomplete=ok;tx.onabort=no})}catch{local=false}
 }
 }catch{skipped++}
 }
 if(first&&O()===target&&target?.font){set('font',first,!fontView);if(fontView){$('fontSheet').querySelector('input').value='';drawFonts();$('side').scrollTop=0}}
 msg(n+' fonts added'+(skipped?' · '+skipped+' skipped':'')+(local?'':' · Project only'))
}
function importFont(){choose('.ttf,.otf,.woff,.woff2,.zip',true,installPack)}
function projectFonts(){
 let used=new Set()
 for(let o of [p.top,p.bottom,...p.layers]){used.add(o.font);for(let r of o.runs||[])used.add(r.style.font)}
 return Object.fromEntries(Object.entries(custom).filter(([k])=>used.has(k)))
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
 captionDraw(c,o,H,margin);c.restore()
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

