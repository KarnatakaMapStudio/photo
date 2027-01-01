const districts=[["Bagalkote", ["Badami", "Bagalkot", "Bilgi", "Guledgudda", "Hungund", "Ilkal", "Jamkhandi", "Mudhol", "Rabakavi Banahatti", "Terdal"]], ["Ballari", ["Ballari", "Kampli", "Kurugodu", "Sandur", "Siruguppa"]], ["Belagavi", ["Athni", "Bailahongala", "Belagavi", "Chikodi", "Gokak", "Hukkeri", "Kagwad", "Khanapur", "Kittur", "Mudalgi", "Nippani", "Ramdurg", "Raybag", "Savadatti", "Yaragatti"]], ["Bengaluru Rural", ["Devanahalli", "Doddaballapura", "Hosakote", "Nelamangala"]], ["Bengaluru South", ["Channapatna", "Harohalli", "Kanakapura", "Magadi", "Ramanagara"]], ["Bengaluru Urban", ["Anekal", "Bengaluru East", "Bengaluru North", "Bengaluru South", "Yelahanka"]], ["Bidar", ["Aurad", "Basavakalyan", "Bhalki", "Bidar", "Chitaguppa", "Homnabad", "Hulsoor", "Kamalnagar"]], ["Chamarajanagar", ["Chamarajanagar", "Gundlupet", "Hanur", "Kollegal", "Yelandur"]], ["Chikkaballapura", ["Bagepalli", "Chelur", "Chikkaballapura", "Chintamani", "Gauribidanur", "Gudibanda", "Manchenahalli", "Sidlaghatta"]], ["Chikkamagaluru", ["Ajjampura", "Chikkamagaluru", "Kadur", "Kalasa", "Koppa", "Mudigere", "Narasimharajapura", "Sringeri", "Tarikere"]], ["Chitradurga", ["Challakere", "Chitradurga", "Hiriyur", "Holalkere", "Hosdurga", "Molakalmuru"]], ["Dakshina Kannada", ["Bantval", "Beltangadi", "Kadaba", "Mangaluru", "Moodubidire", "Mulki", "Puttur", "Sulya", "Ullala"]], ["Davanagere", ["Channagiri", "Davanagere", "Harihar", "Honnali", "Jagalur", "Nyamathi"]], ["Dharwad", ["Alnavar", "Annigeri", "Dharwad", "Hubballi", "Hubballi Urban", "Kalghatgi", "Kundgol", "Navalgund"]], ["Gadag", ["Gadag", "Gajendragad", "Laxmeshwar", "Mundargi", "Nargund", "Ron", "Shirahatti"]], ["Hassan", ["Alur", "Arkalgud", "Arsikere", "Belur", "Channarayapatna", "Hassan", "Hole Narsipur", "Sakleshpur"]], ["Haveri", ["Byadgi", "Hangal", "Haveri", "Hirekerur", "Ranibennur", "Rattihalli", "Savanur", "Shiggaon"]], ["Kalaburagi", ["Afzalpur", "Aland", "Chincholi", "Chittapur", "Jevargi", "Kalaburagi", "Kalagi", "Kamalapur", "Sedam", "Shahabad", "Yadrami"]], ["Kodagu", ["Kushalnagar", "Madikeri", "Ponnampet", "Somvarpet", "Virajpet"]], ["Kolar", ["Bangarapet", "Kolar", "Kolar Gold Field", "Malur", "Mulbagal", "Srinivaspur"]], ["Koppal", ["Gangawati", "Kanakagiri", "Karatagi", "Koppal", "Kukanoor", "Kushtagi", "Yelbarga"]], ["Mandya", ["Krishnarajpet", "Maddur", "Malavalli", "Mandya", "Nagamangala", "Pandavapura", "Shrirangapattana"]], ["Mysuru", ["Heggadadevankote", "Hunsur", "Krishnarajanagara", "Mysuru", "Nanjangud", "Piriyapatna", "Saligrama", "Saraguru", "Tirumakudal - Narsipur"]], ["Raichur", ["Arakera", "Devadurga", "Lingasugur", "Manvi", "Maski", "Raichur", "Sindhnur", "Sirwar"]], ["Shivamogga", ["Bhadravati", "Hosanagara", "Sagar", "Shikarpur", "Shivamogga", "Sorab", "Tirthahalli"]], ["Tumakuru", ["Chiknayakanhalli", "Gubbi", "Koratagere", "Kunigal", "Madhugiri", "Pavagada", "Sira", "Tiptur", "Tumakuru", "Turuvekere"]], ["Udupi", ["Brahmavara", "Bynduru", "Hebri", "Kapu", "Karkal", "Kundapura", "Udupi"]], ["Uttara Kannada", ["Ankola", "Bhatkal", "Dandeli", "Haliyal", "Honavar", "Karwar", "Kumta", "Mundgod", "Siddapur", "Sirsi", "Supa", "Yellapur"]], ["Vijayanagara", ["Hadagalli", "Hagaribommanahalli", "Harapanahalli", "Hosapete", "Kotturu", "Kudligi"]], ["Vijayapura", ["Almel", "Babaleshwar", "Basavana Bagevadi", "Chadchan", "Devara Hipparagi", "Indi", "Kolhar", "Muddebihal", "Nidagundi", "Sindgi", "Talikoti", "Tikota", "Vijayapura"]], ["Yadgir", ["Gurmitakal", "Hunasagi", "Shahpur", "Shorapur", "Wadagera", "Yadgir"]]]
// Map Studio boundaries simplified for display. Load only the chosen region.
const outlines={},loadingGeo={}
function receiveGeometry(key,data){
 const raw=Uint8Array.from(atob(data),v=>v.charCodeAt(0))
 const rows=JSON.parse(fflate.strFromU8(fflate.gunzipSync(raw)))
 for(const v of Object.values(rows)){v[3]=!!v[2];v[1]=new Path2D(v[1]);v[2]=new Path2D(v[2])}
 outlines[key]=rows
}
function loadGeo(key){
 if(!/^(?:collagemaps|geo(?:Base|[0-9]|[12][0-9]|30))$/.test(key))return Promise.reject(Error('Invalid region'))
 if(outlines[key])return Promise.resolve()
 return loadingGeo[key]??=new Promise((ok,no)=>{
  const script=document.createElement('script')
  script.src=key+'.js?v=20b'
  script.onload=()=>outlines[key]?ok():script.onerror()
  script.onerror=()=>{delete loadingGeo[key];no(Error('Map unavailable'))}
  document.head.append(script)
 })
}
let regionMode='Karnataka',regionD=0,regionT=0
function mapPicker(){
 const selectRegion=(arr,i,code)=>'<select onchange="'+code+';mapPicker()">'+arr.map((a,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(a)+'</option>').join('')+'</select>'
 show('Map Design','<div class="mapChoices">'+['India','Karnataka','District','Taluk'].map(k=>B('',k,"regionMode='"+k+"';mapPicker()",regionMode===k?'on':'')).join('')+'</div>'+
 (['District','Taluk'].includes(regionMode)?H('Karnataka district')+selectRegion(districts.map(a=>a[0]),regionD,'regionD=+this.value;regionT=0'):'')+
 (regionMode==='Taluk'?H('Taluk')+selectRegion(districts[regionD][1],regionT,'regionT=+this.value'):'')+B('plus','Add map','insertMap(this)','primary wide')+B('upload','Import GeoJSON','mapImportPicker()','wide'))
}
async function insertMap(button){
 const geo=['District','Taluk'].includes(regionMode)?'geo'+regionD:'geoBase',unit=regionMode==='District'?'D':regionMode==='Taluk'?String(regionT):regionMode
 button.disabled=true;button.textContent='Loading map…'
 try{
 await loadGeo(geo)
 if(!button.isConnected)return
 if(!Object.hasOwn(outlines[geo],unit))throw Error('Unknown boundary');const ratio=outlines[geo][unit][0]
 dialog.close()
 change(()=>{tab='Map';sel=p.layers.push({...txt('Map'),geo,unit,w:Math.min(620,h*.75/ratio),paint:'#258b78',filled:false,edgeColor:'#101820',edgeWidth:4,edgeOpacity:100,edgeType:'Solid',inside:false})-1})
 $('side').scrollTop=0
 }catch{if(button.isConnected){button.disabled=false;button.textContent='Retry loading map'}}
}
function mapControls(o){
 return row('<b>Map Design</b><i></i>'+B('x','','removeWords()','flat','Remove map'))+row(B('','Transparent',"set('filled',false,true)",!o.filled?'on':'')+B('','Fill colour',"set('filled',true,true)",o.filled?'on':''))+(o.filled?colorRow('paint','Fill colour'):'')+
 colorRow('edgeColor','Border colour')+select('edgeType','Border style',['Solid','Dotted','Dashed'])+range('edgeWidth','Thickness',.5,28,.5)+range('edgeOpacity','Border opacity',0,100)+(outlines[o.geo]?.[o.unit]?.[3]?toggle('inside','Internal boundaries','layers'):'<small>No internal boundaries available</small>')+range('w','Width',30,1800)+range('r','Rotation',-180,180)+range('opacity','Map opacity',0,100)
}
function drawMap(c,o){
 const row=outlines[o.geo]?.[o.unit];if(!row)return Math.max(1,o.w);const [ratio,shape,inside]=row,d=o.w*ratio
 c.save();c.translate(-o.w/2,-d/2);c.scale(o.w/4096,d/4096)
 if(o.filled){c.fillStyle=o.paint;c.fill(shape,'evenodd')}
 c.globalAlpha*=o.edgeOpacity/100;c.strokeStyle=o.edgeColor
 const w=o.edgeWidth*4096/Math.sqrt(o.w*d)
 c.lineJoin=c.lineCap='round';c.lineWidth=w
 if(o.edgeType==='Dotted')c.setLineDash([.01,w*3]);if(o.edgeType==='Dashed')c.setLineDash([w*4,w*2])
 c.stroke(shape)
 if(o.inside){c.clip(shape,'evenodd');c.lineWidth=w*.45;c.stroke(inside)}
 c.restore();return d
}

// Load the saved vector boundary before any existing map layer is rendered.
async function ensureProjectMaps(layers){for(const o of layers){if(o.kind!=='Map')continue;if(!Number.isFinite(o.w)||o.w<=0||o.w>2000)throw Error('Invalid map width');await loadGeo(o.geo);if(!Object.hasOwn(outlines[o.geo],o.unit))throw Error('Unknown map boundary');o.filled??=false;o.paint??='#258b78';o.edgeColor??='#101820';o.edgeWidth??=4;o.edgeOpacity??=100;o.edgeType??='Solid';o.inside??=false}}

function specialLayouts(){
 p.mixWidth??=40;p.mixPower??=100;p.mixAngle??=0;p.mixPos??=50;p.mixSoft??=80
 return '<div class=chipline>'+['Horizontal','Vertical','Diagonal','Centre','Radial','Soft edge','Overlay','Custom'].map((k,i)=>B('',k,"chooseBlend("+i+")",p.creative==='Mix'&&p.mixMode===i?'on':'')).join('')+'</div>'+
 (p.creative==='Mix'?range('mixWidth','Transition width',1,100)+range('mixPower','Blend intensity',0,100)+range('mixSoft','Feather softness',0,100)+range('mixPos','Blend position',15,85)+range('mixAngle','Angle',-180,180)+row(B('shuffle','Swap first two','ix=0;swapImages(1)')+B('rotate-ccw','Reset','chooseBlend(p.mixMode)'))+'<p>Tap a photo below to zoom or reposition it.</p>':'')
}
function chooseBlend(i){change(()=>Object.assign(p,{creative:'Mix',mixMode:i,mixAngle:[0,90,35,0,0,0,0,-30][i],mixWidth:[40,40,40,90,65,70,100,55][i],mixPower:i===6?55:100,mixSoft:i===5?100:78,mixPos:50}))}
function blendPhotos(c){
 const n=p.photos.length,a=p.mixAngle*Math.PI/180,dx=Math.cos(a),dy=Math.sin(a),rad=p.mixMode===4,over=p.mixMode===6
 const extent=Math.abs(dx)*500+Math.abs(dy)*h/2,R=Math.hypot(500,h/2),scale=Math.abs(c.getTransform().a)
 boxes=[]
 function edge(i){return (i/n-.5)*2*extent+(i&&i<n?(p.mixPos-50)/50*extent/n:0)}
 function polygon(lo,hi){
  let pts=[[0,0],[1000,0],[1000,h],[0,h]]
  for(let s of [1,-1]){
   const distance=([x,y])=>s*((x-500)*dx+(y-h/2)*dy-(s>0?lo:hi))
   let out=[]
   pts.forEach((v,j)=>{let u=pts[(j+1)%pts.length],d=distance(v),e=distance(u)
    if(d>=0)out.push(v)
    if((d>=0)!=(e>=0))out.push(v.map((x,k)=>x+(u[k]-x)*d/(d-e)))
   });pts=out
  }
  return pts
 }
 for(let i=0;i<n;i++){
  const mid=edge(i),ramp=extent/n*p.mixWidth/100,lo=i?mid-ramp:-extent,hi=i<n-1?edge(i+1)+ramp:extent
  let path=new Path2D(),points=rad||over?[[0,0],[1000,h]]:polygon(lo,hi)
  const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,d=Math.max(...ys)-y
  if(rad)path.arc(1000*p.mixPos/100,h/2,R*(n-i)/n,0,7)
  else if(over)path.rect(0,0,1000,h)
  else polygon(mid,edge(i+1)).forEach(pt=>path.lineTo(...pt))
  path.closePath();boxes.push([x,y,w,d,path])
  const tmp=document.createElement('canvas');tmp.width=Math.ceil(w*scale);tmp.height=Math.ceil(d*scale)
  const q=tmp.getContext('2d');q.scale(tmp.width/w,tmp.height/d);q.imageSmoothingQuality=c.imageSmoothingQuality
  if(!softPhoto(q,i,0,0,w,d,'Rectangle',0))picture(q,p.photos[i],w,d,'Rectangle',0)
  if(i&&!over){
   const cx=500-x,cy=h/2-y,fw=rad?R/n*p.mixWidth/200:ramp,rr=R*(n-i)/n
   const g=rad?q.createRadialGradient(1000*p.mixPos/100,h/2,rr-fw,1000*p.mixPos/100,h/2,rr+fw):q.createLinearGradient(cx+dx*lo,cy+dy*lo,cx+dx*(mid+ramp),cy+dy*(mid+ramp))
   for(let j=0;j<=32;j++){const t=rad?1-j/32:j/32,b=Math.max(0,Math.min(1,.5+(t-.5)/Math.max(.01,p.mixPower/100))),v=b+(b*b*(3-2*b)-b)*p.mixSoft/100;g.addColorStop(j/32,'rgba(0,0,0,'+v+')')}
   q.globalCompositeOperation='destination-in';q.fillStyle=g;q.fillRect(0,0,w,d)
  }
  c.save()
  if(over&&i)c.globalAlpha=p.mixPower/100
  c.drawImage(tmp,x,y,w,d);c.restore();tmp.width=0
 }
}
const clampAt=(n,a,b)=>Math.min(b,Math.max(a,n))
let barRects={},lineDots=[]
function lineMode(o){return o.captionMode||(o.text.includes('\n')||!o.fitLines?'Manual':'Single')}
function splitCaption(o){
 const t=o.text.replace(/\r?\n/g,' '),i=o.text.indexOf('\n')
 if(lineMode(o)==='Manual')return o
 if(lineMode(o)==='Single')return {...o,text:t,fitLines:true,runs:i>=0&&o.runs?.length===1&&o.runs[0].a===i+1&&o.runs[0].style.color==='#ffe233'?[]:o.runs}
 let mid=i>0?i:[...t.matchAll(/\s/g)].map(x=>x.index).sort((x,y)=>Math.abs(x-t.length/2)-Math.abs(y-t.length/2))[0]
 let parts=[...segment.segment(t)]
 if(mid===undefined&&parts.length>1)mid=parts[Math.floor(parts.length/2)].index
 if(mid==null)return o
 const text=t.slice(0,mid)+'\n'+t.slice(mid+(/\s/.test(t[mid])?1:0))
 return {...o,text,fitLines:true,runs:[{a:0,b:mid,style:{color:o.firstInk||o.color,size:o.firstSize||o.size}},{a:mid+1,b:text.length,style:{color:o.secondInk||'#ffe233',size:o.secondSize||o.size}},...(o.runs||[])]}
}
function rememberBar(o){
 const keys=['autoHeight','barBefore','barAfter','size','font','color','weight','height','bg','autoFit','align','valign','line','pad','firstInk','secondInk','firstSize','secondSize','captionMode','adjustBar','barX','barY']
 try{localStorage['quick'+barKey]=JSON.stringify({...JSON.parse(localStorage['quick'+barKey]||'{}'),...Object.fromEntries(keys.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]))})}catch{}
}
function barOptions(o){
 o.barX??=0;o.barY??=0;o.autoFit??=true;o.freeBarText??=false;o.blankBar??=false;o.barScaleX??=100;o.barScaleY??=100
 const mode=lineMode(o)
 let inner=''
 if(mode==='Two lines'){
  o.firstInk??=o.color;o.secondInk??='#ffe233';o.firstSize??=o.size;o.secondSize??=o.size
  inner=D('Line colours & sizes',colorRow('firstInk','First line')+range('firstSize','First size',1,500)+colorRow('secondInk','Second line')+range('secondSize','Second size',1,500)+range('line','Line spacing',.8,2.5,.05))
 }
 return row(['Single','Two lines','Manual'].map(v=>B('',v,"set('captionMode','"+v+"',true)",mode===v?'on':'')).join(''))+
 row(B('','Adjust on screen · '+(o.adjustBar?'On':'Off'),"set('adjustBar',!O().adjustBar,true)",o.adjustBar?'on':'')+B('','Auto fit · '+(o.autoFit?'On':'Off'),"set('autoFit',!O().autoFit,true)",o.autoFit?'on':''))+
 fixedUI()+row(toggle('freeBarText','Free position','move')+toggle('blankBar','Keep empty bar','eye'))+'<small id=actualSize></small>'+inner+D('Text position',range('barX','Horizontal',-1000,1000)+range('barY','Vertical',-Math.max(1000,Math.ceil(h+Y)),Math.max(1000,Math.ceil(h+Y)))+range('barScaleX','Horizontal scale (%)',25,200)+range('barScaleY','Vertical scale (%)',25,200)+B('rotate-ccw','Reset position',"change(()=>Object.assign(O(),{barX:0,barY:0,barScaleX:100,barScaleY:100,align:'center',valign:'Center'}))",'wide'))
}
function captionDraw(c,source,H,margin,centerY){
 if(!source.text)return
 let o=splitCaption(source)
 const before=source.barBefore||0,after=source.barAfter||0
 const shift=(before-after)/2;H=Math.max(1,H-before-after);c.translate(0,shift)
 let [,m,wide]=lettering(c,o,true,true)
 const sx=(source.barScaleX||100)/100,sy=(source.barScaleY||100)/100,free=!!source.freeBarText
 const s=source.autoFit===false?1:Math.max(.001,Math.min(1,(1000-2*margin)/Math.max(1,wide*sx),free?1:(H-2*margin)/Math.max(1,m*sy)))
 let ws=wide*s*sx,hs=m*s*sy,dx=Math.max(0,(1000-2*margin-ws)/2),dy=Math.max(0,(H-2*margin-hs)/2)
 let ax=o.align==='left'||o.align==='justify'?-1:o.align==='right'?1:0,ay=o.valign==='Top'?-1:o.valign==='Bottom'?1:0
 let x=ax*dx+(o.barX||0),y=ay*dy+(o.barY||0);if(!free){x=clampAt(x,-dx,dx);y=clampAt(y,-dy,dy)}
 c.save();c.translate(x-ax*(1000-wide)*s*sx/2,y);c.scale(s*sx,s*sy);lettering(c,o,true);c.restore()
 if(c!==ctx)return
 const key=source===p.top?'top':'bottom',handleX=clampAt(500+x+ws/2,24,976),handleY=free?y+hs/2:Math.min(H/2-16,y+hs/2),cy=centerY+shift-Y
 barRects[key]={dx,dy,ax,ay,x,y,H:H+before+after,free,ws,hs,cx:500+x,cy:cy+y,handleX,handleY:cy+handleY}
 if(tab!=='Bars'||key!==barKey)return
 let label=$('actualSize')
 if(label)label.textContent='Fitted size '+(lineMode(o)==='Two lines'?[o.firstSize||o.size,o.secondSize||o.size]:[o.size]).map(v=>Math.round(v*s)).join(' / ')+(s===1&&(wide*sx>1000||(!free&&m*sy>H))?' · May clip':'')
 if(!o.adjustBar||o.locked||o.fixedPos||clean||!pref("handles"))return
 c.strokeStyle='#5de2c8';c.lineWidth=3;c.strokeRect(x-ws/2,y-hs/2,ws,hs)
 if(!free&&Math.abs(x)<5)c.fillStyle='#5de2c8',c.fillRect(-1,-H/2,2,H)
 c.beginPath();c.arc(handleX-500,handleY,24,0,7);c.fillStyle='#17645a';c.fill();c.stroke()
 c.fillStyle='white';c.font='bold 28px sans-serif';c.textAlign='center';c.fillText('↘',handleX-500,handleY+9)
}
function hitBarText(x,y){
 if(tab!=='Bars')return null;for(const key of [barKey,barKey==='top'?'bottom':'top']){const b=barRects[key],o=p[key];if(b&&o.adjustBar&&!o.locked&&!o.fixedPos&&((Math.abs(x-b.cx)<b.ws/2+18&&Math.abs(y-b.cy)<b.hs/2+18)||(key===barKey&&Math.hypot(x-b.handleX,y-b.handleY)<43)))return key}return null
}
function onBar(e,x,y,key=y<0?'top':'bottom'){
 const o=p[key];if(tab!=='Bars'||barKey!==key){ensureSheet();barKey=key;go('Bars')}
 const b=barRects[key];if(!b||!o.adjustBar||o.locked||o.fixedPos){$('words')?.select();return}
 drag={x,y,f:o,barBox:b,sizing:Math.hypot(x-b.handleX,y-b.handleY)<43,start:o.size,first:o.firstSize||o.size,second:o.secondSize||o.size}
 C.setPointerCapture(e.pointerId)
}
function sizeCaption(f,ratio){
 for(const [key,v] of [['size',drag.start],['firstSize',drag.first],['secondSize',drag.second]])if(f[key]!=null)f[key]=clampAt(Math.round(v*ratio),1,500)
}
function lineTools(o){
 o.curve??=0;o.padX??=o.pad;o.padY??=o.pad
 return D('Text lines & curve',row(B('','Move lines · '+(o.lineMove?'On':'Off'),"set('lineMove',!O().lineMove,true)",o.lineMove?'on':'')+B('','Reset lines',"change(()=>O().offsets=[])"))+
 '<p>Drag a numbered handle to position that line.</p>'+row(B('','Up',"set('curve',-45,true)")+B('','Straight',"change(()=>{O().curve=0;if(['Arc','Circle'].includes(O().effect))O().effect='Plain'})")+B('','Down',"set('curve',45,true)"))+range('curve','Curve intensity',-100,100))
}
function moveLine(c,o,i,x,y,word=false){
 const m=c.getTransform(),px=1000/C.width
 const u=clampAt((m.a*x+m.c*y+m.e)*px,32,968),v=clampAt((m.b*x+m.d*y+m.f)*px-Y,32,h-32)
 let left=u;while(lineDots.some(d=>Math.hypot(left-d.u,v-d.v)<58)&&left<906)left+=62;lineDots.push({u:left,v,i,m,word})
}
function markLines(c){
 c.save();c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.font='bold 31px sans-serif'
 for(const {u,v,i} of lineDots){
 c.beginPath();c.arc(u,v,28,0,7);c.fillStyle='#16675c';c.fill();c.strokeStyle='white';c.lineWidth=3;c.stroke();c.fillStyle='white';c.fillText(String(i+1),u,v)
 }
 c.restore()
}
function lineGrab(e,x,y){
 if(clean||!pref('handles')||tab!=='Text'||!L()||L().fixedPos||(!L().lineMove&&!L().moveWords)||L().locked)return false
 const dist=d=>Math.hypot(d.u-x,d.v-y),dot=lineDots.filter(d=>dist(d)<42).sort((a,b)=>dist(a)-dist(b))[0]
 if(!dot)return false
 let [a,b]=(dot.word?L().wordPoints:L().offsets)?.[dot.i]||[0,0]
 drag={x,y,f:L(),dot,a,b};C.setPointerCapture(e.pointerId);return true
}
