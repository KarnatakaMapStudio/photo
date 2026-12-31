const mapBlends=['ffea00 ff9700 d21028','ff8422 ffffff 138808','00b09b 9ada55 ffff90','0c4781 12b4c6 b3f9e5','581c87 e43f97 ffa94b','ed2455 fc835c ffd89b','3951d5 8888ff c9e4ff','012b46 186388 00cbbe','1a683b 9dce50 f3eb77','552092 0d95b9 fbed50','072666 8b3ba1 f89336','111827 64748b f1f5f9','ef3054 fffac9 13ba86','6c0079 f4bade ffffff','00624b e8fff0 443c99','985117 e5ae4a fffad1','01294e 1a8ffc 55ffdd','a70c28 ee4d29 ffdd00','431871 ad7dd3 72e1eb','14532d 3eae5b e5fbc2','d3f7ff 8aaeff 4746ae','fef0bd fa81a3 9142d1','341e18 a97148 f8dfbb','121212 373737 727272'].map(row=>row.split(' ').map(v=>'#'+v))
 const pickerShade=(h,s,l)=>{
  const f=n=>{let k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}
  return '#'+[0,8,4].map(f).join('')
 }
let paintSession=null,favouriteInks=[],opening=false
const hexOK=v=>/^#[\da-f]{6}$/i.test(v)
try{favouriteInks=JSON.parse(localStorage.kpsFavourites||'[]').filter(hexOK)}catch{}
function pickerPanel(key){
 if(paintSession)cancelPicker()
 const target=O()
 if(!target||target.locked)return
 const fromDialog=dialog.open
 if(fromDialog)dialog.close()
 ensureSheet()
 const initial=key==='wordColor'?$('rc').value:target[key]
 const blend=key==='color'||key==='bg'
 paintSession={key,target,mode:0,blend,value:hexOK(initial)?initial:'#000000',pos:$('side').scrollTop,bar:tab==='Bars',overlay:tab==='Shade',ramp:null}
 $('panel').hidden=true
 $('side').insertAdjacentHTML('beforeend',`<section id="paintSheet" aria-label="Choose colour">
 <div class="pickTop">
 <input type="color" id="nativeInk" aria-label="Custom colour" oninput="chooseInk(this.value)">
 <input id="hexCode" aria-label="HEX colour" maxlength="7" spellcheck="false" autocomplete="off" oninput="enterHex()" onkeydown="if(event.key==='Enter')applyPaint()">
 <button id="starInk" aria-label="Favourite" onclick="starInkToggle()">☆</button>
 <button aria-label="Cancel colour" onclick="cancelPicker()">${I('x')}</button>
 <button class="primary" onclick="applyPaint()">Apply</button>
 </div>
 <div id="pickTabs">${['Bright','Soft',blend?'Gradients':'Shades','Saved'].map((s,i)=>B('',s,'paintTabSelect('+i+')')).join('')}</div>
 <div id="pickScroll"><div id="pickGrid"></div>
 <details class="rgbDetails"><summary>RGB values</summary><div class="pickRGB">${['R','G','B'].map((s,i)=>'<label>'+s+'<input aria-label="'+s+'" type="number" min="0" max="255" id="rgb'+i+'" onchange="readRGB()"></label>').join('')}</div></details>
 </div></section>`)
 $('side').scrollTop=0
 paintTabSelect(0)
}
function paintTabSelect(mode){
 const state=paintSession
 state.mode=mode
 const chip=(v,ramp=null)=>{
  const label=ramp?ramp.join(' '):v
  const fill=ramp?'linear-gradient(100deg,'+ramp.join(',')+')':v
  return `<button class="inkTile" type="button" title="${label}" aria-label="${label}" style="background:${fill}" onclick="pickInkTile(this)"></button>`
 }
 const grid=(s,k='')=>'<div class="inkGrid '+k+'">'+s+'</div>'
 let html=''
 if(mode<2){
  let sw=''
  for(let j=0;j<10;j++)sw+=chip(pickerShade(0,0,1-j/9))
  for(const l of [.94,.84,.73,.62,.5,.39,.29,.18])for(const h of [0,25,49,89,139,174,204,232,270,327])sw+=chip(pickerShade(h+mode*12,mode?.48:.91,l))
  html=grid(sw)
 }else if(mode===2){
  if(state.blend)html=grid(mapBlends.map(r=>chip(r[1],r)).join(''),'ramps')
  else html=grid(mapBlends.map(r=>Array.from({length:6},(_,i)=>{
   let n=i<3?0:1,t=i*.4-n
   return chip('#'+[1,3,5].map(j=>Math.round(parseInt(r[n].slice(j,j+2),16)*(1-t)+parseInt(r[n+1].slice(j,j+2),16)*t).toString(16).padStart(2,'0')).join(''))
  }).join('')).join(''),'tones')
 }else{
  for(const [name,arr] of [['Favourites',favouriteInks],['Recent',recent.filter(hexOK)]]){
   if(arr.length)html+=H(name)+grid(arr.map(v=>chip(v)).join(''))
  }
  if(!html)html='<p>Tap ☆ to save a colour here.</p>'
 }
 $('pickGrid').innerHTML=html
 $('pickScroll').scrollTop=0
 ;[...$('pickTabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
 syncInk()
}
function pickInkTile(el){
 const values=el.title.split(' ')
 chooseInk(values.length===3?values[1]:values[0],values.length===3?values:null)
}
function syncInk(){
 const {value:v,ramp}=paintSession
 $('nativeInk').value=v
 $('nativeInk').style.background=ramp?'linear-gradient(100deg,'+ramp.join(',')+')':v
 $('hexCode').value=v
 $('hexCode').setCustomValidity('')
 $('starInk').textContent=favouriteInks.includes(v)?'★':'☆'
 $('starInk').setAttribute('aria-pressed',favouriteInks.includes(v))
 for(const b of document.querySelectorAll('#pickGrid button'))b.setAttribute('aria-pressed',b.title===(ramp?ramp.join(' '):v))
 v.slice(1).match(/../g).forEach((s,i)=>$('rgb'+i).value=parseInt(s,16))
}
function starInkToggle(){
 const v=paintSession.value
 favouriteInks=favouriteInks.includes(v)?favouriteInks.filter(x=>x!==v):[v,...favouriteInks].slice(0,32)
 try{localStorage.kpsFavourites=JSON.stringify(favouriteInks)}catch{}
 if(paintSession.mode===3)paintTabSelect(3);else syncInk()
}
function enterHex(){
 const el=$('hexCode'),v='#'+el.value.trim().replace(/^#/,'')
 if(!hexOK(v)){el.setCustomValidity('Enter six HEX digits');return}
 chooseInk(v.toLowerCase())
}
function readRGB(){chooseInk('#'+[0,1,2].map(i=>Math.round(Math.max(0,Math.min(255,+$('rgb'+i).value))).toString(16).padStart(2,'0')).join(''))}
function inkChanges(state){
 const {key,value,target,ramp,overlay}=state
 let values={[key]:value}
 if(key==='color'){
  if(overlay&&ramp)Object.assign(values,{type:'Gradient',color:ramp[0],middle:ramp[1],end:ramp[2],count:3})
  if(!overlay){
   if(state.bar&&lineMode(target)==='Two lines')values.firstInk=value
   if(metallic[target.effect])values.effect='Plain'
   if(ramp)Object.assign(values,{grad:true,stops:3,color:ramp[0],mid:ramp[1],end:ramp[2],effect:'Plain'})
  }
 }else if(key==='bg'){
  if(target===p)Object.assign(values,{bgGrad:!!ramp})
  if(ramp)Object.assign(values,{bgGrad:true,bg:ramp[0],bgMid:ramp[1],bgEnd:ramp[2]})
  if(target!==p&&!state.bar&&(!target.alpha||target.design==='None'))Object.assign(values,{design:'Rounded',alpha:100})
 }
 return values
}
function chooseInk(v,ramp=null){
 if(!paintSession||!hexOK(v))return
 const state=paintSession
 state.value=v;state.ramp=ramp;state.changed=true
 syncInk()
 if(state.key==='wordColor')return
 // Restore the real model immediately after each temporary preview.
 const changes=inkChanges(state)
 const objects=[state.target]
 if(state.bar&&p.linkColors&&state.key==='bg')objects.push(state.target===p.top?p.bottom:p.top)
 const previous=objects.map(obj=>Object.keys(changes).map(k=>[k,Object.hasOwn(obj,k),obj[k]]))
 try{objects.forEach(obj=>Object.assign(obj,changes));render()}
 finally{objects.forEach((obj,i)=>previous[i].forEach(([k,exists,old])=>{if(exists)obj[k]=old;else delete obj[k]}))}
}
function hidePicker(){
 const state=paintSession
 if(!state)return
 paintSession=null
 $('paintSheet')?.remove()
 $('panel').hidden=false
 $('side').scrollTop=state.pos
}
function cancelPicker(){
 if(!paintSession)return
 hidePicker();render()
}
function applyPaint(){
 if(!$('hexCode').checkValidity())return $('hexCode').reportValidity()
 const state=paintSession
 if(!state)return
 const {value,key,target}=state
 hidePicker()
 rememberColor(value)
 if(key==='wordColor'){$('rc').value=value;$('wordSwatch').style.background=value;return}
 if(!state.changed||O()!==target)return render()
 change(()=>{Object.assign(target,inkChanges(state));if(state.bar)syncBars(target)})
}
function colorRow(k,t){return row(`<span>${t}</span><i></i><button class=chip onclick="pickerPanel('${k}')"><span style="background:${hexOK(O()[k])?O()[k]:'#000'}"></span>${esc(O()[k])} ＋</button>`)}
const metallic={
 'Golden shine':['#794100','#ffdf56','#fffde1','#f5ba18','#995006','#ffec7e','#fff9cc','#bd6b07'],
 'Silver chrome':['#4b5470','#ffffff','#92a6bd','#344050','#eef7ff','#8596ab'],
 'Rose gold':['#954533','#ffe2d0','#fff9ef','#c46950','#ffc2ac'],
 'Metallic blue':['#102666','#3eaaff','#edffff','#0e54c8','#75e5ff'],
 'Rainbow':['#ff233f','#ff851b','#ffdd44','#25e494','#31a1ff','#ad5aff'],
 'Fire':['#fff9af','#ffc32d','#ff6208','#a41204'],
 'Glass':['#f8ffff','#9ee8ff','#ffffff','#58bce4'],
 'Diamond':['#86a7ce','#ffffff','#86faef','#ffffff','#b1b3ff'],
 'Glitter':['#ffb621','#fff3a4','#ffd23b','#ffefcb'],
 'Cinematic':['#fff4bc','#dc9e41','#ad6521']
}
const looks=['Plain','Golden shine','Embossed','Debossed','Silver chrome','Rose gold','Metallic blue','Diamond','Glitter','Glass','Fire','Rainbow','Cinematic','Golden border','Double stroke','3D','Long shadow','Neon','Glow','Arc','Circle']
function look(v){
 change(()=>{let o=O();Object.assign(o,{effect:v,grad:false,stroke:0,outer:0,third:0,strokeOff:false,outerOff:false,shadow:0,blur:0})
 if(v=='Double stroke')Object.assign(o,{stroke:4,outer:3,outline:'#161322',edge:'#ffa500'})
 if(v=='Golden border')o.stroke=5
 if(metallic[v])Object.assign(o,{shadow:3,blur:3,shade:'#422508'})
 })
 if(['Embossed','Debossed'].includes(v)&&$('looks')){$('looks').open=true;$('embossSettings')?.scrollIntoView({block:'nearest'})}
}
function prep(o){
 for(let [k,v] of Object.entries({...bevelDefaults,ink:100,depth:3,angle:90,radial:false,stops:2,mid:'#ff5d91',q1:'#59ceef',q3:'#915dff',strokeAlpha:100,shadeAlpha:100,shine:50,barEdge:'None',barLine:'#ffffff',barLine2:'#ffce25',barWidth:3,barGap:24,bgAngle:90,bgRadial:false}))o[k]??=v
}
function fillGradient(c,colors,w,h,angle,radial,cx=0,cy=0,shine=50){
 let a=angle*Math.PI/180,x=Math.cos(a),y=Math.sin(a),d=Math.max(1,(Math.abs(w*x)+Math.abs(h*y))/2)
 let g=radial?c.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h,2)/2):c.createLinearGradient(cx-d*x,cy-d*y,cx+d*x,cy+d*y)
 colors.forEach((v,i)=>g.addColorStop(Math.pow(i/(colors.length-1),Math.pow(2,(shine-50)/40)),v));return g
}
function inkPaint(c,o,f,W,H,y,A,E){
 if(metallic[o.effect])return fillGradient(c,metallic[o.effect],W,A+E,90,false,0,y+(E-A)/2,o.shine)
 if(!o.grad)return f.color
 let cols=gradientKeys(clampAt(+o.stops||2,2,10)).map(k=>o[k]||o.end)
 return fillGradient(c,cols,W,H,o.angle,o.radial,0,0,o.gradCenter??50)
}
const bevelDefaults={bevelFinish:'Classic',bevelLight:'#fffbe0',bevelDark:'#28202f',bevelAngle:225,bevelLightAlpha:100,bevelDarkAlpha:100,bevelBlur:0,bevelWidth:0}
function relief(c,o,t,x,y){
 if(!['Embossed','Debossed'].includes(o.effect))return
 const a={...bevelDefaults,...o},theta=a.bevelAngle*Math.PI/180,dist=(o.depth??3)*Math.SQRT2*(o.effect==='Embossed'?1:-1)
 const soft=a.bevelFinish==='Soft',hard=a.bevelFinish==='Hard',metal=a.bevelFinish==='Metallic'
 for(const j of [1,-1]){
  c.save();c.shadowColor='transparent'
  c.globalAlpha*=(j>0?a.bevelLightAlpha:a.bevelDarkAlpha)/100
  let dx=j*dist*Math.cos(theta),dy=j*dist*Math.sin(theta)
  c.fillStyle=metal?fillGradient(c,j>0?['#f5faff','#aab7d0','#ffffff']:['#1d2332','#7f8b99','#232830'],Math.max(1,c.measureText(t).width),o.size||36,90,false,x,y):j>0?a.bevelLight:a.bevelDark
  const blur=(a.bevelBlur+(soft?2:0))*Math.hypot(c.getTransform().a,c.getTransform().b)
  if(blur)c.filter='blur('+blur+'px)'
  if(a.bevelWidth||hard){c.strokeStyle=c.fillStyle;c.lineWidth=a.bevelWidth+(hard?1:0);c.lineJoin='round';c.strokeText(t,x+dx,y+dy)}
  c.fillText(t,x+dx,y+dy);c.restore()
 }
}
function bevelPanel(o){
 return select('bevelFinish','Finish',['Classic','Soft','Hard','Metallic'])+range('depth','Depth',1,14)+range('bevelWidth','Thickness',0,6)+range('bevelBlur','Softness',0,16)+
 '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">'+[225,270,315,180,null,0,135,90,45].map((a,i)=>a===null?'<b style="align-self:center;text-align:center">360°</b>':B('','↖↑↗←•→↙↓↘'[i],"set('bevelAngle',"+a+",true)",o.bevelAngle===a?'on':'')).join('')+'</div>'+
 range('bevelAngle','Light direction',0,360)+colorRow('bevelLight','Highlight')+range('bevelLightAlpha','Highlight opacity',0,100)+colorRow('bevelDark','Shadow')+range('bevelDarkAlpha','Shadow opacity',0,100)+B('rotate-ccw','Reset emboss',"change(()=>Object.assign(O(),bevelDefaults,{depth:3,effect:'Plain'}))",'wide')
}
function paintTab(t){let o=O()
 change(()=>{o.grad=t=='Gradient';o.effect='Plain';if(o.grad&&o.color===o.end)o.end='#ffb000'})
}
function paintControls(o,bar){
 return row(B('','Solid',"paintTab('Solid')",!o.grad&&!metallic[o.effect]?'on':'')+B('','Gradient',"paintTab('Gradient')",o.grad?'on':'')+B('','Designs',"let el=$('looks');el.open=!el.open;if(el.open)el.scrollIntoView({block:'nearest'})"))+
 (o.grad?gradients(o):'')+
 `<details id=looks><summary>Text designs · ${esc(o.effect)}</summary>${['Embossed','Debossed'].includes(o.effect)?'<section id="embossSettings"><h4>'+esc(o.effect==='Debossed'?'Deboss settings':'Emboss settings')+'</h4>'+bevelPanel(o)+'</section>':''}<div class=looks>${looks.filter(v=>!bar||!['Arc','Circle'].includes(v)).map(v=>B('',`<b style="background-image:linear-gradient(${(metallic[v]||['#bfbaff','#fdedff']).join(',')})">Aa</b>${v}`,`look('${v}')`,o.effect==v?'on':'')).join('')}</div>${metallic[o.effect]?range('shine','Reflection position',5,95):''}${['3D','Long shadow'].includes(o.effect)?range('depth','Depth',1,14):''}</details>`+range('ink','Text opacity (%)',0,100)
}
const barProps=['bg','bgMid','bgEnd','bgGrad','bgAngle','bgRadial','barOpacity']
function syncBars(o){if(tab=='Bars'&&p.linkColors)for(let k of barProps){const other=p[barKey=='top'?'bottom':'top'];if(o[k]!==undefined)other[k]=o[k];else delete other[k]}}
function directBars(o){
 return row('<b>Bar color</b><i></i><label><input type=checkbox '+(p.linkColors?'checked':'')+' onchange="change(()=>{p.linkColors=this.checked;syncBars(O())})"> Link colors</label>')+colors('bg')+
 row(B('','Solid',"set('bgGrad',false,true)",o.bgGrad?'':'on')+B('','Gradient',"set('bgGrad',true,true)",o.bgGrad?'on':''))+
 (o.bgGrad?colorRow('bg','Start')+(o.bgMid?colorRow('bgMid','Middle'):'')+colorRow('bgEnd','End')+toggle('bgRadial','Radial')+(o.bgRadial?'':range('bgAngle','Angle',0,360)):'')+
 D('Bar border',select('barEdge','Style',borderNames)+colorRow('barLine','Border color')+colorRow('barLine2','Second color')+range('barWidth','Thickness',1,16)+range('barGap','Spacing',5,95))
}

