/* Shared cinematic library; existing gradient and value overlays remain independent. */
const cinePresets={
 'Bottom Fade':['#140d35','#32204b',85,0,90,'normal'],
 'Top Fade':['#10101d','#32204b',80,0,270,'normal'],
 'Side Fade':['#15112f','#39294e',82,0,0,'normal'],
 'Corner Fade':['#181327','#46264b',80,0,45,'normal'],
 'Radial Glow':['#ffe2a0','#e4a1f8',64,2,90,'screen'],
 'Vignette':['#080913','#21132e',72,0,90,'multiply'],
 'Cinematic Blend':['#241439','#a14376',68,2,90,'normal'],
 'Colour Wash':['#b96aa1','#623483',32,2,25,'soft-light'],
 'Golden Dust':['#ffe4a1','#c98b3a',68,2,90,'screen'],
 'Bokeh':['#ffc8a0','#c79bff',55,2,90,'screen'],
 'Light Rays':['#fff0c5','#e3a2ff',46,2,65,'screen'],
 'Sparkles':['#fff2bb','#e7bd61',73,2,90,'screen'],
 'Smoke & Fog':['#b1a9c7','#796aab',39,2,90,'screen'],
 'Light Leak':['#ffc47b','#e9599e',52,2,35,'screen'],
 'Lens Flare':['#fff6d8','#7ebcea',56,2,15,'screen'],
 'Custom PNG':['#ffffff','#ffffff',100,0,90,'normal']
};
const cineBlend=['normal','multiply','screen','overlay','soft-light','hard-light','lighten','darken','color-dodge'];
const cineRanges={opacity:[0,100],width:[5,200],height:[5,200],x:[-50,150],y:[-50,150],angle:[0,360],rotation:[-180,180],start:[0,99],finish:[1,100],softness:[0,100],intensity:[0,200],count:[8,120]};
const cineMax=12,cineImages=new Map(),cineTextures=new Map();
function cineDefault(type='Bottom Fade',target='poster'){
 const [color,end,opacity,mix,angle,blend]=cinePresets[type]||cinePresets['Bottom Fade'];
 return {type,target,enabled:true,color,end,middle:'#f8c878',mix,opacity,angle,blend,width:100,height:100,x:50,y:50,rotation:0,start:0,finish:100,softness:85,intensity:100,count:48,png:'',name:''}
}
function cineClean(list){
 if(!Array.isArray(list))return [];
 return list.slice(0,cineMax).filter(o=>o&&Object.hasOwn(cinePresets,o.type)).map(o=>{
  let n=cineDefault(o.type,typeof o.target==='string'&&/^(poster|all|photo:[a-zA-Z0-9-]{1,100})$/.test(o.target)?o.target:'poster');
  for(let [k,[a,b]] of Object.entries(cineRanges))if(Number.isFinite(o[k]))n[k]=Math.max(a,Math.min(b,o[k]));
  if(n.finish<=n.start)n.finish=n.start+1;
  for(let k of ['color','end','middle'])if(/^#[0-9a-f]{6}$/i.test(o[k]))n[k]=o[k];
  n.mix=[0,2,3].includes(o.mix)?o.mix:n.mix;n.blend=cineBlend.includes(o.blend)?o.blend:n.blend;n.enabled=o.enabled!==false;
  if(typeof o.png==='string'&&o.png.length<=18*1024**2&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(o.png))n.png=o.png;
  if(typeof o.name==='string')n.name=o.name.slice(0,80);return n
 })
}
function cineImage(src,notify){
 if(!src)return null;
 if(!cineImages.has(src)){let im=new Image();im.onload=()=>notify?.();im.src=src;cineImages.set(src,im);if(cineImages.size>16)cineImages.delete(cineImages.keys().next().value)}
 return cineImages.get(src)
}
async function cineReady(list){await Promise.all((list||[]).filter(o=>o.enabled&&o.type==='Custom PNG'&&o.png).map(async o=>{let im=cineImage(o.png);try{await im.decode()}catch{throw Error('Overlay PNG cannot be decoded: '+(o.name||'Custom PNG'))}}))}
async function cineImportPNG(file){
 if(!file||file.size>20*1024**2)throw Error('Choose a PNG smaller than 20 MB');
 const b=new Uint8Array(await file.slice(0,8).arrayBuffer());if(b.length!==8||![137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))throw Error('Choose a valid transparent PNG');
 const raw=URL.createObjectURL(file);try{let im=new Image();im.src=raw;await im.decode();let z=Math.min(1,2048/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*z));cv.height=Math.max(1,Math.round(im.height*z));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);let png=cv.toDataURL('image/png');cv.width=0;if(png.length>18*1024**2)throw Error('PNG is too complex; choose a smaller overlay');return {png,name:file.name.slice(0,80)}}finally{URL.revokeObjectURL(raw)}
}
const cineClamp=v=>Math.max(0,Math.min(1,v));
function cineSmooth(t){t=cineClamp(t);return t*t*(3-2*t)}
function cineRGB(a,b,t){return [1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t))}
function cineColor(o,t,a=1){t=cineClamp(t);let rgb=o.mix===3?(t<.5?cineRGB(o.color,o.middle,t*2):cineRGB(o.middle,o.end,t*2-1)):o.mix===2?cineRGB(o.color,o.end,t):cineRGB(o.color,o.color,0);return 'rgba('+rgb.join(',')+','+cineClamp(a)+')'}
function cineFade(o,t){let d=cineClamp((t-o.start/100)/Math.max(.01,(o.finish-o.start)/100)),soft=Math.max(.03,o.softness/100);d=cineClamp((d-.5)/soft+.5);return cineClamp(cineSmooth(d)*o.intensity/100)}
function cineRamp(c,o,radial=false,reverse=false){
 let a=o.angle*Math.PI/180,x=Math.cos(a),y=Math.sin(a),d=Math.abs(x)+Math.abs(y),g=radial?c.createRadialGradient(0,0,0,0,0,1.42):c.createLinearGradient(-x*d,-y*d,x*d,y*d);
 for(let j=0;j<=72;j++){let t=j/72,u=reverse?1-t:t;g.addColorStop(t,cineColor(o,u,cineFade(o,u)))}return g
}
function cineGlow(c,o,x,y,r,t,alpha){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cineColor(o,t,alpha));g.addColorStop(.32,cineColor(o,t,alpha*.54));g.addColorStop(1,cineColor(o,t,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function cineTexture(o,res){
 const props=['type','color','end','middle','mix','angle','start','finish','softness','intensity','count'],key=res+'|'+props.map(k=>o[k]).join('|');if(cineTextures.has(key))return cineTextures.get(key);
 let cv=document.createElement('canvas');cv.width=cv.height=res;const c=cv.getContext('2d');c.setTransform(res/2,0,0,res/2,res/2,res/2);
 const fill=g=>{c.fillStyle=g;c.fillRect(-1,-1,2,2)},type=o.type;let seed=98321;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const power=Math.min(2,o.intensity/100),soft=o.softness/100,n=Math.round(o.count);
 if(['Bottom Fade','Top Fade','Side Fade'].includes(type))fill(cineRamp(c,o));
 else if(type==='Corner Fade'){let a=o.angle*Math.PI/180,x=Math.sign(Math.cos(a))*.95,y=Math.sign(Math.sin(a))*.95,g=c.createRadialGradient(x,y,0,x,y,2.5);for(let i=0;i<=48;i++){let t=i/48;g.addColorStop(t,cineColor(o,1-t,cineFade(o,1-t)))}fill(g)}
 else if(type==='Radial Glow')fill(cineRamp(c,o,true,true));
 else if(type==='Vignette')fill(cineRamp(c,o,true,false));
 else if(type==='Cinematic Blend'){fill(cineRamp(c,o));cineGlow(c,o,-.8,-.52,1.3,1,.22*power);cineGlow(c,o,.95,.08,1.3,.45,.24*power)}
 else if(type==='Colour Wash'){let a=o.angle*Math.PI/180,x=Math.cos(a),y=Math.sin(a),g=c.createLinearGradient(-x,-y,x,y);for(let i=0;i<=36;i++){let t=i/36;g.addColorStop(t,cineColor(o,t,Math.min(1,power)*(.58+.42*cineFade(o,t))))}fill(g)}
 else if(['Golden Dust','Bokeh','Sparkles'].includes(type)){
  for(let i=0;i<n;i++){let x=rnd()*2-1,y=rnd()*2-1,t=rnd(),r=(type==='Bokeh'?.035+rnd()*.19:.004+rnd()*.022)*(.6+power*.4),alpha=(.3+rnd()*.55)*Math.min(1,power)*cineFade(o,Math.max(.4,(y+1)/2));cineGlow(c,o,x,y,r*(type==='Bokeh'?1:3.5),t,alpha*.8);c.fillStyle=cineColor(o,t,alpha);c.beginPath();c.arc(x,y,r*(type==='Bokeh'?.55:.28),0,Math.PI*2);c.fill();
   if(type==='Sparkles'&&i%3===0){let l=r*(3+soft*2);c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x,y-r,x,y-l);c.quadraticCurveTo(x+r,y,x+l,y);c.quadraticCurveTo(x,y+r,x,y+l);c.quadraticCurveTo(x-r,y,x-l,y);c.fill()}
  }
 }else if(type==='Smoke & Fog'){for(let i=0;i<Math.max(10,n/2);i++){let x=rnd()*2-1,y=rnd()*1.5-.35,r=.2+rnd()*.65;cineGlow(c,o,x,y,r,rnd(),(.045+rnd()*.1)*power*cineFade(o,(y+1)/2))}}
 else if(type==='Light Rays'){
  let a=o.angle*Math.PI/180,ox=-Math.cos(a)*.8,oy=-Math.sin(a)*.85;cineGlow(c,o,ox,oy,1.05,0,.7*power);
  for(let i=0;i<Math.max(8,n/3);i++){let th=a+(rnd()-.5)*1.65,r=1.7+rnd(),spread=.02+rnd()*.11,ex=ox+Math.cos(th)*r,ey=oy+Math.sin(th)*r,g=c.createLinearGradient(ox,oy,ex,ey);g.addColorStop(0,cineColor(o,rnd(),.3*power));g.addColorStop(1,cineColor(o,1,0));c.fillStyle=g;c.beginPath();c.moveTo(ox,oy);c.lineTo(ox+Math.cos(th-spread)*r,oy+Math.sin(th-spread)*r);c.lineTo(ox+Math.cos(th+spread)*r,oy+Math.sin(th+spread)*r);c.closePath();c.fill()}
 }else if(type==='Light Leak'){let a=o.angle*Math.PI/180,x=Math.cos(a)*.95,y=Math.sin(a)*.95;cineGlow(c,o,x,y,1.8,0,.72*power);cineGlow(c,o,x*.5,y*.85,1.25,1,.55*power)}
 else if(type==='Lens Flare'){let a=o.angle*Math.PI/180,x=Math.cos(a),y=Math.sin(a);cineGlow(c,o,-x*.6,-y*.6,.6,0,.85*power);for(let i=1;i<8;i++)cineGlow(c,o,-x*.6+x*i*.21,-y*.6+y*i*.21,.045+i*.015,i/8,.42*power);let g=c.createLinearGradient(-1,0,1,0);g.addColorStop(0,cineColor(o,0,0));g.addColorStop(.45,cineColor(o,.2,.62*power));g.addColorStop(1,cineColor(o,1,0));c.save();c.rotate(a);c.scale(1,.033+soft*.013);fill(g);c.restore()}
 cineTextures.set(key,cv);if(cineTextures.size>28){let k=cineTextures.keys().next().value,old=cineTextures.get(k);cineTextures.delete(k);old.width=0}return cv
}
function cinePaint(c,o,x,y,w,h,notify){
 if(!o.enabled||!o.opacity||!w||!h)return;
 const W=w*o.width/100,H=h*o.height/100,X=x+w*o.x/100,Y=y+h*o.y/100;if(W<=0||H<=0)return;
 const res=c.canvas.width<200?108:c.canvas.width>3000?1536:c.canvas.width>1600?1024:384;let src=o.type==='Custom PNG'?cineImage(o.png,notify):cineTexture(o,res);
 if(!src||!(src.naturalWidth||src.width)||!(src.naturalHeight||src.height))return;
 const rotated=Math.abs(o.rotation)>0.01,feather=(rotated||o.width<100||o.height<100||o.x!==50||o.y!==50);
 let scratch=null;if(feather){scratch=document.createElement('canvas');scratch.width=scratch.height=res;let q=scratch.getContext('2d');q.drawImage(src,0,0,res,res);q.globalCompositeOperation='destination-in';let f=Math.max(.035,.08+.32*o.softness/100);
 const edges=[rotated||X-W/2>x+.1,rotated||X+W/2<x+w-.1,rotated||Y-H/2>y+.1,rotated||Y+H/2<y+h-.1];
 for(let [a,b,vertical] of [[edges[0],edges[1],false],[edges[2],edges[3],true]])if(a||b){let g=q.createLinearGradient(0,0,vertical?0:res,vertical?res:0);g.addColorStop(0,a?'#0000':'#000');if(a)g.addColorStop(f,'#000');if(b)g.addColorStop(1-f,'#000');g.addColorStop(1,b?'#0000':'#000');q.fillStyle=g;q.fillRect(0,0,res,res)}src=scratch}
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(X,Y);c.rotate(o.rotation*Math.PI/180);c.globalAlpha*=o.opacity/100;c.globalCompositeOperation=o.blend==='normal'?'source-over':o.blend;c.drawImage(src,-W/2,-H/2,W,H);c.restore();if(scratch)scratch.width=0
}
function cineDrawFor(c,ls,target,x,y,w,h,notify){for(const o of ls||[])if(o.target===target)cinePaint(c,o,x,y,w,h,notify)}
function cinePhotoId(i){return 'photo:'+i.id}
function cineUI(owner,ls,idx,options){
 const act=(a,v='')=>'cineDispatch('+JSON.stringify(owner)+','+JSON.stringify(a)+','+JSON.stringify(v)+')';
 let o=ls[idx];const btn=(label,a,v='',cls='')=>B('',label,act(a,v),cls);
 let h='<div class="cine-tool"><div class="cine-layerbar"><strong>Overlay layers</strong>'+btn('+ Layer','add','Bottom Fade','primary')+'</div>';
 if(ls.length)h+='<div class="cine-layers">'+ls.map((l,i)=>btn((i+1)+'. '+esc(l.type)+(l.enabled?'':' · Off'),'select',i,i===idx?'on':'')).join('')+'</div>';
 h+='<details class="cine-library" '+(!o?'open':'')+'><summary>Choose overlay design</summary><div class="cine-grid">'+Object.keys(cinePresets).filter(n=>n!=='Custom PNG').map(n=>'<button class="'+(o?.type===n?'on':'')+'" onclick="'+esc(act('preset',n))+'"><canvas width="108" height="62" data-cine-thumb="'+esc(n)+'"></canvas><span>'+esc(n)+'</span></button>').join('')+'</div>'+btn('＋ Import transparent PNG','png','','wide')+'</details>';
 if(!o)return h+'</div>';
 const set='cineDispatch('+JSON.stringify(owner)+', "set",';
 const attr=(k,val)=>esc(set+JSON.stringify(k)+','+val+')');
 const opt=(label,k,items)=>'<label class="cine-field"><span>'+label+'</span><select onchange="'+attr(k,'this.value')+'">'+items.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(o[k])===String(v)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
 const slider=(k,label)=>{let [a,b]=cineRanges[k];return '<label class="cine-slider"><span>'+label+' <output>'+o[k]+'</output></span><input aria-label="'+label+'" type="range" min="'+a+'" max="'+b+'" value="'+o[k]+'" oninput="this.previousElementSibling.querySelector(\'output\').textContent=this.value;'+attr(k,'+this.value')+'"></label>'};
 const color=(k,label)=>'<div><label class="cine-color"><span>'+label+'</span><input aria-label="'+label+'" type="color" value="'+o[k]+'" oninput="'+attr(k,'this.value')+'"></label><div class="cine-swatches">'+['#000000','#ffffff','#e8b957','#f8df9e','#c5cfdb','#ce92ae','#483163','#1b3455'].map(v=>'<button title="'+v+'" aria-label="'+label+' '+v+'" style="background:'+v+'" onclick="'+esc(set+JSON.stringify(k)+','+JSON.stringify(v)+',true)')+'"></button>').join('')+'</div></div>';
 h+='<div class="cine-current"><strong>'+esc(o.type)+'</strong><label class="cine-switch">On <input type="checkbox" '+(o.enabled?'checked':'')+' onchange="'+attr('enabled','this.checked')+'"></label></div>'+opt('Apply to','target',options)+'<div class="cine-actions">'+btn('Duplicate','duplicate')+btn('Earlier','earlier')+btn('Later','later')+btn('Remove','remove')+'</div>'+slider('opacity','Opacity')+opt('Blend mode','blend',cineBlend.map(n=>[n,n==='normal'?'Normal':n.replace(/-/g,' ')]));
 if(o.type!=='Custom PNG')h+=opt('Color mode','mix',[[0,'Solid'],[2,'2-color gradient'],[3,'3-color gradient']])+color('color','Color')+(o.mix===3?color('middle','Middle color'):'')+(o.mix?color('end','End color'):'')+slider('angle','Direction')+slider('intensity','Intensity')+slider('start','Fade start')+slider('finish','Fade end')+slider('softness','Softness')+(['Golden Dust','Bokeh','Sparkles','Light Rays','Smoke & Fog'].includes(o.type)?slider('count','Amount'):'');
 else h+='<p>'+esc(o.name||'Choose a PNG to add this layer')+'</p>'+slider('softness','Edge softness')+btn('Replace PNG','replacePNG','','wide');
 h+='<details class="cine-details"><summary>Size &amp; position</summary>'+slider('width','Width (%)')+slider('height','Height (%)')+slider('x','Horizontal position')+slider('y','Vertical position')+slider('rotation','Rotation')+'</details>'+btn('Reset this layer','reset','','wide')+'</div>';
 return h
}
function cineThumbs(root){if(!root)return;for(let cv of root.querySelectorAll('[data-cine-thumb]')){let c=cv.getContext('2d'),g=c.createLinearGradient(0,0,cv.width,cv.height);g.addColorStop(0,'#695061');g.addColorStop(1,'#1b3049');c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);cinePaint(c,cineDefault(cv.dataset.cineThumb),0,0,cv.width,cv.height)}}
function cineMutate(ls,idx,a,v,z,target){
 let o=ls[idx];if(a==='select')return Math.min(ls.length-1,Math.max(0,+v));
 if(a==='add'||a==='png'){if(ls.length>=cineMax){msg('Up to '+cineMax+' overlays per post');return idx}ls.push({...cineDefault(a==='png'?'Custom PNG':v,target),...(z||{})});return ls.length-1}
 if(a==='preset'){if(!o){ls.push(cineDefault(v,target));return ls.length-1}ls[idx]=cineDefault(v,o.target);return idx}
 if(!o)return idx;
 if(a==='set'){if(v==='mix')z=+z;if(v==='start')z=Math.min(z,o.finish-1);if(v==='finish')z=Math.max(z,o.start+1);if(Object.hasOwn(o,v))o[v]=z;return idx}
 if(a==='remove'){ls.splice(idx,1);return Math.max(0,Math.min(idx,ls.length-1))}
 if(a==='duplicate'){if(ls.length>=cineMax){msg('Up to '+cineMax+' overlays per post');return idx}ls.splice(idx+1,0,{...o});return idx+1}
 if(a==='earlier'||a==='later'){let j=idx+(a==='earlier'?-1:1);if(j>=0&&j<ls.length){[ls[j],ls[idx]]=[ls[idx],ls[j]];return j}}
 if(a==='reset'){ls[idx]={...cineDefault(o.type,o.target),png:o.png,name:o.name};return idx}
 if(a==='replacePNG'){Object.assign(o,z);return idx}
 return idx
}
let cinePhotoOpen=false,cinePhotoIndex=0;
function cinePhotoPanel(){let ls=p.cinemaLayers||[],opts=[['poster','Entire poster'],['all','All photos'],...p.photos.map((f,i)=>[cinePhotoId(f),'Photo '+(i+1)])];cinePhotoIndex=Math.min(cinePhotoIndex,Math.max(0,ls.length-1));return cineUI('photo',ls,cinePhotoIndex,opts)}
function cinePhotoDispatch(a,v,z){if(a==='select'){cinePhotoIndex=+v;ui();return}let id=p.id;const apply=(a,v,z)=>{if(p.id!==id)return;const live=a==='set'&&(typeof z==='number'||/^#[\da-f]{6}$/i.test(z));change(()=>{p.cinemaLayers??=[];cinePhotoIndex=cineMutate(p.cinemaLayers,cinePhotoIndex,a,v,z,'poster')},!(live&&v!=='mix'))};if(a==='png'||a==='replacePNG'){choose('image/png',false,async ([f])=>{try{apply(a,v,await cineImportPNG(f))}catch(e){msg(e.message)}});return}apply(a,v,z)}
function cineDispatch(owner,a,v,z,repaint=false){if(repaint){let root=document.querySelector(owner==='photo'?'#panel':'#stPanel');let label={color:'Color',middle:'Middle color',end:'End color'}[v];let input=[...root.querySelectorAll('input[type=color]')].find(i=>i.getAttribute('aria-label')===label);if(input)input.value=z}if(owner==='photo')cinePhotoDispatch(a,v,z);else window.__smartTemplateEditor?.cineDispatch?.(a,v,z)}
function cineRenderPhoto(c,poster=false,posterHeight=h){const ls=p.cinemaLayers;if(!ls?.length)return;if(poster){cineDrawFor(c,ls,'poster',0,0,1000,posterHeight,()=>render());return}for(let i=0;i<p.photos.length;i++){const box=boxes[i];if(!box)continue;let [x,y,w,d,path]=box;c.save();if(path)c.clip(path);cineDrawFor(c,ls,'all',x,y,w,d,()=>render());cineDrawFor(c,ls,cinePhotoId(p.photos[i]),x,y,w,d,()=>render());c.restore()}}

function cineBlendFor(list,id){return (list||[]).findLast(o=>o.enabled&&o.type==='Cinematic Blend'&&o.opacity>0&&o.intensity>0&&['all','poster',id].includes(o.target))}
function cineFeatherPhoto(c,w,h,o,draw){
 const s=Math.min(Math.max(.05,Math.hypot(c.getTransform().a,c.getTransform().b)),1600/Math.max(w,h));
 let cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(w*s));cv.height=Math.max(1,Math.ceil(h*s));let q=cv.getContext('2d',{alpha:true});q.scale(cv.width/w,cv.height/h);
 try{draw(q);q.resetTransform();q.globalCompositeOperation='destination-in';let feather=.05+.43*o.softness/100,alpha=1-Math.min(.98,o.opacity/100*o.intensity/100);for(let vertical of [false,true]){let g=q.createLinearGradient(0,0,vertical?0:cv.width,vertical?cv.height:0);g.addColorStop(0,'rgba(0,0,0,'+alpha+')');g.addColorStop(feather,'#000');g.addColorStop(1-feather,'#000');g.addColorStop(1,'rgba(0,0,0,'+alpha+')');q.fillStyle=g;q.fillRect(0,0,cv.width,cv.height)}c.drawImage(cv,0,0,w,h)}finally{cv.width=0}
}
