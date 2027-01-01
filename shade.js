const shadeKinds=['Bottom','Top','Left','Right','Diagonal','Both','Centre','Radial','Vignette','Cinematic','Gradient','Solid','Blur','Brush']
const shadeNames=['Bottom','Top','Left','Right','Diagonal','Top & bottom','Mirrored','Radial','Vignette','Cinema','Multicolour','Solid','Blur','Brush']
const shadeSwatches=['linear-gradient(transparent,#000)','linear-gradient(#000,transparent)','linear-gradient(90deg,#000,transparent)','linear-gradient(90deg,transparent,#000)','linear-gradient(135deg,transparent,#000)','linear-gradient(#000,transparent,#000)','linear-gradient(transparent,#000,transparent)','radial-gradient(#000,transparent)','radial-gradient(transparent,#000)','linear-gradient(transparent 25%,#0007 55%,black 90%)','linear-gradient(120deg,#15433b,#7090ab,#e2b088)','linear-gradient(#274d52,#274d52)','linear-gradient(transparent,#263739aa)','linear-gradient(170deg,transparent 22%,#151d22 33% 64%,transparent 82%)']
let shadeIndex=0
function shadeCurrent(){return p.shades?.[shadeIndex]}
function detachOldShades(project){
 shadeIndex=0
 for(const o of project.shades||[]){
  if(o.follow){
   const l=project.layers.find(v=>v.shadeId===o.follow)
   if(l){o.left=l.x*100;o.up=l.y*100;o.rotation=l.r;o.hidden||=l.hidden||false}
   else o.hidden=true
  }
  delete o.follow
  o.rotation??=0;o.power??=100;o.middle??='#7794ac';o.count??=2;o.reverse??=false
  const legacyFade=o.start==null||o.finish==null;const edge=['Top','Left','Radial'].includes(o.type)
  o.start??=edge?0:100-o.softness;o.finish??=edge?o.softness:100
  if(legacyFade&&o.softness<100&&['Both','Centre','Brush'].includes(o.type)){o.start=0;o.finish=o.softness}
  o.softness=legacyFade?100:(o.softness??100);o.studioFade=true
 }
 for(const l of project.layers)delete l.shadeId
}
function styleShade(type,more=false){
 change(()=>{
  p.shades??=[]
  if(more||!shadeCurrent())shadeIndex=p.shades.push({color:'#000000',end:'#25675f',middle:'#7794ac',count:2,strength:76,photoId:'',angle:90})-1
  let s=shadeCurrent()
  Object.assign(s,{type,left:50,up:50,sw:100,sh:100,blurAmount:type==='Blur'?14:0,hidden:false,rotation:0,start:0,finish:100,power:100,reverse:false,softness:100,studioFade:true})
  if(['Bottom','Top','Blur','Cinematic'].includes(type)){s.sh=50;s.up=type==='Top'?25:75}
  if(type==='Left'||type==='Right'){s.sw=50;s.left=type==='Left'?25:75}
  if(['Centre','Brush'].includes(type))s.sh=36
  if(type==='Cinematic'){s.sh=66;s.up=67;s.finish=89;s.power=76}
  if(type==='Solid')s.strength=40
 })
}
function overlayTabs(){
 return '<div class=chipline>'+(p.shades||[]).map((v,i)=>B('',(i+1)+' · '+shadeNames[shadeKinds.indexOf(v.type)],'shadeIndex='+i+';ui()',i===shadeIndex?'on':'')).join('')+B('plus','Layer',"styleShade('Bottom',true)")+'</div>'
}
function overlayRange(key,label,min,max){
 const val=shadeCurrent()[key]
 return H('<output>'+val+'</output>'+label)+'<input aria-label="'+label+'" type=range min="'+min+'" max="'+max+'" value="'+val+'" oninput="adjustFade(this,\''+key+'\')">'
}
function adjustFade(el,key){
 const o=shadeCurrent(),v=+el.value
 const value=key==='start'?Math.min(v,o.finish-1):Math.max(v,o.start+1)
 el.value=value;el.previousElementSibling.firstChild.value=value;set(key,value)
}
function shadePanel(){
 if(!shadeCurrent())shadeIndex=0
 const o=shadeCurrent()
 const grid='<div class=shadeTypes>'+shadeKinds.map((t,i)=>B('','<span style="background:'+shadeSwatches[i]+',#94ada9"></span>'+shadeNames[i],"styleShade('"+t+"')",o?.type===t?'on':'')).join('')+'</div>'
 if(!o)return '<b>Gradient &amp; colour overlay</b>'+row(B('plus','Black bottom fade',"styleShade('Bottom')",'primary')+B('palette','Solid colour',"styleShade('Solid')"))+grid
 let head=overlayTabs()+row(B('copy','Duplicate','change(()=>{shadeIndex=p.shades.push(copy(O()))-1})')+B(o.hidden?'eye-off':'eye',o.hidden?'Show':'Hide','set("hidden",!O().hidden,true)')+B('trash-2','Remove','change(()=>{p.shades.splice(shadeIndex,1);shadeIndex=Math.max(0,shadeIndex-1)})'))
 let scope='<select aria-label="Apply overlay to" onchange="set(\'photoId\',this.value,true)"><option value="">All photos</option>'+p.photos.map((f,i)=>'<option value="'+esc(f.id)+'" '+(f.id===o.photoId?'selected':'')+'>Photo '+(i+1)+'</option>').join('')+'</select>'
 let paint=colorRow('color','Colour')+colors('color')
 if(o.type==='Gradient')paint+=row([2,3].map(n=>B('',n+' colours',"set('count',"+n+",true)",o.count===n?'on':'')).join(''))+(o.count===3?colorRow('middle','Middle colour'):'')+colorRow('end','End colour')+range('angle','Gradient angle',0,360)
 const controls=o.type==='Solid'?'':row(B('refresh-cw','Reverse gradient','set("reverse",!O().reverse,true)',o.reverse?'on':'')+B('blend','Multicolour',"styleShade('Gradient')",o.type==='Gradient'?'on':''))+range('power','Intensity',20,200)+range('softness','Edge softness',0,100)+overlayRange('start','Fade start (%)',0,99)+overlayRange('finish','Fade end (%)',1,100)
 return head+scope+'<p>Drag on the photo to move this overlay.</p>'+range('strength','Opacity (%)',0,100)+paint+controls+H('Overlay style')+grid+range('sw','Width (%)',5,200)+range('sh','Height (%)',5,200)+range('rotation','Rotation',-180,180)+range('left','Horizontal position',0,100)+range('up','Vertical position',0,100)+range('blurAmount','Blur',0,35)
}
function overlayBox(o){
 return o.photoId?boxes[p.photos.findIndex(f=>f.id===o.photoId)]:[0,0,1000,h]
}
function overlayGradient(c,o){
 const k=o.type
 if(k==='Solid')return o.color
 const a=o.angle*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),d=Math.abs(dx)+Math.abs(dy)
 const g=k==='Gradient'?c.createLinearGradient(-dx*d,-dy*d,dx*d,dy*d):k==='Diagonal'?c.createLinearGradient(-1,-1,1,1):k==='Radial'||k==='Vignette'?c.createRadialGradient(0,0,0,0,0,1):k==='Left'||k==='Right'?c.createLinearGradient(-1,0,1,0):c.createLinearGradient(0,-1,0,1)
 const mirrored=['Both','Centre','Brush'].includes(k)
 const start=o.start/100,span=Math.max(.01,(o.finish-o.start)/100)
 for(let j=0;j<=64;j++){
  const u=j/64,t=mirrored?1-Math.abs(2*u-1):u
  let f=Math.pow(Math.max(0,Math.min(1,(t-start)/span)),100/o.power)
  if(o.studioFade){const softness=Math.max(.01,(o.softness??100)/100);f=Math.min(1,Math.max(0,(f-.5)/softness+.5));f=f*f*(3-2*f)}
  if(['Left','Top','Both','Radial'].includes(k))f=1-f
  if(o.reverse)f=1-f
  if(k==='Gradient'){
   const stops=o.count===3?[o.color,o.middle,o.end]:[o.color,o.end],pos=f*(stops.length-1),i=Math.min(Math.floor(pos),stops.length-2)
   const rgb=[1,3,5].map(b=>{
    const channel=s=>parseInt(s.slice(b,b+2),16)
    return Math.round(channel(stops[i])*(1-pos+i)+channel(stops[i+1])*(pos-i))
   })
   const alphas=o.count===3?[o.startAlpha,o.midAlpha,o.endAlpha]:[o.startAlpha,o.endAlpha]
   const alpha=((alphas[i]??100)*(1-pos+i)+(alphas[i+1]??100)*(pos-i))/100
   g.addColorStop(u,'rgba('+rgb.join(',')+','+alpha+')')
  }else g.addColorStop(u,o.color+Math.round(255*f).toString(16).padStart(2,'0'))
 }
 return g
}
// Soften only boundaries that end within their parent photo. Edges coinciding
// with the actual photo boundary remain clipped naturally to the photo shape.
const softenedOverlayTiles=new Map();
function overlayFeatherEdges(cx,cy,w,h,rotation){
 const r=Math.abs(Number(rotation)||0)>.01;
 return [r||cx-w/2>.01,r||cx+w/2<99.99,r||cy-h/2>.01,r||cy+h/2<99.99]
}
function overlayFeatherMask(q,edges,softness){
 const f=.07+.23*Math.max(0,Math.min(100,Number(softness??100)))/100;
 q.save();q.globalCompositeOperation='destination-in';
 for(const [a,b,v] of [[edges[0],edges[1],false],[edges[2],edges[3],true]])if(a||b){
  const g=q.createLinearGradient(v?0:-1,v?-1:0,v?0:1,v?1:0);
  g.addColorStop(0,a?'#0000':'#000');if(a)g.addColorStop(f,'#000');if(b)g.addColorStop(1-f,'#000');g.addColorStop(1,b?'#0000':'#000');
  q.fillStyle=g;q.fillRect(-1,-1,2,2)
 }
 q.restore()
}
function smoothOverlayFill(c,o,edges,factory,mode){
 if(!edges.some(Boolean)){c.fillStyle=factory(c,o);c.fillRect(-1,-1,2,2);return}
 let res=c.canvas.width>1800?768:288,key=JSON.stringify([mode,res,edges,o]),tile=softenedOverlayTiles.get(key);
 if(!tile){tile=document.createElement('canvas');tile.width=tile.height=res;let q=tile.getContext('2d');q.setTransform(res/2,0,0,res/2,res/2,res/2);q.fillStyle=factory(q,o);q.fillRect(-1,-1,2,2);overlayFeatherMask(q,edges,o.softness);softenedOverlayTiles.set(key,tile);if(softenedOverlayTiles.size>18){let k=softenedOverlayTiles.keys().next().value,old=softenedOverlayTiles.get(k);softenedOverlayTiles.delete(k);old.width=0}}
 c.drawImage(tile,-1,-1,2,2)
}
function shadePaint(c){
 for(const o of p.shades||[]){
  if(o.hidden||o.strength<=0)continue
  const box=overlayBox(o)
  if(!box)continue
  let [x,y,w,d,path]=box
  c.save();if(path)c.clip(path)
  c.translate(x+w*o.left/100,y+d*o.up/100)
  c.rotate(o.rotation*Math.PI/180)
  w*=o.sw/100;d*=o.sh/100
  c.scale(w/2,d/2)
  const k=o.type,edges=overlayFeatherEdges(o.left,o.up,o.sw,o.sh,o.rotation)
  if(k==='Brush'){
   c.beginPath()
   for(let side of [-1,1])for(let i=0;i<=90;i++)c.lineTo(side*(1-i/45),side*(.69+.14*Math.sin(i*3.24)+.1*Math.cos(i*1.7))-.001*i)
   c.closePath();c.clip()
  }
  if(o.blurAmount){
   const t=document.createElement('canvas'),base=c.canvas,z=Math.min(1,1400/Math.max(base.width,base.height))
   t.width=Math.ceil(base.width*z);t.height=Math.ceil(base.height*z)
   const q=t.getContext('2d')
   q.filter='blur('+o.blurAmount*base.width*z/1000+'px)';q.drawImage(base,0,0,t.width,t.height);q.filter='none'
   const m=c.getTransform()
   q.setTransform(m.a*z,m.b*z,m.c*z,m.d*z,m.e*z,m.f*z)
   q.globalCompositeOperation='destination-in';q.fillStyle=overlayGradient(q,o);q.fillRect(-1,-1,2,2);overlayFeatherMask(q,edges,o.softness)
   c.save();c.resetTransform();c.globalAlpha*=o.strength/100;c.drawImage(t,0,0,base.width,base.height);c.restore();t.width=0
  }
  c.globalAlpha=o.strength/100;smoothOverlayFill(c,o,edges,overlayGradient,'photo');c.restore()
 }
}
