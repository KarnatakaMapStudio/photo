const collections=['Wave','S curve','Zigzag','Torn','Puzzle','Slant','Ribbon','Scallop','Steps','Petals','Arches','Heart','Oval','Diamond','Hexagon','Triangle']
let family=0
// Each seam is shared by adjacent frames, in normalized poster coordinates.
function panels(n,group,v){
 const pi=Math.PI,tau=2*pi,s=Math.sin,c=Math.cos,turn=v%2,bend=(v>>1)%2?-1:1,level=Math.floor(v/4)
 function seam(j,t){
  if(!j||j===n)return j/n
  const amp=[.19,.32,.46][level],freq=1+level,u=2*t-1
  let y=[s(tau*freq*t),s(pi*u)*(.6+.4*Math.abs(u)),2*Math.abs(2*(t*freq%1)-1)-1,
    .72*s(37*t+j)*c(83*t)+.28*s(101*t),Math.exp(-Math.pow((t-.5)*10,2))*(j%2?1:-1),
    u,1-2*u*u,2*Math.abs(s(pi*freq*t))-1,2*Math.floor(t*(3+level))/(3+level)-1][group]
  return (j+bend*amp*y)/n
 }
 return Array.from({length:n},(_,i)=>{
  let pts=[]
  if(group<9){
   let count=group===5?1:group===3?96:48
   for(let j=0;j<=count;j++){let t=j/count;pts.push([t,seam(i,t)])}
   for(let j=count;j>=0;j--){let t=j/count;pts.push([t,seam(i+1,t)])}
   if(turn)pts=pts.map(([x,y])=>[y,x])
  }else if(group===9){
   const a=tau*(i+v/12)/n+v*.23
   pts.push([.5,.5])
   for(let m=0;m<=40;m++){
    const t=m/40,r=.5*Math.pow(Math.max(0,s(pi*t)),.18+level*.16),b=a+tau*t/n
    pts.push([.5+r*c(b),.5+r*s(b)])
   }
  }else{
   const cols=Math.min(n,Math.ceil(Math.sqrt(n))),rows=Math.ceil(n/cols),row=Math.floor(i/cols),len=Math.min(cols,n-row*cols)
   let w=1/len,d=1/rows,x=(i%cols+.5)*w,y=(row+.5)*d
   if(turn)[x,y,w,d]=[y,x,d,w]
   if(level===1){if(turn)x+=(i%2?1:-1)*w*.085;else y+=(i%2?1:-1)*d*.085}
   let angle=bend*[.12,.21,.37][level]*(i%2?1:-1),scale=[.88,.74,.73][level]
   function point(a,b){pts.push([x+w*scale*(a*c(angle)-b*s(angle)),y+d*scale*(a*s(angle)+b*c(angle))])}
   if(group===10){point(-.5,.5);for(let j=0;j<=32;j++)point(-.5*c(pi*j/32),-.5*s(pi*j/32));point(.5,.5)}
   else{
    const sides=[80,64,4,6,3][group-11]
    for(let j=0;j<sides;j++){
     const a=tau*j/sides
     if(group===11)point(.5*s(a)**3,(-13*c(a)+5*c(2*a)+2*c(3*a)+c(4*a)+2)/32)
     else point(.5*s(a),-.5*c(a))
    }
   }
  }
  return pts
 })
}
function artGallery(n){
 const groups=collections.map((k,i)=>B('',k,'family='+i+';ui()',family===i?'on':'')).join('')
 return '<div class=chipline>'+groups+'</div><div class=stylesGrid>'+Array.from({length:12},(_,v)=>{
  const svg='<svg class=scheme viewBox="0 0 100 90">'+panels(n,family,v).map(arr=>'<polygon points="'+arr.map(([x,y])=>Math.round(x*100)+','+Math.round(y*90)).join(' ')+'"/>').join('')+'</svg>'
  return B('',svg+'<small>'+(v+1)+'</small>',"change(()=>{p.creative='Art';p.family="+family+";p.variant="+v+"})",p.creative=='Art'&&p.family===family&&p.variant===v?'on':'',collections[family]+' '+(v+1))
 }).join('')+'</div>'+range('gap','Spacing',0,40)+colors('bg')
}
function drawArt(c){
 boxes=[]
 panels(p.photos.length,p.family,p.variant).forEach((points,i)=>{
  let xs=points.map(z=>z[0]*1000),ys=points.map(z=>z[1]*h),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,d=Math.max(...ys)-y
  let path=new Path2D()
  xs.forEach((a,j)=>path.lineTo(a,ys[j]));path.closePath()
  boxes.push([x,y,w,d,path])
  c.save();const soft=softPhoto(c,i,x,y,w,d,'Rectangle',0,path,p.family<9);c.clip(path);if(!soft){c.save();c.translate(x,y);picture(c,p.photos[i],w,d,'Rectangle',0);c.restore()}
  if(p.gap&&!soft){c.strokeStyle=p.bg;c.lineWidth=Math.min(p.gap,.3*Math.min(w,d));c.lineJoin='round';c.stroke(path)}
  if(p.edgeAt=='Each photo'&&p.edgeType!=='None'){c.strokeStyle=p.edgeColor;c.globalAlpha=p.edgeOpacity/100;c.lineWidth=p.edgeWidth*2;if(['Dashed','Dotted'].includes(p.edgeType))c.setLineDash([p.edgeType=='Dashed'?15:3,8]);c.stroke(path)}
  c.restore()
 })
}
function freeFrames(c){
 boxes=[]
 let n=p.photos.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols)
 for(let i=0;i<n;i++){
  const f=p.photos[i],w=1000*(f.frameW||.91/cols),d=h*(f.frameH||.91/rows)
  const x=1000*(f.frameX??(i%cols+.5)/cols)-w/2,y=h*(f.frameY??(Math.floor(i/cols)+.5)/rows)-d/2
  let path=new Path2D();path.rect(x,y,w,d);boxes.push([x,y,w,d,path])
  c.save();c.translate(x,y);if(!softPhoto(c,i,0,0,w,d,p.shape,p.radius))picture(c,f,w,d,p.shape,p.radius);if(p.edgeAt==='Each photo')border(c,w,d);c.restore()
 }
}
function freeControls(){
 let f=F()
 if(!f)return ''
 const slider=(k,title,val)=>H(title)+'<input type=range min=8 max=120 value="'+Math.round((f[k]||val)*100)+'" oninput="change(()=>F().'+k+'=this.value/100,false)">'
 const cols=Math.ceil(Math.sqrt(p.photos.length))
 return '<p>Drag a photo to move its frame. Select Photos to crop.</p>'+thumbs().replaceAll("go('Crop')","ui()")+slider('frameW','Frame width',.91/cols)+slider('frameH','Frame height',.91/Math.ceil(p.photos.length/cols))+B('rotate-ccw','Reset frames','change(()=>p.photos.forEach(f=>{delete f.frameX;delete f.frameY;delete f.frameW;delete f.frameH}))','wide')
}
let swapTimer,lastTextTap
function swapMenu(){
 if(!drag||drag.moved||pinch||p.photos.length<2)return
 drag=null
 show('Swap with photo','<div class=tiles>'+p.photos.map((f,i)=>i===ix?'':B('','Photo '+(i+1),'swapImages('+i+')')).join('')+'</div>')
}
function swapImages(i){
 dialog.close()
 change(()=>{
  const a=F(),b=p.photos[i]
  for(const k of Object.keys(photo(a.id)))[a[k],b[k]]=[b[k],a[k]]
 })
}
function guideLines(c){
 if(!drag?.moved||!L())return
 const o=L()
 c.save();c.lineWidth=2;c.strokeStyle='#40dbbe';c.setLineDash([10,6])
 for(let key of ['x','y']){
  if(o[key]!==.5&&!p.layers.some(v=>v!==o&&!v.hidden&&v[key]===o[key]))continue
  c.beginPath()
  if(key==='x'){c.moveTo(o.x*1000,0);c.lineTo(o.x*1000,h)}
  else{c.moveTo(0,o.y*h);c.lineTo(1000,o.y*h)}
  c.stroke()
 }
 c.restore()
}
