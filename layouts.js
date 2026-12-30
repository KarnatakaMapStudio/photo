
const layoutCache=new Map()
function designs(n){
 if(layoutCache.has(n))return layoutCache.get(n)
 let choices=[],seen=new Set()
 function push(group,boxes){
  let id=boxes.map(r=>r.map(x=>Math.round(x*10000)).join(',')).sort().join('|')
  if(!seen.has(id)){seen.add(id);choices.push({group,boxes})}
 }
 function divide(a,b,vert){
  let parts=[[0,0,Math.max(a,b),1,0,0,a,b],[Math.min(a,b),0,1-Math.min(a,b),1,a,b,1,1]]
  if(vert)for(let r of parts)r.push(1)
  return parts
 }
 if(n===2){
  for(let d of [0,.1,-.1,.2,-.2,.25,-.25,.15,-.15,.05,-.05,.3,-.3,.35,-.35])for(let vert of [false,true])push('Classic',vert?[[0,0,1,.5+d],[0,.5+d,1,.5-d]]:[[0,0,.5+d,1],[.5+d,0,.5-d,1]])
  for(let diff of [.1,.21,.33,.16,.26])for(let mid of [.5,.42,.58,.37,.63])for(let dir of [1,-1])for(let vert of [false,true])push('Diagonal',divide(mid-diff*dir,mid+diff*dir,vert))
 }else{
  for(let i=0;i<6;i++)push('Classic',oldRects(n,i))
  for(let cols=2;cols<n;cols++)for(let flip of [false,true])for(let rev of [false,true]){
   let rows=Math.ceil(n/cols),a=[]
   for(let i=0;i<n;i++){let r=Math.floor(i/cols),m=Math.min(cols,n-r*cols);a.push([i%cols/m,(rev?rows-r-1:r)/rows,1/m,1/rows])}
   push('Classic',flip?a.map(([x,y,w,h])=>[y,x,h,w]):a)
  }
  for(let d of [.5,.38,.62,.45,.55])for(let side=0;side<4;side++){
   let a=[[0,0,1,d]],cols=Math.ceil(Math.sqrt(n-1)),rows=Math.ceil((n-1)/cols)
   for(let i=0;i<n-1;i++){let r=Math.floor(i/cols),m=Math.min(cols,n-1-r*cols);a.push([i%cols/m,d+r*(1-d)/rows,1/m,(1-d)/rows])}
   push('Feature',a.map(([x,y,w,h])=>{if(side>1)y=1-y-h;return side%2?[y,x,h,w]:[x,y,w,h]}))
  }
  let seed=629*n,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(let t=0;t<500&&choices.length<96;t++){
   let a=[[0,0,1,1]]
   while(a.length<n){
    a.sort((v,w)=>w[2]*w[3]-v[2]*v[3])
    let [x,y,w,h]=a.shift(),f=[.32,.36,.41,.46,.5,.54,.59,.64,.68][Math.floor(rand()*9)]
    if(w>h*(.7+rand()*.65))a.push([x,y,w*f,h],[x+w*f,y,w*(1-f),h])
    else a.push([x,y,w,h*f],[x,y+h*f,w,h*(1-f)])
   }
   push('Mosaic',a.sort((u,v)=>u[1]-v[1]||u[0]-v[0]))
  }
  for(let slope of [.36,-.36,.18,-.18,.29,-.29,.12,-.12])for(let vert of [false,true])for(let style of [0,1,2]){
   let a=[],rows=Math.max(1,Math.floor(Math.sqrt(n)))
   for(let r=0;r<rows;r++){
    let m=Math.floor(n/rows)+(r<n%rows?1:0),q=i=>i===0||i===m?0:slope*(style===0?1:style===1?(-1)**i:.65*(-1)**r)/m
    for(let i=0;i<m;i++){let x=i/m,y=(i+1)/m,A=x+q(i),B=x-q(i),D=y+q(i+1),E=y-q(i+1)
     a.push([Math.min(A,B),r/rows,Math.max(D,E)-Math.min(A,B),1/rows,A,B,D,E,+vert])}
   }
   push('Diagonal',a)
  }
 }
 choices=choices.slice(0,120);layoutCache.set(n,choices);return choices
}
function corners([x,y,w,h,a,b,c,d,flip]){
 let pts=a==null?[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]:[[a,y],[c,y],[d,y+h],[b,y+h]]
 return flip?pts.map(([u,v])=>[v,u]):pts
}
function drawCells(c){
 const n=p.photos.length;boxes=[];if(!n)return
 let cells=n===1?[[0,0,1,1]]:p.layout<6?oldRects(n,p.layout):designs(n)[p.layout-6]?.boxes||oldRects(n,0)
 let g=seamActive()?0:Math.min(p.gap,...cells.map(r=>.42*Math.min(r[8]?r[3]*1000:r[2]*1000,r[8]?r[2]*h:r[3]*h)))
 cells.forEach((r,i)=>{
  let pts=corners(r).map(([x,y])=>[x*(1000-g)+g/2,y*(h-g)+g/2])
  let xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]),X=Math.min(...xs)+g/2,Y=Math.min(...ys)+g/2,W=Math.max(...xs)-X-g/2,H=Math.max(...ys)-Y-g/2
  let path=new Path2D();pts.forEach(pt=>path.lineTo(...pt));path.closePath()
  boxes.push([X,Y,W,H,path]);c.save();if(!softPhoto(c,i,X,Y,W,H,p.shape,p.radius,path,true)){c.clip(path);c.translate(X,Y);picture(c,p.photos[i],W,H,p.shape,p.radius)}else{c.clip(path);c.translate(X,Y)}if(p.edgeAt=="Each photo")border(c,W,H);c.restore()
  if(r.length>4&&g){c.save();if(p.bgPhoto||p.bgGrad)c.globalCompositeOperation='destination-out';c.strokeStyle=p.bg;c.lineWidth=g;c.stroke(path);c.restore()}
 })
}

