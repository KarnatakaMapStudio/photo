/* Smart Templates: self-contained editor and original-resolution renderer. */
window.__smartTemplateEditor=(()=>{
const kinds=Array.from({length:6},(_,i)=>"Template "+(i+1)), labels=Array(6).fill("Photo"), defaultsChannels=['Example 1','Example 2','Example 3','Example 4'], defaultsColors=['#ad79ed','#e7b83e','#ef5350','#f49240'];
const stMetallic={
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
Object.assign(stMetallic,{"Royal gold":["#70400d","#c69a35","#fff2b9","#a36b17"],"Champagne gold":["#94744b","#e9d4ac","#fff9e2","#cdb387"],"Copper":["#63301b","#b86c3e","#ffcfa5","#89401d"],"Bronze":["#5c391c","#c48b48","#f4d3a3","#825525"],"Metallic green":["#124630","#259c73","#d9ffe6","#176449"],"Metallic purple":["#402664","#9368c1","#f1dfff","#6e3c9a"]});
Object.assign(stMetallic,{
 'Gold polished':['#7b460c','#d8ac42','#fff7cc','#f6d67b','#a36c18','#fff1b5','#c28c30'],
 'Gold matte':['#9b7736','#c7a75c','#e3cb8c','#d1b573','#a17c3d'],
 'Gold brushed':['#8c5919','#d6ae54','#e8ca79','#bd9140','#f6d990','#9a651e'],
 'Antique gold':['#6a451f','#b78f48','#e8ca87','#9b733d','#d0af67'],
 'Black gold':['#30251a','#c79d46','#f8e5a2','#806025','#dfbc69'],
 'Silver shine':['#475363','#b6c1ca','#ffffff','#97a6b7','#e4edf4','#75808d'],
 'Silver matte':['#888f9a','#c8ccd3','#f0f2f5','#a1a6b0'],
 'Silver brushed':['#697480','#aab6c3','#e3e9ee','#acb5c0','#d8e4ec','#82919c'],
 'Platinum shine':['#626a7c','#b6c1d0','#ffffff','#c2c7d5','#f2f5ff','#959baa'],
 'Platinum matte':['#9ba1ad','#d3d8e3','#f5f6f9','#b0b7c2'],
 'Platinum brushed':['#7c8596','#cbd1dd','#e4e8ef','#adb7c9','#f6f8fb','#a0a8b6'],
 'Pearl white':['#abb7c5','#fafcff','#e0e6ee','#ffffff','#bcc5d0'],
 'Emerald chrome':['#104c3a','#63c6a0','#e3fff0','#368c68','#9be8c3'],
 'Sapphire chrome':['#163a75','#5b9ed5','#e3f4ff','#2b68af','#98c7f7'],
 'Ruby chrome':['#74213b','#d87889','#ffe1e5','#a33053','#f4acb3'],
 'Rose gold polished':['#954b40','#efbfa6','#fff0df','#b77366','#ffe0cf'],
 'Copper polished':['#63331c','#b56e40','#ffdec0','#9e572d','#e2a87b'],
 'Bronze polished':['#5d432b','#b28b56','#f3d5a1','#8b6436','#d4b185'],
 'Metallic multicolor':['#6b559b','#b8c8ee','#f6e6b2','#e5a6ae','#83bdb8','#cfe6fb']
});
function stGradient(c,colors,w,h,angle,radial,cx=0,cy=0,shine=50){
 let a=angle*Math.PI/180,x=Math.cos(a),y=Math.sin(a),d=Math.max(1,(Math.abs(w*x)+Math.abs(h*y))/2)
 let g=radial?c.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h,2)/2):c.createLinearGradient(cx-d*x,cy-d*y,cx+d*x,cy+d*y)
 colors.forEach((v,i)=>g.addColorStop(Math.pow(i/(colors.length-1),Math.pow(2,(shine-50)/40)),v));return g
}
function stTextBack(c,o,W,H){
 let k=o.design||'Rounded';if(!o.alpha||k=='None')return
 c.save();c.globalAlpha*=o.alpha/100;let w=W/2,h=H/2,r=Math.min(h*.5,w*.3,30)
 c.fillStyle=k=='Gradient'||o.bgGrad?stGradient(c,hexOK(o.bgMid)?[o.bg,o.bgMid,o.bgEnd]:[o.bg,o.bgEnd],W,H,o.bgAngle??0,o.bgRadial??false):o.bg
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
 else c.roundRect(-w,-h,W,H,k=='Pill'?h:k=='Rounded'?o.round:0)
 c.closePath();c.fill();if(k=='Neon'||k=='Glass')c.stroke()
 if(k=='Bubble'){c.beginPath();poly([[-w*.6,h-1],[-w*.7,h+r],[-w*.3,h-1]]);c.fill()}
 if(k=='Ribbon'){c.fillStyle=o.bgEnd;c.fillRect(-w,h-5,W,5)}
 if(k=='Floral')for(let x of [-w,w])motif(c,'Flower',x,0,r,o.bgEnd,o.color,0)
 c.restore()
}



const stLooks=[...new Set(['Plain','Embossed','Debossed',...looks,...Object.keys(stMetallic)])];
const shapeDefs=[['Rectangle',[0,0,0,0]],['Soft',[9,9,9,9]],['Rounded',[25,25,25,25]],['Top left',[50,0,0,0]],['Top right',[0,50,0,0]],['Bottom right',[0,0,50,0]],['Bottom left',[0,0,0,50]],['Diagonal A',[0,50,0,50]],['Diagonal B',[50,0,50,0]],['Arch top',[50,50,0,0]],['Arch bottom',[0,0,50,50]],['Left curve',[50,0,0,50]],['Right curve',[0,50,50,0]],['Soft top',[18,18,0,0]],['Soft bottom',[0,0,18,18]],['Leaf',[45,5,45,5]],['Reverse leaf',[5,45,5,45]],['Capsule',[50,50,50,50]],['Oval','oval'],['Diamond','diamond'],['Hexagon','hex'],['Octagon','oct'],['Slanted','slant'],['Reverse slant','rslant'],['Shield','shield'],['Wave','wave'],['Trapezoid','trap'],['Arrow','arrow'],['Ticket','ticket'],['Heart','heart'],['Triangle','triangle'],['Custom',[0,0,0,0]]];
const rowLayouts={1:[1],2:[1,1],3:[1,2],4:[2,2],5:[2,3],6:[2,2,2],7:[2,2,3],8:[3,2,3],9:[3,3,3],10:[3,4,3]};
const el=id=>document.getElementById(id),clone=x=>structuredClone(x),safe=esc, opt=(a,v)=>a.map(x=>'<option '+(String(x)===String(v)?'selected':'')+'>'+safe(x)+'</option>').join(''),ratioMap={'1:1':1,'4:5':.8,'3:4':.75,'9:16':9/16,'16:9':16/9,'4:3':4/3,'3:2':1.5};
const shadow=()=>({enabled:false,color:'#000000',opacity:65,blur:10,x:4,y:6});
const overlayDefault=(target='Photo')=>({enabled:false,type:target==='Value'?'Solid':'Bottom',color:'#000000',end:'#1d3b55',opacity:80,width:100,height:target==='Value'?100:50,x:50,y:target==='Value'?50:75,rotation:0,blur:12,angle:90,reverse:false,power:100,start:0,finish:100,softness:100,strength:80,count:2,middle:'#7794ac'});
const valueDefault=()=>({prefix:'',suffix:'',position:'Inside bottom',gap:5,visible:null,design:'Classic',boxVisible:true,width:65,height:58,fadeEnabled:false,fadeHeight:45,fadeOpacity:85,fadeColor:'#000000'});
const tstyle=(size=30,color='#ffffff')=>({font:'Anek Kannada',size,weight:700,color,gradient:false,end:'#f7cb65',align:'center',opacity:100,stroke:0,strokeColor:'#000000',letter:0,line:1.1,x:0,y:0,bg:false,bgColor:'#14243d',bgOpacity:100,padX:8,padY:4,radius:7,curve:0,fit:false,photoGap:2,placement:'Below photo',italic:false,under:false,strike:false,word:0,gradientAngle:0,gradientStops:2,mid:'#f89949',radial:false,effect:'Plain',shine:50,depth:3,depthColor:'#000000',bgDesign:'Rounded',bgEnd:'#5146dc',bgGrad:false,outer:0,outerColor:'#ffffff',shadow:shadow(),bgShadow:shadow(),rotation:0,sx:100,sy:100,strokeOn:true,outerOn:true,strokeOpacity:100,outerOpacity:100,bgBorder:false,bgBorderColor:'#ffffff',bgBorderWidth:1,bgBorderOpacity:100,bgAngle:90,bgRadial:false,q1:'#ffdd80',q3:'#d78d2e',reverseGradient:false,lineOffsets:[],runs:[],depthAngle:45,glowSize:14,glowColor:'#ffffff'});
const smartThemes=[
 ['Midnight','#162941','#36336d',['#fff3b5','#ffd66b','#e5a331']],
 ['Royal gold','#20190e','#685020',['#fff6c9','#f6cc63','#e6a52d']],
 ['Emerald','#10372c','#235a4a',['#ecfff3','#a1f0c6','#4bd3a1']],
 ['Lavender','#38294f','#9473ad',['#fff1ff','#e1c3ff','#bd94ef']],
 ['Ocean','#0f2b48','#43859a',['#effcff','#a9e1ff','#66c9f1']],
 ['Rose','#572d49','#ac6878',['#fff1f2','#ffc0d0','#f28fac']],
 ['Paper','#f5f2eb','#e5d6c0',['#fff5cb','#f4cf78','#e2a84f']],
 ['Slate','#151e2a','#3a4f65',['#ffffff','#d2e2f2','#9ab4d3']]
];
// Background-only choices; unlike Theme, these never replace the value gradient or photo styles.
const smartBackgrounds=[
 ['Navy','#162941',false],['Dark','#171b22',false],['Forest','#143b34',false],['Plum','#382b45',false],
 ['Onyx','#101216',false],['Graphite','#303741',false],['Deep teal','#0b333f',false],['Midnight','#201c3c',false],
 ['Light','#f6f8fc',true],['Ivory','#f7eee0',true],['Sky','#dcebf6',true],['Lavender','#e9e0f4',true],
 ['Sage','#e0eee3',true],['Sand','#ebdece',true],['Blush','#f4e0e7',true],['Pearl','#edf0f1',true],
 ['Ice','#eaf8ff',true,'#aecfe9'],['Mint glass','#edf9f3',true,'#96cec3'],
 ['Lilac glass','#f7eefc',true,'#c3b3eb'],['Rose glass','#fff0e9',true,'#e8b9ca'],
 ['Smoke glass','#29323e',false,'#10171f'],['Ocean glass','#23546e',false,'#102737'],
 ['Jade glass','#225748',false,'#102e2b'],['Amethyst','#4d3965',false,'#201a39'],
 ['Obsidian','#090c12',false],['Ink blue','#0e1b33',false],['Steel','#263649',false],['Night sky','#182146',false],
 ['Deep ocean','#0c2536',false],['Petrol','#15343b',false],['Evergreen','#152d24',false],['Olive night','#313b24',false],
 ['Wine','#412333',false],['Burgundy','#351c27',false],['Cocoa','#35271f',false],['Espresso','#2b201a',false],
 ['Aubergine','#2c213b',false],['Indigo','#28274c',false],['Storm','#303848',false],['Charcoal','#25272a',false],
 ['Midnight blue','#102038',false,'#283b68','Gradient'],['Black gold','#101318',false,'#574323','Gradient'],
 ['Deep emerald','#102e28',false,'#285c4d','Gradient'],['Night violet','#1b1630',false,'#563b72','Gradient'],
 ['Ocean night','#0b2132',false,'#23546a','Gradient'],['Red wine','#2e1223',false,'#62364c','Gradient'],
 ['Graphite fade','#11161e',false,'#3c4b59','Gradient'],['Dark teal','#10262d',false,'#235a59','Gradient'],
 ['Copper dusk','#211a19',false,'#6a4334','Gradient'],['Royal indigo','#151b39',false,'#373e83','Gradient'],
 ['Pine shade','#101f1c',false,'#364d35','Gradient'],['Twilight','#19172d',false,'#3b4168','Gradient']
];
const smartImageBackgrounds=[
 ['Midnight studio','studio-0.jpg',false,'#152333'],
 ['Charcoal studio','studio-1.jpg',false,'#292a2d'],
 ['Forest studio','studio-2.jpg',false,'#203b35'],
 ['Mocha backdrop','studio-3.jpg',false,'#483d32'],
 ['Slate backdrop','studio-4.jpg',false,'#3b5265'],
 ['Ivory backdrop','studio-5.jpg',true,'#d2c6b8'],
 ['Charcoal spotlight','texture-0.jpg',false,'#25282c'],
 ['Frosted midnight','texture-1.jpg',false,'#162637'],
 ['Olive linen','texture-2.jpg',false,'#282d23'],
 ['Stone plaster','texture-3.jpg',false,'#68635b'],
 ['Graphite velvet','texture-4.jpg',false,'#24262b'],
 ['Ivory paper','texture-5.jpg',true,'#ded8c9']
];
function chooseSmartBackgroundImage(index){
 const p=smartImageBackgrounds[index];if(!p)return;
 state.bgMode='Photo';state.bgImage='smart-bg/'+p[1];state.bg=p[3];Object.assign(state,{bgOpacity:100,bgBrightness:100,bgContrast:100,bgBlur:0,bgZoom:1,bgX:0,bgY:0,bgFit:'Fill',tint:'None'});bgPresetPage='Images';
 // Keep custom text colors unchanged; only adjust the original neutral defaults to keep contrast.
 const neutral=new Set(['#ffffff','#cddbeb','#bcd2eb','#162941','#273849','#53677a']);
 for(const [role,o] of Object.entries(state.text)){
  if(!['title','subtitle','name','time','channel','date','legend','watermark'].includes(role)||o.bg||o.gradient||o.effect!=='Plain'||!neutral.has(String(o.color).toLowerCase()))continue;
  o.color=p[2]?(['subtitle','channel'].includes(role)?'#53677a':'#273849'):(role==='subtitle'?'#cddbeb':role==='channel'?'#bcd2eb':'#ffffff')
 }
}
let bgPresetPage='Dark';
const backgroundGroup=p=>p[4]==='Gradient'?'Gradients':p[3]?'Glass':p[2]?'Light':'Dark';
function applyBackgroundPreset(index){
 const preset=smartBackgrounds[index];if(!preset)return;
 const [,bg,light,end]=preset;
 state.bgMode=end?(preset[4]||'Glass'):'Solid';state.bg=bg;
 if(end){state.bgEnd=end;state.bgAngle=115;if(state.bgMode==='Glass'){state.glassStrength=65;state.glassPreset=index}}
 bgPresetPage=backgroundGroup(preset);
 // Adapt standard neutral labels while retaining custom colors, fills, and effects.
 const neutral=new Set(['#ffffff','#cddbeb','#bcd2eb','#162941','#273849','#53677a']);
 for(const [r,o] of Object.entries(state.text)){
  if(!['title','subtitle','name','time','channel','date','legend','watermark'].includes(r)||o.bg||o.gradient||o.effect!=='Plain'||!neutral.has(String(o.color).toLowerCase()))continue;
  o.color=light?(['subtitle','channel'].includes(r)?'#53677a':'#273849'):(r==='subtitle'?'#cddbeb':r==='channel'?'#bcd2eb':'#ffffff');
 }
}
function backgroundGallery(s){
 const activeGroup=smartBackgrounds.find(p=>s.bg===p[1]&&(p[3]?s.bgMode===(p[4]||'Glass')&&s.bgEnd===p[3]:s.bgMode==='Solid'));
 return '<h3 class=stBgHeading>Background presets</h3><div class=stBgCategories>'+['Dark','Light','Glass','Gradients','Images'].map(g=>button(g,'bgPresetPage:'+g,g===bgPresetPage?'active':'')).join('')+'</div><div class=stBgGrid>'+(bgPresetPage==='Images'?smartImageBackgrounds.map(([name,url],i)=>{const active=s.bgMode==='Photo'&&s.bgImage==='smart-bg/'+url;return '<button class="stBgPreset '+(active?'active':'')+'" aria-label="'+safe(name)+'" aria-pressed="'+active+'" data-act="bgImagePreset:'+i+'"><span class=stBgSample style="background-image:url(smart-bg/'+url+');background-size:cover;background-position:center"></span><span>'+safe(name)+'</span></button>'}).join(''):smartBackgrounds.map((p,i)=>{
  const [name,bg,light,end,mode]=p;
  if(backgroundGroup(p)!==bgPresetPage)return '';
  const active=activeGroup===p,fill=end?(mode==='Gradient'?'':'radial-gradient(ellipse at 19% 16%,#ffffff38,transparent 76%),radial-gradient(ellipse at 90% 83%,#ffffff14,transparent 70%),')+'linear-gradient(115deg,'+bg+','+end+')':bg;
  return '<button class="stBgPreset '+(active?'active':'')+'" aria-label="'+safe(name)+'" aria-pressed="'+active+'" data-act="bgPreset:'+i+'"><span class=stBgSample style="background:'+fill+';color:'+(light?'#273849':'#ffffff')+'">Aa</span><span>'+safe(name)+'</span></button>';
 }).join(''))+'</div>';
}
// Low-cost soft highlights, painted directly into the poster for identical preview and export.
function paintGlass(c,s,w,h){
 const a=Math.max(0,Math.min(100,s.glassStrength??65))/100;
 for(const [x,y,r,alpha] of [[.18,.15,.82,.40],[.92,.87,.66,.16]]){
  const g=c.createRadialGradient(w*x,h*y,0,w*x,h*y,Math.max(w,h)*r);
  g.addColorStop(0,'rgba(255,255,255,'+(a*alpha)+')');g.addColorStop(.45,'rgba(255,255,255,'+(a*alpha*.42)+')');g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 }
}
function valueGradient(colors=smartThemes[0][3]){return {gradient:true,gradientStops:3,color:colors[0],mid:colors[1],end:colors[2],gradientAngle:90,radial:false,reverseGradient:false,effect:'Plain'}}
function applyTheme(a,b){const preset=smartThemes.find(t=>t[1]===a&&t[2]===b);if(!preset)return;state.bgMode='Gradient';state.bg=a;state.bgEnd=b;if(state.adaptive)for(const [r,o] of Object.entries(state.text)){
 if(!['rating','rank','customText'].includes(r)&&!o.bg&&!o.gradient&&['#ffffff','#cddbeb','#bcd2eb','#162941'].includes(o.color))o.color=a==='#f5f2eb'?'#162941':'#ffffff'
}let g=valueGradient(preset[3]);Object.assign(state.text.rating,g);for(const it of state.items){const over=it.text?.rating;if(over)for(const k of Object.keys(g))delete over[k]}}
const shapeStyle=()=>({shape:'Rounded',corners:[14,14,14,14],linked:false,flipX:false,flipY:false,borderType:'Solid',borderColor:'#ffffff',borderEnd:'#e2b45b',borderWidth:2,borderOpacity:100,placeholderColor:'#526975',borderEnabled:true,visible:true,shadow:shadow()});
let state=null,tool='Layout',selected=0,scope='All',role='title',shadowTarget='Photo',overlayTarget='Photo',fontView=false,paintView=null,photoMode='Crop',frame=0,cache=new Map(),hits=[],drag=null,dbp=null,undo=[],redo=[],autosave=0,dirtySmart=false,hasSaved=false,renderingPreview=false,previewScaleX=1,previewScaleY=1,textHits=[],scrubbing=false,homeWasAll=false,reorderMode=false,showFloat=false,alignGuideX=false,alignGuideY=false;
const barDefaults=()=>({enabled:false,height:64,color:'#e1be72',end:'#a46b28',gradient:false,angle:0,opacity:100,inside:true,border:false,borderColor:'#ffffff',borderWidth:2,shadow:shadow()});
const barRoles={Top:'topBarText',Bottom:'bottomBarText'};
let barPage='Bottom';
function normalizeBars(saved){
 const bars={Top:barDefaults(),Bottom:barDefaults()};
 if(saved?.bars){for(const side of ['Top','Bottom'])bars[side]={...bars[side],...saved.bars[side],shadow:{...shadow(),...saved.bars[side]?.shadow}}}
 else if(saved){let side=saved.barPos==='Top'?'Top':'Bottom';bars[side]={...bars[side],enabled:!!saved.showBar,height:saved.barHeight??10,color:saved.barColor||'#e1be72',end:saved.barEnd||'#a46b28',gradient:!!saved.barGradient,angle:saved.barAngle??0,opacity:saved.barOpacity??100,inside:saved.kind===0?true:saved.barInside!==false}}
 return bars;
}
const activeBar=()=>state.bars[barPage];
const barPaths={showBar:'enabled',barHeight:'height',barColor:'color',barEnd:'end',barGradient:'gradient',barAngle:'angle',barOpacity:'opacity',barInside:'inside',barBorder:'border',barBorderColor:'borderColor',barBorderWidth:'borderWidth'};
function sampleTime(i){let t=(19*60+i*30)%1440;return (Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+(t>=720?' PM':' AM')}
function rankFor(i){return String(state.items[i]?.rank||'#'+(i+1))}
function item(i,k){return {id:crypto.randomUUID(),name:'',time:sampleTime(i),rating:'Value '+(i+1),channel:defaultsChannels[i%4],date:'',photo:'',zoom:1,dx:0,dy:0,visual:{},text:{},valueSettings:{},channelSettings:{},overlays:{}}}
function freshSmart(k){let n=k===2?10:k===0?5:k===1?9:6;return {id:crypto.randomUUID(),kind:k,title:'Your Title',subtitle:'Your Subtitle',customText:'Custom text',watermark:'Your Name',showCustomText:false,showWatermark:false,topBarText:'',bottomBarText:'',showTopBarText:false,showBottomBarText:false,bars:normalizeBars(),configuredText:['title','subtitle','rating','time',...(k===1||k===3?['legend']:[]),...(k===4||k===5?['channel']:[]),...(k===2?['rank']:[])],showBar:false,barColor:'#e1be72',barEnd:'#a46b28',barGradient:false,barOpacity:100,barHeight:10,barPos:'Bottom',barInside:true,legendVisible:{},legendBoxW:16,legendBoxH:16,legendBoxRadius:2,legendItemGap:12,legendLayout:'Horizontal',legendAlign:'center',outerEnabled:false,outerEnhanced:true,outerInset:0,outerX:0,outerY:0,outerScaleX:100,outerScaleY:100,outerRadius:0,outerGap:8,name:kinds[k],ratio:'1:1',items:Array.from({length:n},(_,i)=>item(i,k)),bgMode:'Solid',bg:'#162941',bgEnd:'#36336d',bgImage:'',bgAngle:90,adaptive:true,protect:true,alignRows:true,safeMargins:true,equalGaps:true,density:"Balanced",padX:46,padY:40,gapX:26,gapY:26,columns:0,headingHeight:110,titleSubtitleGap:14,headerPhotoGap:24,showTitle:true,showSubtitle:true,showName:false,showTime:true,showRating:true,showChannel:k===4||k===5,showDate:false,showRank:k===2,showLegend:k===1||k===3,showGroupHeading:true,channelBorder:k===1||k===3,channelColors:Object.fromEntries(defaultsChannels.map((c,i)=>[c,defaultsColors[i]])),start:'19:00',interval:30,autoTime:false,timeFormat:'12-hour (AM/PM)',ratingFormat:'Custom',ratingPosition:'Inside',ratingShade:false,valueSettings:{...valueDefault(),gap:12,height:50,width:69},channelSettings:{position:'Below photo',gap:2,visible:null},overlays:{Photo:{...overlayDefault(),enabled:true,height:40,y:80},Value:overlayDefault('Value')},legendGap:4,shadeColor:'#000000',shadeOpacity:90,legendPos:'Bottom',logo:'',showLogo:true,logoSize:75,logoPos:'Left',outerWidth:0,outerColor:'#ffffff',outerEnd:'#f1cd67',outerType:'Solid',outerOpacity:100,outerShadow:shadow(),visual:{...shapeStyle(),shape:'Soft',shadow:{...shadow(),enabled:true,x:0,y:3,blur:6,opacity:23}},text:{title:tstyle(54),subtitle:tstyle(26,'#cddbeb'),name:tstyle(30),time:{...tstyle(28),photoGap:10,weight:600},rating:{...tstyle(34),...valueGradient()},channel:tstyle(21,'#bcd2eb'),date:tstyle(24),rank:tstyle(32,'#ffd461'),legend:tstyle(20),customText:{...tstyle(32),x:0,y:0},watermark:{...tstyle(22),opacity:45,align:'right'},topBarText:tstyle(30,'#242629'),bottomBarText:tstyle(30,'#242629')},sort:'Manual'} }
const getFontList=()=>[...new Set([...fonts,...Object.keys(savedFonts),...Object.keys(custom)])];
function dbOpen(){return dbp??=new Promise((ok,no)=>{let r=indexedDB.open('KPSSmartTemplates',1);r.onupgradeneeded=()=>r.result.createObjectStore('templates',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=no})}
async function dbOp(method,...args){let d=await dbOpen();return new Promise((ok,no)=>{let tx=d.transaction('templates',method==='getAll'?'readonly':'readwrite'),r=tx.objectStore('templates')[method](...args);tx.oncomplete=()=>ok(r.result);tx.onerror=()=>no(tx.error)})}
async function store(manual=false){if(!state||(!dirtySmart&&!manual))return true;let id=state.id;dirtySmart=false;try{await dbOp('put',{...backupData(state),updated:Date.now()});if(state?.id===id)hasSaved=true;if(manual)msg('Project saved on this device');return true}catch{if(state?.id===id)dirtySmart=true;msg('Save failed. Export a project backup.');return false}}
function rememberSmartStyle(){if(!state||!smartPref('reuse')||tool!=='Text'||!role)return;try{const old=JSON.parse(localStorage.kpsSmartLastStyles||'{}'),o=currentText(),keys=['font','size','weight','color','gradient','end','mid','gradientAngle','gradientStops','radial','opacity','stroke','strokeColor','strokeOn','strokeOpacity','italic','under','strike','letter','line','word','bg','bgColor','bgOpacity','bgEnd','bgGrad','bgDesign','padX','padY','radius','effect','shadow','bgShadow','outer','outerColor','outerOn','outerOpacity'];old[role]=Object.fromEntries(keys.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));localStorage.kpsSmartLastStyles=JSON.stringify(old)}catch{}}
function later(){clearTimeout(autosave);autosave=setTimeout(()=>{if(!scrubbing&&!drag){rememberSmartStyle();store()}else later()},1200)}
function remember(){if(!state)return;dirtySmart=true;undo.push(clone(state));if(undo.length>20)undo.shift();redo=[]}
function change(fn,refresh=true){remember();fn();if(refresh)panel();schedule();later()}
function history(back){let from=back?undo:redo,to=back?redo:undo;if(!from.length)return;to.push(state);state=from.pop();dirtySmart=true;selected=Math.min(selected,state.items.length-1);panel();schedule();later()}
function shapePath(w,h,v){let p=new Path2D(),d=shapeDefs.find(x=>x[0]===v.shape)?.[1]??shapeDefs[0][1];if(v.shape==='Custom')d=v.corners;
if(Array.isArray(d)){let r=d.map(a=>Math.min(w,h)*a/100);if(v.flipX)r=[r[1],r[0],r[3],r[2]];if(v.flipY)r=[r[3],r[2],r[1],r[0]];p.roundRect(0,0,w,h,r);return p}
let pts={diamond:[[.5,0],[1,.5],[.5,1],[0,.5]],hex:[[.2,0],[.8,0],[1,.5],[.8,1],[.2,1],[0,.5]],oct:[[.18,0],[.82,0],[1,.18],[1,.82],[.82,1],[.18,1],[0,.82],[0,.18]],slant:[[.13,0],[1,0],[.87,1],[0,1]],rslant:[[0,0],[.87,0],[1,1],[.13,1]],trap:[[.16,0],[.84,0],[1,1],[0,1]],arrow:[[0,0],[.75,0],[1,.5],[.75,1],[0,1],[.16,.5]],triangle:[[.5,0],[1,1],[0,1]]}[d];
let X=x=>(v.flipX?1-x:x)*w,Y=y=>(v.flipY?1-y:y)*h;
if(pts){pts.forEach(([x,y],i)=>i?p.lineTo(X(x),Y(y)):p.moveTo(X(x),Y(y)));p.closePath()}
else if(d==='oval')p.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);
else if(d==='shield'){p.moveTo(X(0),Y(0));p.lineTo(X(1),Y(0));p.lineTo(X(1),Y(.58));p.quadraticCurveTo(X(.95),Y(.8),X(.5),Y(1));p.quadraticCurveTo(X(.05),Y(.8),X(0),Y(.58));p.closePath()}
else if(d==='wave'){p.moveTo(X(0),Y(0));p.lineTo(X(1),Y(0));p.lineTo(X(1),Y(.81));p.bezierCurveTo(X(.7),Y(1.12),X(.3),Y(.65),X(0),Y(.92));p.closePath()}
else if(d==='ticket'){p.moveTo(X(0),Y(0));p.lineTo(X(1),Y(0));p.lineTo(X(1),Y(.35));p.quadraticCurveTo(X(.73),Y(.5),X(1),Y(.65));p.lineTo(X(1),Y(1));p.lineTo(X(0),Y(1));p.lineTo(X(0),Y(.65));p.quadraticCurveTo(X(.27),Y(.5),X(0),Y(.35));p.closePath()}
else if(d==='heart'){p.moveTo(X(.5),Y(1));p.bezierCurveTo(X(-.13),Y(.56),X(-.14),Y(0),X(.26),Y(.02));p.quadraticCurveTo(X(.43),Y(.02),X(.5),Y(.25));p.quadraticCurveTo(X(.57),Y(.02),X(.74),Y(.02));p.bezierCurveTo(X(1.14),Y(0),X(1.13),Y(.56),X(.5),Y(1));p.closePath()}
else p.rect(0,0,w,h);return p}
function rgba(hex,a){return /^#[0-9a-f]{6}$/i.test(hex)?hex+Math.round(Math.max(0,Math.min(100,a))*2.55).toString(16).padStart(2,'0'):'#00000000'}
function shade(c,s){if(!s?.enabled)return;c.shadowColor=rgba(s.color,s.opacity);let z=Math.abs(c.getTransform().a);c.shadowBlur=s.blur*z;c.shadowOffsetX=s.x*z;c.shadowOffsetY=s.y*z}
function grad(c,a,b,w,h,angle=90){let r=angle*Math.PI/180,x=Math.cos(r)*w/2,y=Math.sin(r)*h/2,g=c.createLinearGradient(w/2-x,h/2-y,w/2+x,h/2+y);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function visual(i){let over=state.items[i]?.visual||{};return {...shapeStyle(),...state.visual,...over,shadow:{...shadow(),...state.visual.shadow,...over.shadow}}}
function borderColor(i){let v=visual(i),it=state.items[i];return it.visual.borderColor??(state.channelBorder?(state.channelColors[it.channel]||v.borderColor):v.borderColor)}
function ts(r,i){let base={...tstyle(),...state.text[r]},over=i!=null?state.items[i]?.text?.[r]||{}:{};return {...base,...over,shadow:{...shadow(),...base.shadow,...over.shadow},bgShadow:{...shadow(),...base.bgShadow,...over.bgShadow}}}
function time(i){if(!state.autoTime)return state.items[i].time;let [h,m]=state.start.split(':').map(Number),interval=state.interval;if(state.endTime&&state.items.length>1){let [a,b]=state.endTime.split(':').map(Number),diff=(a*60+b-h*60-m+1440)%1440;if(diff>0)interval=diff/(state.items.length-1)}let t=((h*60+m+Math.round(i*interval))%1440+1440)%1440;if(state.timeFormat==='24-hour')return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');return (Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+(state.timeFormat==='12-hour (no AM/PM)'?'':t>=720?' PM':' AM')}
function rowPlan(){if(state.kind===3){let g=new Map();state.items.forEach((it,i)=>{let ch=it.channel||'Other';if(!g.has(ch))g.set(ch,[]);g.get(ch).push(i)});return [...g].flatMap(([channel,list])=>{let a=[];for(let i=0;i<list.length;i+=(state.columns||4))a.push({channel:state.showGroupHeading===false?'':channel,indices:list.slice(i,i+(state.columns||4))});return a})}let i=0;return rows().map(n=>({indices:Array.from({length:n},()=>i++)}))}
function rows(){let n=state.items.length;if(state.adaptive&&n<=10&&!state.columns){
 const aspect=ratioMap[state.ratio]||1
 if(aspect<.7)return ({3:[1,1,1],7:[2,2,3],8:[2,2,2,2],10:[2,2,2,2,2]})[n]||rowLayouts[n]
 if(aspect>1.2)return ({2:[2],3:[3],5:[2,3],6:[3,3],7:[3,4],8:[4,4],9:[4,5],10:[5,5]})[n]||rowLayouts[n]
 return ({2:[2],6:[3,3],7:[2,3,2]})[n]||rowLayouts[n]
}if(state.kind===0&&!state.columns)return rowLayouts[n];if(state.columns){let a=[];for(let j=0;j<n;j+=state.columns)a.push(Math.min(state.columns,n-j));return a}if(n<=9)return rowLayouts[n];let a=[],cols=n===10?2:3;for(let j=0;j<n;j+=cols)a.push(Math.min(cols,n-j));return a}
function imgFor(src,preview){if(!src)return null;let e=cache.get(src);if(!e){const im=new Image();e={im,small:null,thumb:''};cache.set(src,e);im.onload=()=>{if(im.width>1200||im.height>1200){let t=document.createElement('canvas'),s=1200/Math.max(im.width,im.height);t.width=Math.round(im.width*s);t.height=Math.round(im.height*s);t.getContext('2d').drawImage(im,0,0,t.width,t.height);e.small=t}let thumb=document.createElement('canvas');thumb.width=104;thumb.height=78;cover(thumb.getContext('2d'),e.small||im,104,78);e.thumb=thumb.toDataURL('image/jpeg',.76);refreshSmartPhotoPreviews();schedule()};im.src=src}return preview?(e.small||e.im):e.im}
function cover(c,im,w,h,z=1,dx=0,dy=0){if(!im?.width||!im?.height)return false;let a=Math.max(w/im.width,h/im.height)*z,W=im.width*a,H=im.height*a;c.drawImage(im,(w-W)/2+dx*(W-w)/2,(h-H)/2+dy*(H-h)/2,W,H);return true}
const roleNames={title:'Title',subtitle:'Subtitle',name:'Photo name',time:'Time',rating:'Value',channel:'Category label',date:'Date',rank:'Rank',legend:'Legend',customText:'Custom text',watermark:'Watermark',topBarText:'Top bar text',bottomBarText:'Bottom bar text'};
function textStyle(r,i){return {...tstyle(),...ts(r,i)}}
function textHeight(r,i,value){if(value===null||value===undefined||value==='')return 0;let o=textStyle(r,i);return Math.max(12,o.size*o.line*String(value).split('\n').length+(o.bg?o.padY*2:0)+o.stroke*2)}
function text(c,str,r,x,y,w,maxH,i,override){if(str===null||str===undefined||str==='')return;let o={...textStyle(r,i),...override};
if(state?.protect&&!o.freeBarText){
 o.fit=true;
 const bleed=2*((o.stroke||0)+(o.outerOn?o.outer:0)+(o.bg?o.padY:0)+1)
 w=Math.max(8,(w-6)/Math.max(1,o.sx/100)); maxH=Math.max(2,(maxH-bleed)/Math.max(1,o.sy/100))
 o.line=Math.max(o.line,1.24)
}
c.save();c.translate(x+o.x,y+o.y);c.rotate(o.rotation*Math.PI/180);c.scale(o.sx/100,o.sy/100);let size=Math.max(1,Number(o.size)||30);let font=()=>{c.font=(o.italic?'italic ':'')+o.weight+' '+size+'px "'+o.font+'","Anek Kannada",sans-serif';c.letterSpacing=o.letter+'px';c.wordSpacing=o.word+'px'};font();let rawLines=String(str).split('\n'),lines=rawLines.map(t=>legacy(o.font)?ascii(t):t),runIndex=0;let maxW=Math.max(8,w-(o.bg?2*o.padX:0)-2*o.stroke);let wide=Math.max(...lines.map(t=>c.measureText(t).width));if(o.fit&&wide>maxW){size*=maxW/wide;font()}let lh=size*o.line;if(o.fit&&lh*lines.length>maxH){size*=Math.max(1,maxH)/(lh*lines.length);font();lh=size*o.line}wide=Math.max(...lines.map(t=>c.measureText(t).width));let X=o.align==='left'?-w/2+o.padX:o.align==='right'?w/2-o.padX:0;c.textAlign=o.align==='justify'?'center':o.align;c.textBaseline='middle';if(renderingPreview){let m=c.getTransform(),left=o.align==='left'?X:o.align==='right'?X-wide:X-wide/2,halfH=lh*lines.length/2;let box={role:r,i,x:(m.e+m.a*(left-o.padX))/previewScaleX,y:(m.f-m.d*(halfH+o.padY))/previewScaleY,w:Math.max(20,(wide+2*o.padX)*Math.abs(m.a)/previewScaleX),h:Math.max(16,(2*halfH+2*o.padY)*Math.abs(m.d)/previewScaleY)};textHits.push(box)}
if(o.bg&&o.bgDesign!=='None'){c.save();let center=o.align==='left'?X+wide/2:o.align==='right'?X-wide/2:X;c.translate(center,0);shade(c,o.bgShadow);let style={design:o.bgDesign,alpha:o.bgOpacity,bg:o.bgColor,bgEnd:o.bgEnd,bgGrad:o.bgGrad,round:o.radius,color:o.color,bgAngle:o.bgAngle,bgRadial:o.bgRadial};let bw=Math.max(1,wide+o.padX*2),bh=Math.max(1,lh*lines.length+o.padY*2);stTextBack(c,style,bw,bh);if(o.bgBorder){c.shadowColor='transparent';c.strokeStyle=rgba(o.bgBorderColor,o.bgBorderOpacity);c.lineWidth=o.bgBorderWidth;c.beginPath();c.roundRect(-bw/2,-bh/2,bw,bh,Math.min(bh/2,bw/2,o.radius));c.stroke()}c.restore()}
c.globalAlpha*=Math.max(0,Math.min(100,Number(o.opacity??100)))/100;let palette=stMetallic[o.effect];let colors=o.gradientStops===5?[o.color,o.q1,o.mid,o.q3,o.end]:o.gradientStops===3?[o.color,o.mid,o.end]:[o.color,o.end];if(o.reverseGradient)colors.reverse();c.fillStyle=palette?stGradient(c,palette,Math.max(1,wide),Math.max(1,lh),90,false,0,0,o.shine):o.gradient?stGradient(c,colors,Math.max(1,wide),Math.max(1,lh),o.gradientAngle,o.radial):o.color;c.strokeStyle=o.strokeColor;c.lineWidth=o.stroke*2;c.lineJoin='round';shade(c,o.shadow);if(['Glow','Neon'].includes(o.effect)){c.shadowColor=o.glowColor;c.shadowBlur=o.glowSize*Math.abs(c.getTransform().a);}
function drawLine(t,x,y){if(['Embossed','Debossed'].includes(o.effect))relief(c,o,t,x,y);if(['3D','Long shadow'].includes(o.effect)){c.save();c.shadowColor='transparent';c.fillStyle=o.effect==='Embossed'?'#ffffff77':o.effect==='Debossed'?'#00000099':o.depthColor;let depth=o.effect==='Long shadow'?o.depth*4:o.depth;for(let j=depth;j>0;j--){let a=o.depthAngle*Math.PI/180;c.fillText(t,x+j*Math.cos(a),y+j*Math.sin(a))};c.restore()}if(o.outerOn&&(o.outer||o.effect==='Double stroke')){c.save();c.globalAlpha*=o.outerOpacity/100;c.strokeStyle=o.outerColor;c.lineWidth=(o.stroke+Math.max(o.outer,2))*2;c.strokeText(t,x,y);c.restore()}if(o.strokeOn&&(o.stroke||o.effect==='Golden border')){c.save();c.globalAlpha*=o.strokeOpacity/100;if(o.effect==='Golden border')c.strokeStyle=stGradient(c,stMetallic['Golden shine'],Math.max(1,wide),Math.max(1,lh),90,false);c.lineWidth=Math.max(1,o.stroke*2);c.strokeText(t,x,y);c.restore()}c.fillText(t,x,y);if(o.under||o.strike){c.save();let measured=c.measureText(t).width,left=c.textAlign==='left'?x:c.textAlign==='right'?x-measured:x-measured/2;if(o.under)c.fillRect(left,y+size*.42,measured,Math.max(1,size*.045));if(o.strike)c.fillRect(left,y,measured,Math.max(1,size*.04));c.restore()}}
lines.forEach((line,j)=>{let lineStart=runIndex;runIndex+=rawLines[j].length+1;let shift=o.lineOffsets?.[j]||[0,0],xx0=X+(shift[0]||0),yy=(j-(lines.length-1)/2)*lh+(shift[1]||0);if(o.opticalCenter&&lines.length===1){const m=c.measureText(line);if(Number.isFinite(m.actualBoundingBoxAscent)&&Number.isFinite(m.actualBoundingBoxDescent))yy+=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2}let curve=o.curve||(['Arc','Circle'].includes(o.effect)?18:0);if(curve&&lines.length===1){let segments=[...new Intl.Segmenter('kn',{granularity:'grapheme'}).segment(line)].map(x=>x.segment),widths=segments.map(t=>c.measureText(t).width),full=widths.reduce((a,b)=>a+b,0),at=xx0-full/2;c.textAlign='center';for(let k=0;k<segments.length;k++){let xx=at+widths[k]/2,rel=(xx-xx0)/Math.max(1,full/2);c.save();c.translate(xx,yy+curve*rel*rel);c.rotate(Math.atan2(curve*rel*2,Math.max(1,full/2)));drawLine(segments[k],0,0);c.restore();at+=widths[k]}}else if(o.runs?.length){let raw=rawLines[j],cuts=[0,raw.length];for(let r of o.runs){if(r.a>lineStart&&r.a<lineStart+raw.length)cuts.push(r.a-lineStart);if(r.b>lineStart&&r.b<lineStart+raw.length)cuts.push(r.b-lineStart)}cuts=[...new Set(cuts)].sort((a,b)=>a-b);let chunks=cuts.slice(0,-1).map((a,k)=>{let b=cuts[k+1],style={...o};for(let r of o.runs)if(lineStart+a>=r.a&&lineStart+a<r.b)Object.assign(style,r.style);let t=raw.slice(a,b);if(legacy(style.font))t=ascii(t);c.font=(style.italic?'italic ':'')+style.weight+' '+(style.size*size/o.size)+'px "'+style.font+'","Anek Kannada",sans-serif';return {t,style,font:c.font,width:c.measureText(t).width}}),total=chunks.reduce((a,b)=>a+b.width,0),at=o.align==='left'?xx0:o.align==='right'?xx0-total:xx0-total/2;c.save();c.textAlign='left';for(let ch of chunks){c.font=ch.font;c.fillStyle=ch.style.color;drawLine(ch.t,at,yy);at+=ch.width}c.restore();font()}else if(o.align==='justify'&&line.trim().includes(' ')){let words=line.trim().split(/ +/),widths=words.map(t=>c.measureText(t).width),space=Math.max(c.measureText(' ').width,(maxW-widths.reduce((a,b)=>a+b,0))/(words.length-1)),at=xx0-(widths.reduce((a,b)=>a+b,0)+space*(words.length-1))/2;c.save();c.textAlign='left';words.forEach((word,k)=>{drawLine(word,at,yy);at+=widths[k]+space});c.restore()}else drawLine(line,xx0,yy)});c.restore()}
function settings(i,key){return {...state[key],...state.items[i]?.[key]}}
function valueFor(i){let it=state.items[i],o=settings(i,'valueSettings'),raw=String(it.rating??'');return (o.visible??state.showRating)&&raw!==''?o.prefix+raw+o.suffix:''}
function overlayFor(i,target){return {...overlayDefault(target),...state.overlays?.[target],...state.items[i]?.overlays?.[target]}}
function preserveOverlayGradientStart(){
 const base=state.overlays[overlayTarget]??=(overlayDefault(overlayTarget));
 if(scope==='Selected'){const o=overlayFor(selected,overlayTarget);if(!o.gradientStart)assign('overlay.gradientStart',o.color);return}
 for(let i=0;i<state.items.length;i++){const own=state.items[i].overlays?.[overlayTarget];if(own&&!own.gradientStart&&Object.hasOwn(own,'color'))own.gradientStart=overlayFor(i,overlayTarget).color}
 if(!base.gradientStart)base.gradientStart=base.color||'#000000';
}
function overlayInk(path,value,ramp,asStop){
 if(path!=='overlay.color')return false;
 preserveOverlayGradientStart();
 if(ramp){assign('overlay.type','Gradient');assign('overlay.count',3);assign('overlay.gradientStart',ramp[0]);assign('overlay.middle',ramp[1]);assign('overlay.end',ramp[2]);assign('overlay.startAlpha',100);assign('overlay.midAlpha',100);assign('overlay.endAlpha',100);assign('overlay.enabled',true);return true}
 if(asStop){assign('overlay.gradientStart',value);return true}
 solidPhotoMode('type',state.overlays[overlayTarget],state.items.map(it=>it.overlays?.[overlayTarget]));assign('overlay.color',value);assign('overlay.enabled',true);return true;
}
function drawSTOverlay(c,o,x,y,w,h,background){if(!o.enabled||o.opacity<=0||w<=0||h<=0)return;if((o.type==='Bottom'||(state.adaptive&&['Top','Left','Right'].includes(o.type)))&&o.rotation===0){
 const horiz=['Left','Right'].includes(o.type),size=o.height
 o={...o,width:horiz?size:100,height:horiz?100:size,x:horiz?(o.type==='Left'?size/2:100-size/2):50,y:horiz?50:o.type==='Top'?size/2:100-size/2}
}const edges=overlayFeatherEdges(o.x,o.y,o.width,o.height,o.rotation);c.save();c.translate(x+w*o.x/100,y+h*o.y/100);c.rotate(o.rotation*Math.PI/180);let ww=w*o.width/100,hh=h*o.height/100;c.scale(ww/2,hh/2);c.beginPath();c.rect(-1,-1,2,2);c.clip();
if(o.type==='Blur'){const base=c.canvas,t=document.createElement('canvas'),z=Math.min(1,(renderingPreview?480:1800)/Math.max(base.width,base.height));t.width=Math.max(1,Math.round(base.width*z));t.height=Math.max(1,Math.round(base.height*z));let q=t.getContext('2d');q.filter='blur('+Math.max(0,o.blur)*base.width*z/1000+'px)';q.drawImage(base,0,0,t.width,t.height);q.filter='none';const m=c.getTransform();q.setTransform(m.a*z,m.b*z,m.c*z,m.d*z,m.e*z,m.f*z);q.globalCompositeOperation='destination-in';q.fillStyle='#000';q.fillRect(-1,-1,2,2);overlayFeatherMask(q,edges,o.softness);c.save();c.resetTransform();c.globalAlpha=o.opacity/100;c.drawImage(t,0,0,base.width,base.height);c.restore();t.width=0}else{let v={...o,studioFade:state.adaptive,type:o.type==='Blur'?'Solid':o.type,color:o.type==='Gradient'?(o.gradientStart||o.color):o.color};c.globalAlpha=o.opacity/100;smoothOverlayFill(c,v,edges,smartOverlayGradient,'smart')}c.restore()}
function valueFade(c,cfg,w,h){
 const fh=Math.max(1,Math.min(h,h*cfg.fadeHeight/100));let g=c.createLinearGradient(0,h-fh,0,h);
 g.addColorStop(0,rgba(cfg.fadeColor,0));g.addColorStop(.35,rgba(cfg.fadeColor,cfg.fadeOpacity*.16));g.addColorStop(.75,rgba(cfg.fadeColor,cfg.fadeOpacity*.72));g.addColorStop(1,rgba(cfg.fadeColor,cfg.fadeOpacity));c.fillStyle=g;c.fillRect(0,h-fh,w,fh)
}
function valueBase(c,cfg,o,w,h){
 let W=cfg.design==='Full-width'?w:Math.min(w,Math.max(1,w*cfg.width/100)),H=Math.min(h,Math.max(1,cfg.height)),x=(w-W)/2,y=(h-H)/2;
 if(cfg.boxVisible===false||['Minimal','Gradient Fade','Floating value'].includes(cfg.design))return;
 c.save();c.translate(x,y);shade(c,o.bgShadow);c.globalAlpha*=o.bgOpacity/100;
 let color=o.bgColor, end=o.bgEnd,stroke=o.bgBorderColor,design=cfg.design;
 if(design==='Royal Gold'&&!o.bgGrad){c.fillStyle=stGradient(c,stMetallic['Golden shine'],W,H,90,false,W/2,H/2,o.shine)}
 else if(design==='Glass')c.fillStyle=rgba(color,30);
 else if(o.bgGrad)c.fillStyle=stGradient(c,[color,end],W,H,o.bgAngle,o.bgRadial,W/2,H/2);
 else c.fillStyle=color;
 let path=new Path2D();
 if(['Ribbon','Metallic ribbon'].includes(design)){path.moveTo(0,0);path.lineTo(W,0);path.lineTo(W-H*.25,H/2);path.lineTo(W,H);path.lineTo(0,H);path.lineTo(H*.25,H/2);path.closePath()}
 else if(design==='Cut Corner'){path.moveTo(H*.35,0);path.lineTo(W,0);path.lineTo(W-H*.35,H);path.lineTo(0,H);path.closePath()}
 else path.roundRect(0,0,W,H,['Capsule','Gradient capsule'].includes(design)?H/2:Math.min(H/2,o.radius));
 if(!['Outline','Underline','Minimal underline','Corner outline'].includes(design))c.fill(path);
 c.shadowColor='transparent';
 if(['Underline','Minimal underline'].includes(design)){c.strokeStyle=stroke;c.lineWidth=Math.max(1,o.bgBorderWidth);c.beginPath();c.moveTo(0,H);c.lineTo(W,H);c.stroke()}
 if(design==='Corner outline'){c.strokeStyle=rgba(stroke,o.bgBorderOpacity);c.lineWidth=Math.max(1,o.bgBorderWidth);const len=Math.min(W,H)*.36;for(const [xx,yy,dx,dy] of [[0,0,1,1],[W,0,-1,1],[0,H,1,-1],[W,H,-1,-1]]){c.beginPath();c.moveTo(xx,yy+dy*len);c.lineTo(xx,yy);c.lineTo(xx+dx*len,yy);c.stroke()}}else if(['Outline','Double Border'].includes(design)||(o.bgBorder&&!['Minimal underline'].includes(design))){c.lineWidth=Math.max(1,o.bgBorderWidth);c.strokeStyle=rgba(stroke,o.bgBorderOpacity);c.stroke(path)}
 if(design==='Double Border'&&W>10&&H>10){c.beginPath();c.roundRect(4,4,W-8,H-8,Math.max(0,Math.min(H/2-4,o.radius-4)));c.stroke()}
 c.restore()
}
// Feather the independent value overlay so a small gradient band cannot terminate in a dark line.
function drawValueOverlay(c,o,x,y,w,h){
 if(!o.enabled||o.opacity<=0||w<=0||h<=0)return;
 if(o.type==='Blur'){drawSTOverlay(c,o,x,y,w,h);return}
 let z=Math.min(Math.max(.2,Math.hypot(c.getTransform().a,c.getTransform().b)),1024/Math.max(w,h)),cv=document.createElement('canvas');
 cv.width=Math.max(1,Math.ceil(w*z));cv.height=Math.max(1,Math.ceil(h*z));const q=cv.getContext('2d');
 q.scale(cv.width/w,cv.height/h);drawSTOverlay(q,o,0,0,w,h);q.resetTransform();q.globalCompositeOperation='destination-in';
 for(let vertical of [false,true]){let g=q.createLinearGradient(0,0,vertical?0:cv.width,vertical?cv.height:0),f=vertical?.25:.10;g.addColorStop(0,'#0000');g.addColorStop(f,'#000');g.addColorStop(1-f,'#000');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(0,0,cv.width,cv.height)}
 c.drawImage(cv,x,y,w,h);cv.width=0
}
function drawValue(c,i,str,x,y,w,h,offset){if(!str)return;let o={...textStyle('rating',i),...offset},cfg={...valueDefault(),...settings(i,'valueSettings')};
 drawValueOverlay(c,overlayFor(i,'Value'),x+o.x,y+o.y,w,h);
 if(cfg.design&&cfg.design!=='Legacy'){c.save();c.translate(x+o.x,y+o.y);valueBase(c,cfg,o,w,h);c.restore()}
 let center=x+w/2;let boxed=cfg.boxVisible!==false&&cfg.design&& !['Legacy','Minimal','Gradient Fade','Underline','Floating value','Minimal underline'].includes(cfg.design);let override={...(cfg.design&&cfg.design!=='Legacy'?{bg:false}:{}),x:o.x,y:o.y};if(boxed){override.fit=true;w=Math.max(8,w*(cfg.design==='Full-width'?1:cfg.width/100)-12);override.size=Math.min(o.size,Math.max(8,Math.min(h,cfg.height)*.80));if(cfg.design==='Royal Gold'&&o.color.toLowerCase()==='#ffffff'&&!o.gradient&&!stMetallic[o.effect])override.color='#392408'}text(c,str,'rating',center,y+h/2,w,Math.max(1,h),i,override)
}
// Independent outer frame. Never used for individual photo borders.
const posterFrameTypes=['Golden frame','Silver frame','Platinum frame','Metallic double','Rounded frame','Corner accents','Cinematic frame','Minimal frame'];
const frameMetals={'Golden frame':'Gold polished','Silver frame':'Silver shine','Platinum frame':'Platinum shine','Metallic double':'Gold polished'};
function drawPosterFrame(c,s,w,h){
 const t=Math.min(Math.max(1,s.outerWidth),Math.min(w,h)/5),type=s.outerType;
 if(type==='None')return;
 const inset=Math.max(0,Math.min(Math.min(w,h)*.35,s.outerInset||0)),W=Math.max(t*2+2,(w-2*inset-t)*(s.outerScaleX??100)/100),H=Math.max(t*2+2,(h-2*inset-t)*(s.outerScaleY??100)/100);
 const radius=Math.min(W/2,H/2,Math.max(0,s.outerRadius||0,type==='Rounded frame'?24:0));
 c.save();c.translate((w-W)/2+(s.outerX||0),(h-H)/2+(s.outerY||0));c.globalAlpha=s.outerOpacity/100;shade(c,s.outerShadow);c.lineWidth=t;c.lineJoin='round';
 const metallic=frameMetals[type];
 c.strokeStyle=metallic?stGradient(c,stMetallic[metallic],W,H,s.outerAngle??90,false,W/2,H/2):type==='Gradient'?grad(c,s.outerColor,s.outerEnd,W,H,s.outerAngle??45):s.outerColor;
 const rounded=(x,y,W0,H0,r)=>{let p=new Path2D();p.roundRect(x,y,W0,H0,Math.max(0,Math.min(W0/2,H0/2,r)));return p};
 if(type==='Corner accents'||type==='Corners'){
  const len=Math.min(W,H)*.15;for(const [x,y,dx,dy] of [[0,0,1,1],[W,0,-1,1],[0,H,1,-1],[W,H,-1,-1]]){c.beginPath();c.moveTo(x,y+dy*len);c.lineTo(x,y);c.lineTo(x+dx*len,y);c.stroke()}
 }else if(['Double','Triple','Metallic double'].includes(type)){
  c.lineWidth=Math.max(1,t*.55);const gap=Math.max(t+1,s.outerGap??8);
  for(let j=0;j<(type==='Triple'?3:2);j++){const d=gap*j;if(W-2*d<2||H-2*d<2)break;if(!metallic&&j===1)c.strokeStyle=s.outerEnd;c.stroke(rounded(d,d,W-2*d,H-2*d,radius-d))}
 }else if(type==='Cinematic frame'){
  c.stroke(rounded(0,0,W,H,radius));c.lineWidth=t*2;c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.moveTo(0,H);c.lineTo(W,H);c.stroke();
 }else if(['Solid','Dotted','Dashed','Dash dot','Gradient','Rounded frame','Minimal frame'].includes(type)||metallic){
  if(type==='Minimal frame')c.lineWidth=Math.max(1,t*.5);
  if(type==='Dotted'){c.lineCap='round';c.setLineDash([.1,t*2.5])}if(type==='Dashed')c.setLineDash([t*4,t*2]);if(type==='Dash dot')c.setLineDash([t*4,t*2,.1,t*2]);c.stroke(rounded(0,0,W,H,radius))
 }else{c.translate(-t,-t);frame12(c,W+2*t,H+2*t,type,s.outerColor,s.outerEnd,t,Math.max(12,t*4),0)}
 c.restore()
}
function drawBorder(c,path,v,w,h,color){if(v.borderEnabled===false||v.borderType==='None'||!v.borderWidth)return;if(!['Solid','Dashed','Dotted','Gradient'].includes(v.borderType)){c.save();c.clip(path);c.globalAlpha=v.borderOpacity/100;frame12(c,w,h,v.borderType,color,v.borderEnd,v.borderWidth,Math.max(12,v.borderWidth*4),0);c.restore();return}c.save();c.globalAlpha=v.borderOpacity/100;c.lineWidth=v.borderWidth;c.strokeStyle=v.borderType==='Gradient'?grad(c,color,v.borderEnd,w,h,v.borderAngle??45):color;if(v.borderType==='Dashed')c.setLineDash([v.borderWidth*4,v.borderWidth*2]);if(v.borderType==='Dotted'){c.setLineDash([.1,v.borderWidth*2.5]);c.lineCap='round'}c.stroke(path);c.restore()}
function safePhotoBounds(c,path,v,cw,ph){
 const geom=shapeDefs.find(q=>q[0]===v.shape)?.[1],
 regular=Array.isArray(geom)&&Math.max(...geom)<=14,
 inset=Math.min(ph*.12,Math.max(5,(v.borderEnabled?v.borderWidth:0)/2+3))
 let low=inset,high=ph-inset,half=cw/2-inset
 if(!regular){
  c.save();c.resetTransform()
  const fits=(yy,d)=>c.isPointInPath(path,cw/2-d,yy)&&c.isPointInPath(path,cw/2+d,yy)
  while(low<ph*.42&&!fits(low,cw*.26))low+=ph/60
  while(high>ph*.58&&!fits(high,cw*.26))high-=ph/60
  for(let t=0;t<=16;t++){
   const yy=low+(high-low)*t/16
   while(half>cw*.08&&!fits(yy,half))half-=cw/80
  }
  c.restore();half-=2
 }
 return {low,high,half}
}
function insideGroups(inside,idx){
 const top=[],mid=[],bottom=[];
 if(roleShown('rank',idx))top.push({role:'rank',val:rankFor(idx),pos:'Inside top',gap:4,height:textHeight('rank',idx,rankFor(idx))*1.16});
 for(const b of inside)(b.pos==='Inside top'?top:b.pos==='Inside bottom'||b.pos==='Inside'?bottom:mid).push(b);
 return {top,mid,bottom}
}
// Rows reserve matching label slots even if a particular photo has an empty label.
function alignBandGroup(groups){
 const slots=new Map(),key=b=>b.role+'|'+(b.pos==='Inside'?'Inside bottom':b.pos);
 for(const list of groups)for(const b of list){const k=key(b),old=slots.get(k);if(old){old.height=Math.max(old.height,b.height);old.gap=Math.max(old.gap,b.gap)}else slots.set(k,{...b})}
 const order={rank:0,rating:1,channel:2,name:3,time:4,date:5};
 const plan=[...slots.values()].sort((a,b)=>(order[a.role]??9)-(order[b.role]??9));
 return groups.map(list=>plan.map(slot=>{const b=list.find(b=>key(b)===key(slot));return {...slot,...b,val:b?.val||'',height:slot.height,gap:slot.gap,ownHeight:b?.height??slot.height,ownGap:b?.gap??slot.gap}}))
}
function bandHeight(list){return list.reduce((n,b)=>n+b.height+b.gap,0)}
function safeValueOffset(idx,bx,by,bw,bh,cw,bounds){
 const o=textStyle('rating',idx),cfg={...valueDefault(),...settings(idx,'valueSettings')};
 const boxed=cfg.boxVisible!==false&&!['Legacy','Minimal','Gradient Fade','Underline'].includes(cfg.design);
 const width=boxed?bw*(cfg.design==='Full-width'?1:Math.min(100,Math.max(0,cfg.width))/100):bw;
 const left=cw/2-bounds.half,right=cw/2+bounds.half,center=bx+bw/2;
 const clamp=(v,lo,hi)=>Math.min(Math.max(Number(v)||0,lo),Math.max(lo,hi));
 return {x:clamp(o.x,left-center+width/2,right-center-width/2),y:clamp(o.y,bounds.low-by,bounds.high-by-bh)}
}
function protectedBandScale(bounds,g){
 const free=Math.max(1,bounds.high-bounds.low),total=bandHeight(g.top)+bandHeight(g.mid)+bandHeight(g.bottom);
 return Math.min(1,free*.84/Math.max(1,total),free*.43/Math.max(1,bandHeight(g.bottom)))
}
function canvasGeometry(s){
 let W=1000,baseH=W/(ratioMap[s.ratio]||1),bars=s.bars||normalizeBars(s);
 const height=side=>bars[side].enabled?Math.min(baseH*.24,Math.max(1,Number(bars[side].height)||1)):0;
 const topH=height('Top'),bottomH=height('Bottom'),extraTop=bars.Top.inside?0:topH,extraBottom=bars.Bottom.inside?0:bottomH;
 return {W,baseH,H:baseH+extraTop+extraBottom,topH,bottomH,extraTop,extraBottom,bars}
}
function render(canvas,size=900,preview=false){if(!state)return;let s=state,{W,baseH:H,H:totalH,topH,bottomH,extraTop,extraBottom,bars}=canvasGeometry(s),z=size/Math.max(W,totalH);let pw=Math.max(1,Math.round(W*z)),ph=Math.max(1,Math.round(totalH*z));if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;let c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);c.scale(pw/W,ph/totalH);renderingPreview=preview;previewScaleX=pw/W;previewScaleY=ph/totalH;if(extraTop)c.translate(0,extraTop);if(preview)textHits=[];c.imageSmoothingQuality=preview?'medium':'high';let labelDraws=[],headerDraws=[];function defer(fn,header=false){let m=c.getTransform();(header?headerDraws:labelDraws).push(()=>{c.save();c.setTransform(m);fn();c.restore()})}if(s.bgMode!=='Transparent'){c.fillStyle=['Gradient','Glass'].includes(s.bgMode)?grad(c,s.bg,s.bgEnd,W,H,s.bgAngle):s.bg;c.fillRect(0,0,W,H);if(s.bgMode==='Glass')paintGlass(c,s,W,H);if(s.bgMode==='Photo')paintBackground(c,s,W,H,preview)}
let scaleY=s.adaptive?Math.min(1,H/900):1,edge=s.safeMargins?Math.max(24,s.outerEnabled&&!s.outerEnhanced?s.outerWidth+10:0):0,
padX=Math.max(edge,s.padX),padY=Math.max(edge,s.padY*scaleY,bars.Top.inside&&topH?topH+10:0),padBottom=Math.max(edge,s.padY*scaleY,bars.Bottom.inside&&bottomH?bottomH+10:0),
gX=Math.max(s.protect?10:0,s.gapX),gY=Math.max(s.protect?10:0,(s.equalGaps?gX:s.gapY)*scaleY),
foot=s.protect&&s.showWatermark?Math.min(H*.1,textHeight('watermark',null,s.watermark)+12):0,titleH=s.showTitle?textHeight('title',null,s.title):0,subH=s.showSubtitle?textHeight('subtitle',null,s.subtitle):0,baseHead=(s.showTitle||s.showSubtitle||(s.showLogo&&s.logo))?Math.max(s.headingHeight,Math.min(H*.45,titleH+subH+(titleH&&subH?30:16))):0,headGap=titleH&&subH?Math.max(0,s.titleSubtitleGap??14):0,baseGap=titleH&&subH?14:0,photoGap=Math.max(0,s.headerPhotoGap??5),head=baseHead?Math.min(H*(s.adaptive?.24:.72),Math.max(1,baseHead+headGap-baseGap+photoGap-5)):0,legendInfo=(()=>{
 let usedChannels=[...new Set(s.items.map(i=>i.channel).filter(Boolean))].filter(n=>s.legendVisible?.[n]!==false),
 channels=[...new Set([...Object.keys(s.channelColors||{}).filter(n=>usedChannels.includes(n)),...usedChannels])],
 o=textStyle('legend'),gap=Math.max(0,s.legendGap??4),boxW=Math.max(1,s.legendBoxW??16),boxH=Math.max(1,s.legendBoxH??16),itemGap=Math.max(0,s.legendItemGap??12),maxW=Math.max(1,W-2*padX);
 const padding=(o.bg?2*o.padX:0)+2*(o.stroke||0)+(s.protect?6:0)+2;
 c.save();c.font=(o.italic?'italic ':'')+o.weight+' '+o.size+'px "'+o.font+'","Anek Kannada",sans-serif';c.letterSpacing=o.letter+'px';c.wordSpacing=o.word+'px';
 let entries=channels.map(ch=>({ch,tw:Math.max(1,Math.min(maxW-boxW-gap,c.measureText(legacy(o.font)?ascii(ch):ch).width+padding))}));c.restore();
 let rows=[],line=[],used=0;
 for(let e of entries){let width=boxW+gap+e.tw;if(line.length&&(s.legendLayout==='Vertical'||used+itemGap+width>maxW)){rows.push(line);line=[];used=0}if(line.length)used+=itemGap;line.push({...e,width});used+=width}
 if(line.length)rows.push(line);
 let rowH=Math.max(boxH,o.size*Math.max(o.line,s.protect?1.24:1)+(o.bg?2*o.padY:0)+2*((o.stroke||0)+(o.outerOn?o.outer:0)+1))+4;
 return {rows,rowH,boxW,boxH,gap,itemGap}
 })(),legend=s.showLegend&&legendInfo.rows.length?Math.min(H*.36,legendInfo.rows.length*legendInfo.rowH+12):0,top=padY+head+(s.legendPos==='Top'?legend:0),bh=H-top-padBottom-foot-(s.legendPos==='Bottom'?legend:0);let rs=rowPlan();gY=Math.min(gY,Math.max(0,bh*.22/Math.max(1,rs.length-1)));gX=Math.min(gX,(W-2*padX)*.17/Math.max(1,Math.max(...rs.map(r=>r.indices.length))-1));let rh=Math.max(1,(bh-gY*(rs.length-1))/rs.length);let logo=imgFor(s.showLogo?s.logo:'',preview);if(head){if(logo?.width){let a=Math.min(s.logoSize,head-10),x=s.logoPos==='Right'?W-padX-a:padX;c.save();c.translate(x,padY+(head-a)/2);cover(c,logo,a,a);c.restore()}let combined=titleH+subH,split=combined?titleH/combined:.5,usable=Math.max(1,s.adaptive?head-8-headGap-Math.min(photoGap,head*.24):baseHead-10-baseGap),titleBand=subH?usable*split:usable,subBand=titleH?usable-titleBand:usable,titleY=padY+5+titleBand/2,subY=padY+5+(titleH?titleBand+headGap:0)+subBand/2;if(s.showTitle)defer(()=>text(c,s.title,'title',W/2,titleY,W-2*padX-(logo?.width?s.logoSize*2:0),titleBand),true);if(s.showSubtitle)defer(()=>text(c,s.subtitle,'subtitle',W/2,subY,W-2*padX-(logo?.width?s.logoSize*2:0),subBand),true)}
if(preview)hits=[];rs.forEach((plan,r)=>{let count=plan.indices.length,channelHead=plan.channel?Math.min(33,rh*.16):0;
if(plan.channel)defer(()=>text(c,plan.channel,'channel',W/2,top+r*(rh+gY)+channelHead/2,W-2*padX,channelHead));
let cw=(W-2*padX-(count-1)*gX)/count,baseY=top+r*(rh+gY)+channelHead,cellH=Math.max(1,rh-channelHead);let bands=plan.indices.map(idx=>{let it=s.items[idx],vs=settings(idx,'valueSettings'),cs=settings(idx,'channelSettings'),above=[],below=[],inside=[],value=valueFor(idx),ch=(cs.visible??s.showChannel)?it.channel:'';
const band=(role,val,pos,gap)=>({role,val,pos,gap:Math.max(0,gap??0),height:textHeight(role,idx,val)*(s.protect?1.16:1)});
const addBand=b=>{if(!b.val)return;if(b.pos==='Above photo')above.push(b);else if(b.pos==='Below photo')below.push(b);else inside.push(b)};
if(value){let cfg={...valueDefault(),...vs},b=band('rating',value,vs.position,vs.gap);if(cfg.design!=='Legacy')b.height=Math.max(b.height,cfg.height);addBand(b)}
if(ch){let pos=cs.position==='With value'&&value?vs.position:cs.position==='With value'?'Below photo':cs.position;let b=band('channel',ch,pos,cs.gap);if(cs.position==='With value'&&value){let group=pos==='Above photo'?above:pos==='Below photo'?below:inside;let vi=group.findIndex(x=>x.role==='rating');if(vi>=0)group.splice(vi+1,0,b);else addBand(b)}else addBand(b)}
for(let [r,val] of [['name',it.name],['time',time(idx)],['date',smartDateDisplay(it.date)]])if(roleShown(r,idx)){let o=textStyle(r,idx);addBand(band(r,val,o.placement,o.photoGap))}
return {above,below,inside}});
const aligned=s.protect&&s.alignRows!==false;
if(aligned){for(const zone of ['above','below']){const lists=alignBandGroup(bands.map(b=>b[zone]));bands.forEach((b,j)=>b[zone]=lists[j])}}
let sum=bandHeight,maxAbove=Math.max(0,...bands.map(b=>sum(b.above))),maxBelow=Math.max(0,...bands.map(b=>sum(b.below))),want=maxAbove+maxBelow,limit=cellH*(s.protect?.38:.7),factor=want>limit?limit/want:1,A=maxAbove*factor,BH=maxBelow*factor,y=baseY+A,ph=Math.max(1,cellH-A-BH);
const rowPaths=plan.indices.map(idx=>shapePath(cw,ph,visual(idx)));
let rowBounds=s.protect?plan.indices.map((idx,j)=>safePhotoBounds(c,rowPaths[j],visual(idx),cw,ph)):[],rowGroups=s.protect?plan.indices.map((idx,j)=>insideGroups(bands[j].inside,idx)):[],rowScales=[];
if(s.protect){
 if(aligned){const low=Math.max(...rowBounds.map(b=>b.low)),high=Math.min(...rowBounds.map(b=>b.high));
  if(high>low)rowBounds=rowBounds.map(b=>({...b,low,high}));
  for(const zone of ['top','mid','bottom']){const lists=alignBandGroup(rowGroups.map(g=>g[zone]));rowGroups.forEach((g,j)=>g[zone]=lists[j])}
 }
 rowScales=rowBounds.map((b,j)=>protectedBandScale(b,rowGroups[j]));
 if(aligned)rowScales=rowScales.map(()=>Math.min(...rowScales));
}
for(let j=0;j<count;j++){let idx=plan.indices[j],it=s.items[idx],v=visual(idx),x=padX+j*(cw+gX),{above,below,inside}=bands[j],path=rowPaths[j],im=imgFor(it.photo,preview);
const drawBand=(b,bx,by,bw,bh,clipInside=false)=>{if(!b.val)return;defer(()=>{if(clipInside){c.save();c.clip(path)}if(b.role==='rating')drawValue(c,idx,b.val,bx,by,bw,bh,clipInside&&s.protect?safeValueOffset(idx,bx,by,bw,bh,cw,rowBounds[j]):undefined);else text(c,b.val,b.role,bx+bw/2,by+bh/2,bw,bh,idx);if(clipInside)c.restore()})};
let ay=y-sum(above)*factor;for(let b of above){let d=b.height*factor;drawBand(b,x,ay,cw,d);ay+=d+b.gap*factor}
c.save();c.translate(x,y);if(v.visible!==false&&v.shadow.enabled&&(v.opacity??100)===100){c.save();shade(c,v.shadow);c.globalAlpha*=(v.opacity??100)/100;c.fillStyle='#ffffff';c.fill(path);c.restore()}c.save();c.clip(path);
function drawPhoto(){if(!cover(c,im,cw,ph,it.zoom,it.dx,it.dy)){c.fillStyle=v.placeholderColor;c.fillRect(0,0,cw,ph);let rgb=v.placeholderColor.match(/\w\w/g)?.map(x=>parseInt(x,16))||[98,105,105];c.fillStyle=(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114)>145?'#202625':'#ffffff';let reserved=[],topBand=sum(inside.filter(b=>b.pos==='Inside top')),bottomBand=sum(inside.filter(b=>b.pos==='Inside bottom'||b.pos==='Inside')),middleBand=sum(inside.filter(b=>['Inside centre','Left side','Right side'].includes(b.pos)));if(topBand)reserved.push([0,topBand]);if(bottomBand)reserved.push([ph-bottomBand,ph]);if(middleBand)reserved.push([(ph-middleBand)/2,(ph+middleBand)/2]);if(roleShown('rank',idx)){const rankH=textHeight('rank',idx,rankFor(idx));reserved.push([ph*.16-rankH/2,ph*.16+rankH/2])}reserved.sort((a,b)=>a[0]-b[0]);let at=0,best=[0,0];for(let [lo,hi] of [...reserved,[ph,ph]]){lo=Math.max(0,Math.min(ph,lo));hi=Math.max(0,Math.min(ph,hi));if(lo-at>best[1]-best[0])best=[at,lo];at=Math.max(at,hi)}const free=best[1]-best[0],fontSize=Math.min(23,cw*.1,free*.67);if(fontSize>=9){c.font='600 '+fontSize+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('Photo '+(idx+1),cw/2,(best[0]+best[1])/2)}}}
if(v.visible!==false){let blend=im?.width&&cineBlendFor(s.cinemaLayers,cinePhotoId(it));if(blend){cineFeatherPhoto(c,cw,ph,blend,q=>{photoFilter(q,v);cover(q,im,cw,ph,it.zoom,it.dx,it.dy)})}else{c.save();photoFilter(c,v);drawPhoto();c.restore()}drawSTOverlay(c,overlayFor(idx,'Photo'),0,0,cw,ph,drawPhoto);cineDrawFor(c,s.cinemaLayers,'all',0,0,cw,ph,schedule);cineDrawFor(c,s.cinemaLayers,cinePhotoId(it),0,0,cw,ph,schedule)}let cfg={...valueDefault(),...settings(idx,'valueSettings')};if(valueFor(idx)&&cfg.boxVisible!==false&&cfg.design==='Gradient Fade'&&cfg.fadeEnabled&&['Inside bottom','Inside centre','Inside top'].includes(cfg.position))valueFade(c,cfg,cw,ph);c.restore();if(v.visible!==false)drawBorder(c,path,v,cw,ph,borderColor(idx));
if(s.protect){
 const {low,high,half}=rowBounds[j],{top,mid,bottom}=rowGroups[j],q=rowScales[j];
 let bw=Math.max(8,2*half),bx=(cw-bw)/2
 let start=low+sum(top)*q,end=high-sum(bottom)*q
 for(const list of [top,mid,bottom]){
  let y0=list===top?low:list===bottom?end:(start+end-sum(mid)*q)/2
  for(const b of list){
   const side=['Left side','Right side'].includes(b.pos),width=side?bw*.6:bw
   if(list!==bottom)y0+=b.gap*q
   const offset=aligned?((b.ownGap??b.gap)-b.gap)*q*(list===bottom?-1:1):0;drawBand(b,bx+(b.pos==='Right side'?bw-width:0),y0+offset,width,b.height*q,true)
   y0+=q*(b.height+(list===bottom?b.gap:0))
  }
 }
}else{
for(let pos of ['Inside top','Inside centre','Inside bottom']){let group=inside.filter(b=>b.pos===pos||(b.pos==='Inside'&&pos==='Inside bottom')),full=sum(group),py=pos==='Inside top'?0:pos==='Inside centre'?(ph-full)/2:ph-full;for(let b of group){if(pos==='Inside top')py+=b.gap;drawBand(b,0,py,cw,b.height,true);py+=b.height+(pos==='Inside top'?0:b.gap)}}
for(let b of inside.filter(b=>['Left side','Right side'].includes(b.pos))){let bw=cw*.6,bx=b.pos==='Left side'?Math.min(cw*.4,b.gap):Math.max(0,cw-bw-b.gap);drawBand(b,bx,(ph-b.height)/2,bw,b.height,true)}
if(roleShown('rank',idx))defer(()=>text(c,rankFor(idx),'rank',cw/2,ph*.16,cw,ph*.3,idx));}c.restore();
let by=y+ph;for(let b of below){by+=b.gap*factor;let d=b.height*factor;drawBand(b,x,by+(aligned?((b.ownGap??b.gap)-b.gap)*factor:0),cw,d);by+=d}
if(preview){hits.push({x,y:y+extraTop,w:cw,h:ph,i:idx});if((selected===idx&&scope==='Selected'&&smartPref('handles'))||(drag?.kind==='reorder'&&(idx===drag.from||idx===drag.target))){c.save();c.strokeStyle=drag?.kind==='reorder'&&idx===drag.target?'#ffd467':'#51dec4';c.lineWidth=drag?.kind==='reorder'?6:3;c.setLineDash(drag?.kind==='reorder'?[]:[8,6]);c.strokeRect(x,y,cw,ph);c.restore()}}
}});cineDrawFor(c,s.cinemaLayers,'poster',0,0,W,H,schedule);labelDraws.forEach(draw=>draw());headerDraws.forEach(draw=>draw());if(preview&&drag?.kind==='text'&&smartPref('guides')&&(alignGuideX||alignGuideY)){c.save();c.strokeStyle='#51dec4';c.lineWidth=2;c.setLineDash([9,6]);c.beginPath();if(alignGuideX){c.moveTo(W/2,0);c.lineTo(W/2,H)}if(alignGuideY){c.moveTo(0,H/2);c.lineTo(W,H/2)}c.stroke();c.restore()}if(legend){
 let {rows,rowH,boxW,boxH,gap,itemGap}=legendInfo,ly=s.legendPos==='Top'?padY+head+legend/2:H-padBottom-foot-legend/2;
 const scale=Math.max(.01,Math.min(1,(legend-8)/(rows.length*rowH)));rowH*=scale;boxW*=scale;boxH*=scale;gap*=scale;itemGap*=scale;
 rows.forEach((line,j)=>{
  let total=line.reduce((a,b)=>a+b.width*scale,0)+Math.max(0,line.length-1)*itemGap;
  let x=s.legendAlign==='left'?padX:s.legendAlign==='right'?W-padX-total:(W-total)/2,y=ly+(j-(rows.length-1)/2)*rowH;
  line.forEach(({ch,width,tw})=>{
   const labelW=tw*scale;
   c.fillStyle=s.channelColors[ch]||'#ffffff';c.beginPath();c.roundRect(x,y-boxH/2,boxW,boxH,Math.min(boxH/2,boxW/2,(s.legendBoxRadius??2)*scale));c.fill();
   text(c,ch,'legend',x+boxW+gap+labelW/2,y,labelW,rowH,undefined,{align:'center',fit:true,opticalCenter:true,size:textStyle('legend').size*scale});
   x+=width*scale+itemGap
  })
 })
}
 if(s.showCustomText)text(c,s.customText,'customText',W/2,H/2,W-2*padX,H*.3);
 if(s.showWatermark)text(c,s.watermark,'watermark',W/2,H-padBottom-(foot?foot/2:10),W-2*padX,foot||80);
 const barCaptions=[];
 for(const [side,h] of [['Top',topH],['Bottom',bottomH]]){
  if(!h)continue;const b=bars[side],r=barRoles[side],y=side==='Top'?-extraTop:(extraBottom?H:H-h);
  c.save();c.globalAlpha=b.opacity/100;c.translate(0,y);shade(c,b.shadow);c.fillStyle=b.gradient?grad(c,b.color,b.end,W,h,b.angle):b.color;c.fillRect(0,0,W,h);c.shadowColor='transparent';
  if(b.border&&b.borderWidth){c.strokeStyle=b.borderColor;c.lineWidth=b.borderWidth;c.strokeRect(b.borderWidth/2,b.borderWidth/2,W-b.borderWidth,h-b.borderWidth)}
  c.restore();
  if(s[showKeys[r]]&&s[r])barCaptions.push(()=>{const o=textStyle(r);c.save();if(!o.freeBarText){c.beginPath();c.rect(0,y,W,h);c.clip()}text(c,s[r],r,W/2,y+h/2,W-24,o.freeBarText?totalH:Math.max(2,h-8),undefined,{fit:o.freeBarText?o.fit:true});c.restore()})
 }
 barCaptions.forEach(draw=>draw());

let o=s.outerWidth;if(o&&s.outerEnabled!==false){
 if(s.outerEnhanced){c.save();c.translate(0,-extraTop);drawPosterFrame(c,s,W,totalH);c.restore()}
 else {let p=new Path2D();p.rect(o/2,o/2,W-o,H-o);c.save();shade(c,s.outerShadow);drawBorder(c,p,{borderType:s.outerType,borderWidth:o,borderOpacity:s.outerOpacity,borderEnd:s.outerEnd,borderAngle:s.outerAngle},W,H,s.outerColor);c.restore()}
}
}
function schedule(){if(!state||!el('smartStudio')?.classList.contains('open'))return;if(frame)return;frame=requestAnimationFrame(()=>{frame=0;let stage=el('stStage'),edge=Math.max(360,Math.min(innerWidth<=740?720:1100,Math.max(stage.clientWidth,stage.clientHeight)*1.35));if(scrubbing||drag?.moved)edge=Math.min(edge,innerWidth<=740?480:760);render(el('stCanvas'),Math.round(edge),true);el('stRatio').value=state.ratio;el('stDims').textContent=el('stCanvas').width+' × '+el('stCanvas').height+' preview';fitCanvas()})}
function fitCanvas(){let stage=el('stStage'),c=el('stCanvas');if(!stage||!c?.width)return;let z=Math.min((stage.clientWidth-20)/c.width,(stage.clientHeight-20)/c.height);c.style.width=Math.max(1,c.width*z)+'px';c.style.height=Math.max(1,c.height*z)+'px'}
function button(t,action,cl=''){return '<button class="'+cl+'" data-act="'+safe(action)+'">'+safe(t)+'</button>'}
function field(label,path,v,type='text',extra=''){return '<label class=stField><span class=stLabel>'+safe(label)+'</span><input type="'+type+'" data-path="'+safe(path)+'" value="'+safe(v??'')+'" '+extra+'></label>'}
function range(label,path,v,min,max,step=1){return '<label class=stField><span class=stLabel>'+safe(label)+'<output>'+safe(v)+'</output></span><input aria-label="'+safe(label)+'" type=range data-path="'+safe(path)+'" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'}
function select(label,path,v,arr){return '<label class=stField><span class=stLabel>'+safe(label)+'</span><select aria-label="'+safe(label)+'" data-path="'+safe(path)+'">'+opt(arr,v)+'</select></label>'}
function check(label,path,v){return '<label class=stCheck><input type=checkbox data-path="'+safe(path)+'" '+(v?'checked':'')+'>'+safe(label)+'</label>'}
function recentColors(){try{return JSON.parse(localStorage.stRecentColors||'[]')}catch{return []}}
function keepColor(v){if(/^#[0-9a-f]{6}$/i.test(v)){localStorage.stRecentColors=JSON.stringify([v,...recentColors().filter(x=>x!==v)].slice(0,8))}}
function group(label,body,open=false){return '<details data-st-group="'+safe(label)+'" '+(open?'open':'')+'><summary>'+safe(label)+'</summary><div class=stGroup>'+body+'</div></details>'}
const toolIcons={Photos:'images',Layout:'layout-dashboard',Text:'type',Values:'type-outline',Overlay:'blend',More:'sliders-horizontal',Shapes:'layout-grid',Spacing:'scaling',Borders:'square-pen',Background:'palette',Shadow:'copy',Timing:'settings-2',Channels:'layers',Save:'save'};
const positions=['Above photo','Inside top','Inside centre','Inside bottom','Below photo','Left side','Right side'];
function stIcon(t,action,cl=''){return '<button class="'+cl+'" data-act="'+safe(action)+'">'+I(toolIcons[t]||'sliders-horizontal')+'<span>'+safe(t)+'</span></button>'}
function rolePicker(){const main=['title','time','rating','legend'],others=['name','channel','subtitle','date','rank'];return '<div class=stRoleGrid>'+main.map(k=>button(roleNames[k],'textRole:'+k,role===k?'active':'')).join('')+'</div><label class=stOtherRole><span>Other text</span><select aria-label="Other text element" data-path="otherRole"><option value="">'+(others.includes(role)?'Choose…':'Choose another text element')+'</option>'+others.map(k=>'<option value="'+k+'" '+(role===k?'selected':'')+'>'+safe(roleNames[k])+'</option>').join('')+'</select></label>'}
function tabs(options,active,action){return '<div class="stMiniTabs">'+options.map(([key,label])=>button(label,action+':'+key,active===key?'active':'')).join('')+'</div>'}
function photoThumb(i,empty='＋'){let src=state.items[i]?.photo;if(!src)return '<span class=empty>'+safe(empty)+'</span>';imgFor(src,true);let thumb=cache.get(src)?.thumb;return '<img class=stPhotoThumb data-st-photo="'+i+'" alt="" '+(thumb?'src="'+thumb+'"':'')+'>'}
function thumbList(removable=false){return '<div class="stThumbs '+(removable?'stManageThumbs':'')+'" aria-label="Photos">'+addTile()+state.items.map((it,i)=>{
 let pick='<button draggable=true data-index="'+i+'" data-act="pick:'+i+'" aria-label="Select photo '+(i+1)+'" aria-pressed="'+(i===selected)+'" class="'+(removable?'stThumbPick ':'')+(i===selected?'active':'')+'">'+photoThumb(i)+'<span>'+(i+1)+'</span></button>';
 if(!removable)return pick;
 return '<div class="stThumbCard '+(i===selected?'selected':'')+'">'+pick+'<button type=button class=stThumbRemove data-act="removeSlot:'+i+'" aria-label="Remove photo '+(i+1)+'" title="Remove photo '+(i+1)+'" '+(state.items.length===1&&!it.photo?'disabled':'')+'>'+I('trash-2')+'</button></div>'
}).join('')+'</div>'}
function refreshSmartPhotoPreviews(){if(!state||!el('smartStudio')?.classList.contains('open'))return;for(let img of el('smartStudio').querySelectorAll('[data-st-photo]')){let src=state.items[+img.dataset.stPhoto]?.photo,thumb=cache.get(src)?.thumb;if(thumb&&img.getAttribute('src')!==thumb)img.src=thumb}let pane=el('stPanel');if(tool==='Text'&&pane.querySelector('[data-value-design],[data-text-design]'))paintThumbnails(pane)}
function textPhotoBar(){let perPhoto=!globalRole(role),count=state.items.filter(i=>i.photo).length;const option=([key,name])=>'<option value="'+key+'" '+(role===key?'selected':'')+'>'+safe(name)+'</option>',entries=Object.entries(roleNames).filter(([r])=>!Object.values(barRoles).includes(r)||fieldConfigured(r)||role===r),roleOptions=entries.filter(([r])=>fieldConfigured(r)||r===role).map(option).join('')+(entries.some(([r])=>!fieldConfigured(r)&&r!==role)?'<optgroup label="Add text element">'+entries.filter(([r])=>!fieldConfigured(r)&&r!==role).map(option).join('')+'</optgroup>':'');return '<div class=stQuickRow><label class=stQuickChoice><span>Text element</span><select aria-label="Text element" data-path=quickTextRole>'+roleOptions+'</select></label>'+(perPhoto?'<label class=stQuickChoice><span>Apply to</span><select aria-label="Apply text style to" data-path=quickPhotoScope><option value=All '+(scope==='All'?'selected':'')+'>All photos</option>'+state.items.map((it,i)=>'<option value="'+i+'" '+(scope==='Selected'&&selected===i?'selected':'')+'>Photo '+(i+1)+'</option>').join('')+'</select></label>':'')+'<button class="stQuickUpload primary" data-act="upload" aria-label="Upload photos" title="Upload photos">'+I('upload')+'<span>'+(count?'＋ Add':'Upload')+'</span></button></div>'+(perPhoto?'<div class=stQuickPhotoRow><div class=stQuickThumbs aria-label="Select individual photo">'+state.items.map((it,i)=>'<button data-act="pickText:'+i+'" aria-label="Select photo '+(i+1)+'" aria-pressed="'+(scope==='Selected'&&selected===i)+'" class="stQuickThumb '+(scope==='Selected'&&selected===i?'active':'')+'">'+photoThumb(i,'＋')+'<span>'+(i+1)+'</span></button>').join('')+'</div><button class=stQuickReplace data-act="replace" aria-label="Replace photo '+(selected+1)+'" title="Replace photo '+(selected+1)+'">'+I('image')+'<span>Replace '+(selected+1)+'</span></button></div>':'<div class=stQuickStatus>'+count+' / '+state.items.length+' photos uploaded</div>')+'<button class=stQuickFont data-act="fonts" aria-label="Choose '+safe(roleNames[role])+' font">'+I('type')+'<span>'+safe(roleNames[role])+' font</span><b>'+safe(currentText().font)+'</b>'+I('chevron-down')+'</button>'}

function scopeUI(){return '<div class=stScope><span>Style applies to</span><div class="stRow stModes">'+button('All photos','scope:All',scope==='All'?'active':'')+button('Photo '+(selected+1)+' only','scope:Selected',scope==='Selected'?'active':'')+'</div></div>'+(scope==='Selected'?thumbList():'')}
function currentVisual(){let v=scope==='Selected'?visual(selected):{...shapeStyle(),...state.visual},corners=shapeDefs.find(d=>d[0]===v.shape)?.[1];return {...v,corners:v.shape!=='Custom'&&Array.isArray(corners)?corners:v.corners}}
function currentText(){return textStyle(role,scope==='Selected'&&!globalRole(role)?selected:null)}
function smartDateISO(value){const t=String(value??'').trim();let a=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/),y,m,d;if(a){[,y,m,d]=a}else{a=t.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(!a)return '';[,d,m,y]=a}y=+y;m=+m;d=+d;if(y<1||y>9999||m<1||m>12||d<1||d>31)return '';const dt=new Date(0);dt.setUTCFullYear(y,m-1,d);if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return '';return String(y).padStart(4,'0')+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
function smartDateDisplay(value){const iso=smartDateISO(value);return iso?iso.split('-').reverse().join('/'):String(value??'')}
function currentRoleText(){let i=state.items[selected];return globalRole(role)&&role!=='legend'?(state[role]||''):role==='rating'?i.rating:role==='rank'?rankFor(selected):role==='legend'||role==='channel'?i.channel:role==='time'?time(selected):role==='date'?smartDateDisplay(i.date):i[role]||''}
const showKeys={title:'showTitle',subtitle:'showSubtitle',name:'showName',time:'showTime',date:'showDate',rank:'showRank',legend:'showLegend',customText:'showCustomText',watermark:'showWatermark',topBarText:'showTopBarText',bottomBarText:'showBottomBarText'};
const globalRole=r=>['title','subtitle','legend','customText','watermark','topBarText','bottomBarText'].includes(r);
function fieldOn(r){if(Object.values(barRoles).includes(r))return !!state.bars[r==='topBarText'?'Top':'Bottom'].enabled&&!!state[showKeys[r]];if(r==='rating')return state.valueSettings.visible??state.showRating;if(r==='channel')return state.channelSettings.visible??state.showChannel;return !!state[showKeys[r]]}
function fieldConfigured(r){
 if(state.configuredText?.includes(r))return true;
 if(r==='name'||r==='date')return state.items.some(it=>String(it[r]||'').trim()||it.text?.[r]?.visible===true);
 if(r==='rank')return fieldOn(r)||state.items.some(it=>it.rank||it.text?.rank?.visible===true);
 if(r==='time'||r==='rating')return fieldOn(r)||state.items.some(it=>String(it[r]||'').trim());
 if(r==='channel')return fieldOn(r)||state.items.some(it=>it.channelSettings?.visible===true);
 if(r==='legend')return fieldOn(r);
 if(r==='topBarText'||r==='bottomBarText')return fieldOn(r)||!!state[r];
 return fieldOn(r)||(r==='title'||r==='subtitle')&&!!state[r];
}
function markConfigured(r){state.configuredText??=[];if(!state.configuredText.includes(r))state.configuredText.push(r)}
function setFieldShown(r,on){
 markConfigured(r);
 if(r==='rating'||r==='channel'){const k=r==='rating'?'valueSettings':'channelSettings',flag=r==='rating'?'showRating':'showChannel';state[flag]=on;state[k].visible=null;for(const it of state.items)delete it[k].visible}
 else if(showKeys[r]){state[showKeys[r]]=on;for(const it of state.items)if(it.text[r])delete it.text[r].visible}
 if(on&&Object.values(barRoles).includes(r)){state.bars[r==='topBarText'?'Top':'Bottom'].enabled=true}
}
function visibilityInspector(){
 const entries=Object.keys(roleNames).filter(r=>!Object.values(barRoles).includes(r)||fieldConfigured(r));
 const active=entries.filter(fieldConfigured),unused=entries.filter(r=>!fieldConfigured(r));
 return active.map(r=>'<div class=stVisibilityRow>'+switchLine(roleNames[r],'fieldVisibility.'+r,fieldOn(r))+'<button data-act="textRole:'+r+'" class=stVisibilityEdit aria-label="Edit '+safe(roleNames[r])+'">'+I('pencil')+'</button></div>').join('')+
 (unused.length?group('Add text element','<div class=stGrid>'+unused.map(r=>button('＋ '+roleNames[r],'addField:'+r)).join('')+'</div>',true):'')+
 (state.kind===3?switchLine('Group headings','showGroupHeading',state.showGroupHeading):'');
}
function roleShown(r,i){return state.items[i]?.text?.[r]?.visible??!!state[showKeys[r]]}
function roleVisible(){if(Object.values(barRoles).includes(role))return fieldOn(role);if(role==='rating'||role==='channel'){let key=role==='rating'?'valueSettings':'channelSettings',cfg=scope==='Selected'?settings(selected,key):state[key];return cfg.visible??state[role==='rating'?'showRating':'showChannel']}return scope==='Selected'&&!globalRole(role)?roleShown(role,selected):!!state[showKeys[role]]}
function setRoleVisible(value){markConfigured(role);if(value&&Object.values(barRoles).includes(role))state.bars[role==='topBarText'?'Top':'Bottom'].enabled=true;if(role==='rating'||role==='channel')assign((role==='rating'?'valueSettings':'channelSettings')+'.visible',value);else if(scope==='Selected'&&!globalRole(role))targetT().visible=value;else{state[showKeys[role]]=value;for(let it of state.items)if(it.text[role])delete it.text[role].visible}}
function enableContent(k,i,v){if(!String(v??'').trim())return;markConfigured(k);if(Object.values(barRoles).includes(k))state.bars[k==='topBarText'?'Top':'Bottom'].enabled=true;if(k==='rating'||k==='channel'){let key=k==='rating'?'valueSettings':'channelSettings',global=k==='rating'?'showRating':'showChannel';if(state[key].visible===false)state[key].visible=true;state[global]=true;if(state.items[i]?.[key]?.visible===false)state.items[i][key].visible=true}else if(showKeys[k]){state[showKeys[k]]=true;if(state.items[i]?.text[k]?.visible===false)state.items[i].text[k].visible=true}}
function setItemContent(i,k,v){let it=state.items[i];if(!it)return;if(k==='time'&&state.autoTime){state.items.forEach((q,j)=>q.time=time(j));state.autoTime=false}if(k==='date')v=smartDateDisplay(v);it[k]=v;enableContent(k,i,v)}
function contentUI(){let global=globalRole(role),name=roleNames[role],h='';if(role==='legend')return h+button('Edit legend items','tool:Channels','wide');if(!global)h+='<label class=stField><span class=stLabel>Editing text for</span><select aria-label="Editing text for" data-path=contentIndex>'+state.items.map((it,i)=>'<option value="'+i+'" '+(selected===i?'selected':'')+'>Photo '+(i+1)+(it.name?' · '+safe(it.name):'')+'</option>').join('')+'</select></label>';if(role==='rank')return h+field('Custom rank (blank = automatic)','item.rank',state.items[selected].rank||'')+'<p class=stNote>Automatic rank follows photo order.</p>';if(role==='date'){const iso=smartDateISO(state.items[selected].date);h+='<label class=stField><span class=stLabel>Choose date</span><span class=stDateControl><input type=date data-path="item.date" aria-label="Choose date" lang="en-GB" value="'+safe(iso)+'" onclick="try{this.showPicker?.()}catch{}"><span class=stDateDisplay aria-hidden=true>'+safe(iso?smartDateDisplay(iso):'DD/MM/YYYY')+'</span></span></label><p class=stNote>Poster date format: DD/MM/YYYY</p>';}if(role==='time')h+='<p class=stNote>Default timings are editable examples. Automatic times can generate a schedule.</p>'+check('Automatic times','autoTime',state.autoTime)+(state.autoTime?field('Start time','start',state.start,'time')+field('End time (optional)','endTime',state.endTime||'','time')+range('Interval (minutes)','interval',state.interval,5,180,5):'');return h+'<label class=stField><span class=stLabel>'+safe(name)+(name.endsWith('text')?'':' text')+'</span><textarea data-path="contentText" aria-label="'+safe(name)+(name.endsWith('text')?'':' text')+'" placeholder="'+(role==='date'?'DD/MM/YYYY':'Type in Kannada or English')+'" rows=2>'+safe(currentRoleText())+'</textarea></label>'}
function precise(label,path,v,min,max){return '<div class=stPrecise>'+range(label,path,v,min,max)+'<div class=stNumberRow><button aria-label="Decrease '+safe(label)+'" data-act="nudge:'+safe(path)+':-1">−</button><input aria-label="'+safe(label)+' value" data-path="'+safe(path)+'" type=number min="'+min+'" max="'+max+'" step=1 value="'+v+'"><button aria-label="Increase '+safe(label)+'" data-act="nudge:'+safe(path)+':1">＋</button></div></div>'}

function color(label,path,v,stop=false){v=hexOK(v)?v:'#000000';return '<div class=stColorRow><span>'+safe(label)+'</span><button class=stInk data-ink-label="'+safe(label)+'" aria-label="'+safe(label)+'" data-act="'+(stop?'paintStop':'paint')+':'+safe(path)+':'+safe(v)+'"><span style="background:'+v+'"></span>'+v.toUpperCase()+' ＋</button></div>'}
function swatches(path,v){return '<div class=stColors>'+palette.map(x=>'<button style="--swatch:'+x+'" title="'+x+'" aria-label="'+x+'" class="stColorChip '+(v===x?'chosen':'')+'" data-act="swatch:'+safe(path)+':'+x+'"></button>').join('')+'<button class=spectrum data-act="paint:'+safe(path)+':'+safe(v||'#000000')+'" aria-label="Custom colour">＋</button></div>'}
function textShadowUI(o,key='shadow'){let a=o[key]||shadow();return check('Enable shadow','text.'+key+'.enabled',a.enabled)+color('Shadow colour','text.'+key+'.color',a.color)+range('Opacity','text.'+key+'.opacity',a.opacity,0,100)+range('Blur','text.'+key+'.blur',a.blur,0,50)+range('X offset','text.'+key+'.x',a.x,-50,50)+range('Y offset','text.'+key+'.y',a.y,-50,50)}
function placementUI(){let o=currentText();if(['name','time','date'].includes(role))return select('Text placement','text.placement',o.placement,positions)+range('Space from photo shape','text.photoGap',o.photoGap,0,80);if(['rating','channel'].includes(role)){let key=role==='rating'?'valueSettings':'channelSettings',cfg=scope==='Selected'?settings(selected,key):state[key];return select('Position',key+'.position',cfg.position,role==='channel'?['With value',...positions]:positions)+range('Space from photo shape',key+'.gap',cfg.gap,0,80)}return ''}
function textEditor(includeRole=true,includeScope=true,showVisibility=true){let o=currentText(),h=(includeRole?rolePicker():'')+'<div class=stEditorTitle><h3>'+safe(roleNames[role])+'</h3>'+(showVisibility?check('Show','textVisible',roleVisible()):'')+'</div>';
if(includeScope&&!globalRole(role))h+=scopeUI();
if(includeRole&&['title','subtitle'].includes(role))h+=contentUI();
h+='<div class=stFontRow><button class=stFontPick data-act="fonts">'+I('type')+'<span style="font-family:'+safe(o.font)+'">'+safe(o.font)+'</span>⌄</button><div class=step><button class=flat aria-label="Smaller font" data-act="fontStep:-2">−</button><input id=stFontNumber aria-label="Font size value" type=number min=1 max=500 step=1 data-path="text.size" value="'+o.size+'"><button class=flat aria-label="Larger font" data-act="fontStep:2">＋</button></div></div>'+range('Font size','text.size',o.size,1,500)+'<div class=stLabel>Text colour</div>'+swatches('text.color',o.color)+color('Custom colour','text.color',o.color)+'<div class="stRow stFastFormat">'+button('Bold','textToggle:bold',o.weight>=700?'active':'')+button('Italic','textToggle:italic',o.italic?'active':'')+button('Underline','textToggle:under',o.under?'active':'')+'</div>';
if(role==='time'&&state.autoTime)h+=select('Time format','timeFormat',state.timeFormat,['12-hour (AM/PM)','12-hour (no AM/PM)','24-hour']);
if(includeRole&&['name','time','date','rating','channel'].includes(role))h+='<div class=stDirectSpacing>'+placementUI()+'</div>';
if(includeRole&&!['title','subtitle','legend'].includes(role))h+=group(role==='time'?'Edit times':role==='rank'?'Rank numbering':role==='channel'?'Edit channel names':'Edit '+roleNames[role].toLowerCase(),role==='channel'?button('Manage channel names & colours','legendOpen:names','wide')+button('Assign channels to photos','legendOpen:assign','wide')+contentUI():contentUI());
h+='<div class="stRow stPaintModes">'+button('Solid','textPaint:false',!o.gradient&&o.effect==='Plain'?'active':'')+button('Gradient','textPaint:true',o.gradient?'active':'')+button('3D / Effects','openGroup:3D & text effects',o.effect!=='Plain'?'active':'')+'</div>';
if(o.gradient)h+=color('Start colour','text.color',o.color,true)+select('Gradient colours','text.gradientStops',o.gradientStops,[2,3])+(o.gradientStops===3?color('Middle colour','text.mid',o.mid):'')+color('End colour','text.end',o.end)+range('Angle','text.gradientAngle',o.gradientAngle,0,360)+check('Radial gradient','text.radial',o.radial);
h+=group('More formatting',check('Auto-fit text','text.fit',o.fit)+button('Strikethrough','textToggle:strike',o.strike?'active':'')+select('Weight','text.weight',o.weight,[100,200,300,400,500,600,700,800,900])+select('Alignment','text.align',o.align,['left','center','right'])+range('Letter spacing','text.letter',o.letter,-3,24,.5)+range('Word spacing','text.word',o.word,0,40)+range('Line height','text.line',o.line,.8,2.5,.05)+range('Text opacity','text.opacity',o.opacity,0,100));
h+=group('3D & text effects','<div class=stGrid>'+looks.map(n=>'<button class="stEffect '+(o.effect===n?'active':'')+'" data-act="effect:'+safe(n)+'"><b style="background-image:linear-gradient('+((metallic[n]||['#a3c8c0','#345e56']).join(','))+')">Aa</b>'+safe(n)+'</button>').join('')+'</div>'+(stMetallic[o.effect]?range('Reflection position','text.shine',o.shine,5,95):'')+range('Curvature','text.curve',o.curve,-50,50)+range('Depth','text.depth',o.depth,1,14)+(['3D','Long shadow'].includes(o.effect)?color('3D depth colour','text.depthColor',o.depthColor):''));
h+=group('Text background','<div class=stGrid>'+bgNames.map(n=>'<button class="stEffect '+((!o.bg&&n==='None')||(o.bg&&o.bgDesign===n)?'active':'')+'" data-act="bgDesign:'+safe(n)+'">'+safe(n)+'</button>').join('')+'</div>'+check('Show background','text.bg',o.bg)+color('Background colour / gradient','text.bgColor',o.bgColor)+(o.bgGrad?color('Start colour','text.bgColor',o.bgColor,true):'')+color('Second colour','text.bgEnd',o.bgEnd)+check('Gradient background','text.bgGrad',o.bgGrad)+range('Opacity','text.bgOpacity',o.bgOpacity,0,100)+range('Corners','text.radius',o.radius,0,100)+range('X padding','text.padX',o.padX,0,100)+range('Y padding','text.padY',o.padY,0,100));

h+=group('Outline & shadow',range('Outline width','text.stroke',o.stroke,0,18)+color('Outline colour','text.strokeColor',o.strokeColor)+range('Second outline','text.outer',o.outer,0,15)+color('Second outline colour','text.outerColor',o.outerColor)+textShadowUI(o));
h+=group('Background shadow',textShadowUI(o,'bgShadow'));
h+=group('Position & fine adjustment',precise('Horizontal position','text.x',o.x,-500,500)+precise('Vertical position','text.y',o.y,-500,500)+button('Reset position','resetTextPosition','wide')+'<p class=stNote>Drag text directly on the preview or use the fine controls.</p>');
h+=group('Presets & favourites','<div class=stRow>'+['Thumbnail','News','Instagram','Cinema'].map(n=>button(n,'preset:'+n)).join('')+'</div><div class=stRow>'+button('Copy style','copyStyle')+button('Paste style','pasteStyle')+button('Save favourite','saveStyle')+button('Load favourite','loadStyle')+'</div>');return h}
function valueFields(){return '<div class=stValueRows>'+state.items.map((it,i)=>'<div class=stValueRow><button class="'+(i===selected?'active':'')+'" data-act="pick:'+i+'">'+(it.photo?photoThumb(i):i+1)+'</button><input aria-label="Value '+(i+1)+'" placeholder="Value '+(i+1)+'" data-path="items.'+i+'.rating" value="'+safe(it.rating??'')+'"></div>').join('')+'</div>'}
function channelFields(){return '<div class=stValueRows>'+state.items.map((it,i)=>'<div class=stValueRow><button class="'+(i===selected?'active':'')+'" data-act="pick:'+i+'">'+(it.photo?'<img src="'+safe(it.photo)+'">':i+1)+'</button><input aria-label="Category label '+(i+1)+'" list=stChannelNames data-path="items.'+i+'.channel" value="'+safe(it.channel)+'"></div>').join('')+'</div><datalist id=stChannelNames>'+channelList().map(n=>'<option value="'+safe(n)+'">').join('')+'</datalist>'}
function channelList(){return [...new Set([...state.items.map(i=>String(i.channel||'')).filter(Boolean),...Object.keys(state.channelColors)])]}
function channelRename(old,name){name=String(name).trim();if(!name||old===name)return false;if(channelList().includes(name)){msg('That channel name already exists');return false}let colour=Object.hasOwn(state.channelColors,old)?state.channelColors[old]:'#ffffff';let next={...state.channelColors};delete next[old];Object.defineProperty(next,name,{value:colour,writable:true,enumerable:true,configurable:true});state.channelColors=next;if(Object.hasOwn(state.legendVisible||{},old)){state.legendVisible[name]=state.legendVisible[old];delete state.legendVisible[old]}for(let item of state.items)if(item.channel===old)item.channel=name;return true}
function channelRows(){return '<div class=stChannelRows>'+channelList().map(ch=>{let n=state.items.filter(i=>i.channel===ch).length,colorHex=state.channelColors[ch]||'#ffffff';return '<div class=stChannelRow><button class=stChannelSwatch style="--swatch:'+safe(colorHex)+'" aria-label="Colour for '+safe(ch)+'" data-act="paint:channelColor.'+safe(ch)+':'+safe(colorHex)+'"></button><div><input aria-label="Channel name '+safe(ch)+'" data-path="renameChannel.'+safe(encodeURIComponent(ch))+'" value="'+safe(ch)+'" maxlength=80><small>'+n+' '+(n===1?'photo':'photos')+'</small></div>'+switchLine('Show','legendVisible.'+encodeURIComponent(ch),state.legendVisible?.[ch]!==false)+'</div>'}).join('')+'</div><div class=stAddChannel><input data-path="newChannel" aria-label="New channel name" placeholder="New channel name">'+button('Add','addChannel')+'</div>'}
function legendPanel(){let s=state,h=rolePicker()+tabs([['names','Names & colours'],['style','Text style'],['assign','Assign photos']],legendTab,'legendTab');if(legendTab==='names')h+=check('Show legend','showLegend',s.showLegend)+'<p class=stNote>Tap a channel name or its colour to edit.</p>'+channelRows()+check('Use channel colours for photo borders','channelBorder',s.channelBorder)+select('Legend position','legendPos',s.legendPos,['Top','Bottom'])+range('Space between colour box and text','legendGap',s.legendGap,0,25)+button('Style legend text','legendTab:style','wide');else if(legendTab==='style')h+=textEditor(false,false,true)+group('Legend position & colour box',select('Legend position','legendPos',s.legendPos,['Top','Bottom'])+range('Space between colour box and text','legendGap',s.legendGap,0,25))+button('Names & colours','legendTab:names','wide');else h+='<p class=stNote>Choose or type the channel for each photo. Rename a channel in Names & colours to update every matching photo.</p>'+channelFields()+button('Manage names & colours','legendTab:names','wide')+button('Channel text style','roleTool:channel','wide');return h}
function layoutChips(){return '<div class=stSubnav>'+[['Layout','Arrange'],['Shapes','Shapes'],['Spacing','Spacing'],['Borders','Borders'],['Background','Background'],['Shadow','Shadow']].map(([t,n])=>button(n,'tool:'+t,tool===t?'active':'')).join('')+'</div>'}
function rampAllowed(p){return ['text.color','text.bgColor','bg','overlay.color','visual.borderColor','outerColor','barColor'].includes(p)}
// Primary paint selects the whole fill. Individual gradient-stop edits deliberately bypass mode changes.
function solidTextMode(key,matches,replacement){
 const base=state.text[role],perPhoto=!globalRole(role);
 if(scope==='Selected'&&perPhoto){if(matches(currentText()[key]))assign('text.'+key,replacement);return}
 if(matches(base[key]))base[key]=replacement;
 if(perPhoto)for(const it of state.items){let o=it.text[role];if(o&&matches(o[key]))o[key]=replacement}
}
function solidPhotoMode(key,base,overrides){
 if(scope==='Selected'){if((overrides[selected]?.[key]??base[key])==='Gradient')assign(key==='borderType'?'visual.borderType':'overlay.type','Solid');return}
 if(base[key]==='Gradient')base[key]='Solid';
 for(const o of overrides)if(o?.[key]==='Gradient')o[key]='Solid';
}
function solidInk(path){
 if(path==='text.color'){assign('text.gradient',false);solidTextMode('effect',v=>!!stMetallic[v],'Plain')}
 else if(path==='text.bgColor'){
  assign('text.bgGrad',false);solidTextMode('bgDesign',v=>v==='Gradient','Rounded');
  if(role==='rating'){
   if(scope==='Selected'){if(valueConfig().design==='Royal Gold')assign('valueSettings.design','Classic')}
   else{if(state.valueSettings.design==='Royal Gold')state.valueSettings.design='Classic';for(const it of state.items)if(it.valueSettings.design==='Royal Gold')it.valueSettings.design='Classic'}
  }
 }
 else if(path==='bg')assign('bgMode','Solid');
 else if(path==='visual.borderColor')solidPhotoMode('borderType',state.visual,state.items.map(it=>it.visual));
 else if(path==='outerColor'&&(state.outerType==='Gradient'||frameMetals[state.outerType]))assign('outerType','Solid');
 else if(path==='barColor')assign('barGradient',false);
 else if(path==='overlay.color')solidPhotoMode('type',state.overlays[overlayTarget]||overlayDefault(overlayTarget),state.items.map(it=>it.overlays?.[overlayTarget]));
}
function inkIsGradient(path){
 if(path==='text.color')return currentText().gradient||!!stMetallic[currentText().effect];
 if(path==='text.bgColor')return currentText().bgGrad||currentText().bgDesign==='Gradient'||(role==='rating'&&valueConfig().design==='Royal Gold');
 if(path==='bg')return ['Gradient','Glass'].includes(state.bgMode);
 if(path==='visual.borderColor')return currentVisual().borderType==='Gradient';
 if(path==='outerColor')return state.outerType==='Gradient'||!!frameMetals[state.outerType];
 if(path==='barColor')return activeBar().gradient;
 if(path==='overlay.color')return (scope==='Selected'?overlayFor(selected,overlayTarget):state.overlays[overlayTarget])?.type==='Gradient';
 return false
}
function inkLabel(path,stop){
 const labels={'text.color':roleNames[role]+' text','text.bgColor':roleNames[role]+' background','text.mid':roleNames[role]+' · Middle color','text.end':roleNames[role]+' · End color','text.q1':roleNames[role]+' · 25% color','text.q3':roleNames[role]+' · 75% color','text.bgEnd':roleNames[role]+' background · End color','visual.borderEnd':'Photo border · End color','outerEnd':'Frame border · End color','overlay.gradientStart':overlayTarget+' overlay · Start color','overlay.middle':overlayTarget+' overlay · Middle color','overlay.end':overlayTarget+' overlay · End color','barEnd':'Bar · End color','bgEnd':'Poster background · End color','bg':'Poster background','overlay.color':overlayTarget+' overlay','visual.borderColor':'Photo border','outerColor':'Frame border','barColor':'Bar'};
 return (labels[path]|| (path.startsWith('text.')?roleNames[role]+' colour':path.startsWith('channelColor.')?'Colour for '+path.slice(13):'Choose colour'))+(stop?' · Start color':'')
}
function applyInk(path,value,ramp=null,asStop=false){if(overlayInk(path,value,ramp,asStop))return;if(!ramp&&!asStop&&rampAllowed(path))solidInk(path);assign(path,value);if(path==='text.color'&&ramp)solidTextMode('effect',v=>!!stMetallic[v],'Plain');if(path==='text.bgColor'||path==='text.bgEnd')assign('text.bg',true);if(path==='overlay.color')assign('overlay.enabled',true);if(path==='shadow.color')assign('shadow.enabled',true);if(path==='text.shadow.color')assign('text.shadow.enabled',true);if(path==='text.bgShadow.color'){assign('text.bg',true);assign('text.bgShadow.enabled',true)}if(ramp&&rampAllowed(path)){if(path==='text.color'){assign('text.gradient',true);assign('text.gradientStops',3);assign('text.color',ramp[0]);assign('text.mid',ramp[1]);assign('text.end',ramp[2])}else if(path==='bg'){assign('bgMode','Gradient');assign('bg',ramp[0]);assign('bgEnd',ramp[2])}else if(path==='text.bgColor'){assign('text.bgGrad',true);assign('text.bgColor',ramp[0]);assign('text.bgEnd',ramp[2])}else if(path==='visual.borderColor'){assign('visual.borderType','Gradient');assign('visual.borderColor',ramp[0]);assign('visual.borderEnd',ramp[2])}else if(path==='outerColor'){assign('outerType','Gradient');assign('outerColor',ramp[0]);assign('outerEnd',ramp[2])}else if(path==='barColor'){assign('barGradient',true);assign('barColor',ramp[0]);assign('barEnd',ramp[2])}else{assign('overlay.type','Gradient');assign('overlay.count',3);assign('overlay.color',ramp[0]);assign('overlay.middle',ramp[1]);assign('overlay.end',ramp[2])}}}
function liveInk(value,ramp=null){if(!paintView||!hexOK(value))return;if(!paintView.recorded){remember();paintView.recorded=true}paintView.value=ramp?ramp[0]:value;paintView.ramp=ramp;applyInk(paintView.path,value,ramp,paintView.stop);let status=el('stInkMode');if(status)status.textContent=inkIsGradient(paintView.path)?'Gradient applied':'Solid color applied';schedule();later()}
function paintPanel(){let v=paintView.value,p=paintView.path,mode=paintView.mode;let h='<div class=stPickerHeader><b>'+safe(paintView.label||'Choose colour')+'</b>'+button('Done','paintApply','primary')+'</div>'+(rampAllowed(p)&&!paintView.stop?'<div class=stPaintHint><b id=stInkMode>'+(inkIsGradient(p)?'Gradient applied':'Solid color applied')+'</b><span>Solid swatches replace the whole gradient.</span></div>':'')+'<div class=stInkHead><input type=color id=stNativeInk value="'+v+'" aria-label="Custom colour"><input id=stHex value="'+v+'" maxlength=7 aria-label="HEX colour"><button data-act="paintStar" aria-label="Save colour">'+(favouriteInks.includes(v)?'★':'☆')+'</button></div><div class=stRow>'+['Bright','Soft','Gradients','Saved','Metallic'].map((n,i)=>(i===2||i===4)&&(!rampAllowed(p)||paintView.stop)?'':button(n,'paintMode:'+i,mode===i?'active':'')).join('')+'</div>';let colors=[];if(mode<2){for(let i=0;i<10;i++)colors.push(pickerShade(0,0,1-i/9));for(let l of [.94,.84,.73,.62,.5,.39,.29,.18])for(let hu of [0,25,49,89,139,174,204,232,270,327])colors.push(pickerShade(hu+mode*12,mode?.48:.91,l))}else if(mode===3)colors=[...new Set([...favouriteInks,...recentColors()])];if(mode===4)h+='<div class=stDesignGrid>'+Object.entries(stMetallic).map(([name,a])=>{let ramp=[a[0],a[Math.floor(a.length/2)],a[a.length-1]];return '<button class=stDesign data-act="ramp:'+ramp.join(',')+'"><span class=stThemeSwatch style="background:linear-gradient(90deg,'+a.join(',')+')"></span>'+safe(name)+'</button>'}).join('')+'</div>';else if(mode===2)h+='<div class=stRampGrid>'+mapBlends.map(a=>'<button aria-label="'+a.join(' ')+'" class=stColorChip style="--swatch:linear-gradient(110deg,'+a.join(',')+')" data-act="ramp:'+a.join(',')+'"></button>').join('')+'</div>';else h+='<div class=stInkGrid>'+colors.map(c=>'<button aria-label="'+c+'" style="--swatch:'+c+'" class="stColorChip '+(v===c?'chosen':'')+'" data-act="paintColor:'+c+'"></button>').join('')+'</div>';return h}
function fontPanel(){return '<div class=stFontContext><b>'+safe(roleNames[role])+' font</b><small>'+safe(globalRole(role)?roleNames[role]+' only':scope==='Selected'?'Photo '+(selected+1)+' only':'All photos')+'</small></div><div class=stRow>'+button('Back','fontsClose')+button('Import font','font','primary')+'</div><input id=stFontSearch type=search placeholder="Search fonts" aria-label="Search fonts">'+fontEncodingUI(currentText().font)+'<div class=stFonts>'+getFontList().map(n=>'<button data-font-name="'+safe(n)+'" data-act="setFont:'+safe(n)+'" class="'+(currentText().font===n?'active':'')+'"><span style="font-family:'+safe(n)+'">'+sampleHTML(n,currentRoleText()||'ನಮಸ್ಕಾರ',currentText().weight)+'</span><small>'+safe(fontName(n))+(validFamily(n)?' · '+safe(fontModeLabel(n)):'')+'</small></button>').join('')+'</div>'}
let previousPanel='',copyStyle=null,panelMemory=new Map(),valueTab='entry',legendTab='names';
/* Smart Templates V2: a contextual inspector. No Photo Editor UI is reused. */
let textPage='Content',valueDesignPage='Box', photoPage='Manage', layoutPage='Arrange', stylePage='Background';
const valuePresets={
 'Golden badge':{bgColor:'#3c2b15',bgEnd:'#7b5c2b',bgGrad:true,radius:8,bgBorder:true,bgBorderColor:'#f6e1a6'},
 'Silver badge':{bgColor:'#293746',bgEnd:'#536677',bgGrad:true,radius:8,bgBorder:true,bgBorderColor:'#e8eff5'},
 'Platinum badge':{bgColor:'#303545',bgEnd:'#5a6475',bgGrad:true,radius:8,bgBorder:true,bgBorderColor:'#eef2fa'},
 'Black gold':{bgColor:'#171713',bgEnd:'#514025',bgGrad:true,radius:4,bgBorder:true,bgBorderColor:'#d2ac62'},
 'Champagne glass':{bgColor:'#554435',bgEnd:'#79664c',bgGrad:true,radius:13,bgOpacity:70,bgBorder:true,bgBorderColor:'#eedeb6'},
 'Metallic ribbon':{bgColor:'#4d3b21',bgEnd:'#806133',bgGrad:true,radius:0},
 'Transparent glass':{bgColor:'#4f7285',bgEnd:'#9bb8c5',bgGrad:true,radius:12,bgOpacity:35,bgBorder:true,bgBorderColor:'#dceef4'},
 'Gradient capsule':{bgColor:'#1a2a51',bgEnd:'#535a92',bgGrad:true,radius:40},
 'Corner outline':{bgColor:'#18253a',bgEnd:'#18253a',bgBorder:true,bgBorderColor:'#e7c979',bgBorderWidth:2},
 'Floating value':{bgOpacity:0,bgBorder:false},
 'Minimal underline':{bgBorderColor:'#e7c979',bgBorderWidth:2},
 'Soft shadow badge':{bgColor:'#1b2c43',bgEnd:'#30445e',bgGrad:true,radius:9,bgShadow:{...shadow(),enabled:true,opacity:42,blur:14,x:0,y:4}},
 'Cinematic value box':{bgColor:'#14181b',bgEnd:'#333e48',bgGrad:true,radius:5,bgBorder:true,bgBorderColor:'#67788a'}
};
const valueDesigns=['Classic','Royal Gold','Full-width','Gradient Fade','Glass','Capsule','Outline','Ribbon','Double Border','Cut Corner','Underline','Minimal','Legacy',...Object.keys(valuePresets)];
const photoPages=[['Manage','Photos'],['Shapes','Shape'],['Crop','Crop'],['Borders','Border'],['Overlay','Overlay'],['Shadow','Shadow']];
const textPages=[['Content','Text'],['Designs','Designs'],['Format','Font'],['Color','Color'],['Position','Position'],['Advanced','More']];
const layoutPages=[['Arrange','Arrange'],['Spacing','Spacing'],['Visibility','Visibility'],['Bar','Bar']];
const stylePages=[['Background','Background'],['Frame','Frame'],['Theme','Theme'],['Project','Project']];
const switchLine=(label,path,v)=>'<label class="stSwitch"><span>'+safe(label)+'</span><input type="checkbox" data-path="'+safe(path)+'" '+(v?'checked':'')+'><span aria-hidden="true" class=stTrack></span></label>';
const switchGroup=(label,path,v,body)=>group(label,switchLine('Enabled',path,v)+body);
const subbar=(pages,current,action)=>'<div class=stContext>'+pages.map(([k,n])=>button(n,action+':'+k,k===current?'active':'')).join('')+'</div>';
const sectionTitle=(name,small='')=>'<div class=stSectionTitle><h2>'+safe(name)+'</h2>'+(small?'<span>'+safe(small)+'</span>':'')+'</div>';
const textBox=(label,body)=>'<div class=stCard><h3>'+safe(label)+'</h3>'+body+'</div>';
const numericRow=(label,path,v,min,max,step=1)=>'<div class=stNumeric>'+range(label,path,v,min,max,step)+'<input type=number aria-label="'+safe(label)+' precise value" data-path="'+safe(path)+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+safe(v)+'"></div>';
function selectRoleUI(){return '<div class=stRoleGrid>'+Object.entries(roleNames).map(([k,n])=>button(n,'textRole:'+k,role===k?'active':'')).join('')+'</div>'}
function photoScope(){return scopeUI()}
function shapeGallery(v,names){return '<div class=stGrid>'+names.map(n=>'<button class="stShape '+(v.shape===n?'active':'')+'" aria-pressed="'+(v.shape===n)+'" data-act="shape:'+safe(n)+'"><canvas width=288 height=174 data-shape="'+safe(n)+'"></canvas><span>'+safe(n)+'</span></button>').join('')+'</div>'}
function designGallery(o){return '<div class="stDesignGrid">'+stLooks.map(n=>'<button class="stDesign '+(o.effect===n?'active':'')+'" data-act="effect:'+safe(n)+'"><canvas width=144 height=76 data-text-design="'+safe(n)+'"></canvas><span>'+safe(n==='Plain'?'Classic':n)+'</span></button>').join('')+'</div>'}
function valueGallery(cfg){return '<div class=stDesignGrid>'+valueDesigns.map(n=>'<button class="stDesign '+(cfg.design===n?'active':'')+'" data-act="valueDesign:'+safe(n)+'"><canvas width=144 height=98 data-value-design="'+safe(n)+'"></canvas><span>'+safe(n==='Legacy'?'Custom box':n)+'</span></button>').join('')+'</div>'}
function valueConfig(){return {...valueDefault(),...(scope==='Selected'?settings(selected,'valueSettings'):state.valueSettings)}}
function valuePosition(showAlign=true){let a=valueConfig();return (showAlign?button('Align all values','alignValues','wide'):'')+select('Placement','valueSettings.position',a.position,positions)+numericRow('Distance from photo edge','valueSettings.gap',a.gap,0,80)}
function formatUI(o){return '<div class=stFontRow><button class=stFontPick data-act="fonts">'+I('type')+'<span style="font-family:'+safe(o.font)+'">'+safe(o.font)+'</span>⌄</button><div class=step><button class=flat aria-label="Smaller font" data-act="fontStep:-2">−</button><input id=stFontNumber aria-label="Font size value" type=number min=1 max=500 step=1 data-path="text.size" value="'+o.size+'"><button class=flat aria-label="Larger font" data-act="fontStep:2">＋</button></div></div>'+numericRow('Font size','text.size',o.size,1,500)+'<div class="stRow stFastFormat">'+button('Bold','textToggle:bold',o.weight>=700?'active':'')+button('Italic','textToggle:italic',o.italic?'active':'')+button('Underline','textToggle:under',o.under?'active':'')+button('Strike','textToggle:strike',o.strike?'active':'')+'</div>'+select('Weight','text.weight',o.weight,[100,200,300,400,500,600,700,800,900])+select('Alignment','text.align',o.align,['left','center','right','justify'])+switchLine('Auto-fit text','text.fit',o.fit)}
function textColors(o){return '<div class="stRow stPaintModes">'+button('Solid','textPaint:false',!o.gradient&&!stMetallic[o.effect]?'active':'')+button('Gradient','textPaint:true',o.gradient?'active':'')+button('Metallic','metallicDesigns',stMetallic[o.effect]?'active':'')+'</div>'+(!o.gradient?swatches('text.color',o.color):'')+color('Text color / gradient','text.color',o.color)+(o.gradient?color('Start color','text.color',o.color,true)+select('Gradient colors','text.gradientStops',o.gradientStops,[2,3,5])+(o.gradientStops===5?color('25% color','text.q1',o.q1):'')+(o.gradientStops>=3?color('Middle color','text.mid',o.mid):'')+(o.gradientStops===5?color('75% color','text.q3',o.q3):'')+color('End color','text.end',o.end)+direction('text.gradientAngle',o.gradientAngle)+resetBtn('textGradient')+switchLine('Radial gradient','text.radial',o.radial)+switchLine('Reverse colors','text.reverseGradient',o.reverseGradient):'')+(stMetallic[o.effect]?numericRow('Reflection position','text.shine',o.shine,5,95):'')}
function textBackground(o){return switchLine('Show text background','text.bg',o.bg)+'<div class=stGrid>'+bgNames.map(n=>button(n,'bgDesign:'+n,((!o.bg&&n==='None')||(o.bg&&o.bgDesign===n))?'active':'')).join('')+'</div>'+color('Background color / gradient','text.bgColor',o.bgColor)+switchLine('Gradient background','text.bgGrad',o.bgGrad)+(o.bgGrad?color('Start color','text.bgColor',o.bgColor,true)+color('End color','text.bgEnd',o.bgEnd)+direction('text.bgAngle',o.bgAngle)+switchLine('Radial','text.bgRadial',o.bgRadial):'')+numericRow('Opacity','text.bgOpacity',o.bgOpacity,0,100)+numericRow('Corner radius','text.radius',o.radius,0,100)+numericRow('Horizontal padding','text.padX',o.padX,0,100)+numericRow('Vertical padding','text.padY',o.padY,0,100)+switchLine('Background border','text.bgBorder',o.bgBorder)+color('Border color','text.bgBorderColor',o.bgBorderColor)+numericRow('Border thickness','text.bgBorderWidth',o.bgBorderWidth,0,20)+numericRow('Border opacity','text.bgBorderOpacity',o.bgBorderOpacity,0,100)}
function bgDesignControls(o,cfg){return switchLine('Show value background','valueSettings.boxVisible',cfg.boxVisible!==false)+button('Align all values','alignValues','wide')+valueGallery(cfg)+valuePosition(false)+group('Box appearance',numericRow('Box width (%)','valueSettings.width',cfg.width,10,100)+numericRow('Box height','valueSettings.height',cfg.height,8,160)+color('Box color / gradient','text.bgColor',o.bgColor)+switchLine('Gradient fill','text.bgGrad',o.bgGrad)+(o.bgGrad?color('Start color','text.bgColor',o.bgColor,true)+color('End color','text.bgEnd',o.bgEnd)+direction('text.bgAngle',o.bgAngle):'')+numericRow('Box opacity','text.bgOpacity',o.bgOpacity,0,100)+numericRow('Corner radius','text.radius',o.radius,0,80)+switchLine('Box border','text.bgBorder',o.bgBorder)+color('Box border color','text.bgBorderColor',o.bgBorderColor)+range('Box border width','text.bgBorderWidth',o.bgBorderWidth,0,20))+(cfg.design==='Gradient Fade'?textBox('Photo fade',color('Fade color','valueSettings.fadeColor',cfg.fadeColor)+numericRow('Fade height (%)','valueSettings.fadeHeight',cfg.fadeHeight,5,100)+numericRow('Fade opacity','valueSettings.fadeOpacity',cfg.fadeOpacity,0,100)):'')}
function shadowFields(o,key){const a=o[key]||shadow();return resetBtn(key==='shadow'?'textShadow':'bgShadow')+switchLine('Enabled','text.'+key+'.enabled',a.enabled)+color('Color','text.'+key+'.color',a.color)+numericRow('Opacity','text.'+key+'.opacity',a.opacity,0,100)+numericRow('Blur','text.'+key+'.blur',a.blur,0,60)+numericRow('X offset','text.'+key+'.x',a.x,-60,60)+numericRow('Y offset','text.'+key+'.y',a.y,-60,60)}
function richControls(o){return '<p class=stNote>Highlight words below, then apply a font, size and color. This does not change the rest of the text.</p><textarea id=stRunText aria-label="Select words" readonly>'+safe(currentRoleText())+'</textarea><label class=stField><span class=stLabel>Word font</span><select id=stRunFont>'+opt(getFontList(),o.font)+'</select></label><label class=stField><span class=stLabel>Word size</span><input id=stRunSize type=number min=1 max=500 value="'+o.size+'"></label><label class=stColorRow>Word color <input id=stRunColor type=color value="#ffcf35"></label><div class=stRow>'+button('Apply selected words','richApply','primary')+button('Clear word styles','richClear')+'</div><p class=stNote>'+o.runs.length+' styled selection'+(o.runs.length===1?'':'s')+'</p>'}
function advancedText(o){let lines=String(currentRoleText()||'').split('\n');return group('Selected words',richControls(o))+group('Outline & stroke',switchLine('Outline','text.strokeOn',o.strokeOn)+numericRow('Thickness','text.stroke',o.stroke,0,18)+color('Outline color','text.strokeColor',o.strokeColor)+numericRow('Outline opacity','text.strokeOpacity',o.strokeOpacity,0,100)+switchLine('Second outline','text.outerOn',o.outerOn)+numericRow('Thickness','text.outer',o.outer,0,15)+color('Second outline color','text.outerColor',o.outerColor)+numericRow('Opacity','text.outerOpacity',o.outerOpacity,0,100))+group('Text shadow',shadowFields(o,'shadow'))+group('Background & border',textBackground(o))+group('Background shadow',shadowFields(o,'bgShadow'))+group('Depth, glow & metallic',numericRow('Depth','text.depth',o.depth,1,14)+color('Depth color','text.depthColor',o.depthColor)+numericRow('Depth direction','text.depthAngle',o.depthAngle,0,360)+color('Glow color','text.glowColor',o.glowColor)+numericRow('Glow strength','text.glowSize',o.glowSize,0,50)+numericRow('Reflection position','text.shine',o.shine,5,95))+group('Spacing & curved text',numericRow('Letter spacing','text.letter',o.letter,-3,24,.5)+numericRow('Word spacing','text.word',o.word,0,40)+numericRow('Line height','text.line',o.line,.8,2.5,.05)+numericRow('Curvature','text.curve',o.curve,-100,100)+lines.map((_,i)=>'<div class=stLineControl><b>Line '+(i+1)+'</b>'+numericRow('X shift','lineOffset.'+i+'.0',o.lineOffsets?.[i]?.[0]||0,-250,250)+numericRow('Y shift','lineOffset.'+i+'.1',o.lineOffsets?.[i]?.[1]||0,-250,250)+'</div>').join(''))+group('Save & reuse style','<div class=stRow>'+button('Copy style','copyStyle')+button('Paste style','pasteStyle')+button('Save style','saveStyle')+button('Load style','loadStyle')+'</div>'+button('Reset appearance','resetAppearance','wide'))}
function legendControls(){let s=state;return channelRows()+group('Legend arrangement',select('Placement','legendPos',s.legendPos,['Top','Bottom'])+select('Arrangement','legendLayout',s.legendLayout,['Horizontal','Vertical'])+select('Alignment','legendAlign',s.legendAlign,['left','center','right'])+numericRow('Color box width','legendBoxW',s.legendBoxW,4,50)+numericRow('Color box height','legendBoxH',s.legendBoxH,4,50)+numericRow('Box corner radius','legendBoxRadius',s.legendBoxRadius,0,25)+numericRow('Color box to label','legendGap',s.legendGap,0,40)+numericRow('Space between items','legendItemGap',s.legendItemGap,0,50)+switchLine('Color photo borders by legend','channelBorder',s.channelBorder))+group('Assign legend items',channelFields())}
function headerSpacing(){let s=state;return numericRow('Title to subtitle gap','titleSubtitleGap',s.titleSubtitleGap??14,0,80)+numericRow('Header to photos gap','headerPhotoGap',s.headerPhotoGap??5,0,100)+button('Reset header spacing','resetHeaderSpacing','wide')}
function valueEffectSwitches(o,cfg){const ov=t=>scope==='Selected'?overlayFor(selected,t):state.overlays[t]||overlayDefault(t);return '<div class=stCard><h3>Value effects</h3>'+switchLine('Text shadow','text.shadow.enabled',o.shadow?.enabled)+switchLine('Value box shadow','text.bgShadow.enabled',o.bgShadow?.enabled)+switchLine('Behind-value overlay','valueOverlayEnabled',ov('Value').enabled)+(cfg.design==='Gradient Fade'?switchLine('Value fade','valueSettings.fadeEnabled',cfg.fadeEnabled):'')+group('Photo overlay',switchLine('Photo overlay','photoOverlayEnabled',ov('Photo').enabled))+button('Turn off value effects','valueEffectsOff','wide')+'</div>'}
function textInspector(){let s=state,o=currentText(),cfg=valueConfig(),h='<div class=stSelected>'+sectionTitle(roleNames[role]) +switchLine('Show','textVisible',roleVisible())+'</div>'+subbar(textPages,textPage,'textPage')+'<div class=stTextOpacity>'+numericRow('Text opacity (%)','text.opacity',o.opacity??100,0,100)+'</div>';
 if(role==='rating'&&['Content','Designs'].includes(textPage))h+=valueEffectSwitches(o,cfg);
 if(textPage==='Content'){
  if(role==='legend')h+=legendControls();
  else if(role==='rating')h+=valueFields()+group('Prefix, suffix & sort',field('Prefix','valueSettings.prefix',cfg.prefix)+field('Suffix','valueSettings.suffix',cfg.suffix)+button('Sort by value','sortRating','wide'));
  else if(role==='channel')h+=channelFields()+button('Manage legend','textRole:legend','wide');
  else{h+=contentUI();if(role==='subtitle')h+=textBox('Subtitle spacing',headerSpacing()+numericRow('Horizontal position','text.x',o.x,-500,500)+numericRow('Vertical position','text.y',o.y,-500,500)+numericRow('Line spacing','text.line',o.line,.8,2.5,.05));else if(role==='title')h+=group('Header spacing',headerSpacing())}
 }
 if(textPage==='Designs'){if(role==='rating')h+=subbar([['Box','Value box'],['Text','Text designs']],valueDesignPage,'valueDesignPage');if(role==='rating'&&valueDesignPage==='Box')h+=textBox('Value background designs',bgDesignControls(o,cfg));else{h+=embossUI(o)+textBox('Text designs',designGallery(o));if(stMetallic[o.effect])h+=numericRow('Metallic reflection','text.shine',o.shine,5,95)}}
 if(textPage==='Format')h+=formatUI(o)+resetBtn('font');
 if(textPage==='Color')h+=textColors(o);
 if(textPage==='Position'){
  if(role==='rating')h+=valuePosition()+(s.protect?'<p class=stNote>Inside values stay within the photo while Prevent overlap is on.</p>':'');
  else if(role==='title'||role==='subtitle')h+=textBox('Header spacing',headerSpacing())+numericRow('Line spacing','text.line',o.line,.8,2.5,.05);
  else if(['time','name','date','channel'].includes(role))h+=placementUI();
  if(role==='legend')h+=group('Legend layout',legendControls(),true);
  h+=numericRow('Horizontal position','text.x',o.x,-500,500)+numericRow('Vertical position','text.y',o.y,-500,500)+(Object.values(barRoles).includes(role)?switchLine('Free position outside bar','text.freeBarText',!!o.freeBarText):numericRow('Rotation','text.rotation',o.rotation,-180,180))+numericRow('Horizontal scale (%)','text.sx',o.sx,25,200)+numericRow('Vertical scale (%)','text.sy',o.sy,25,200)+button('Reset position','resetTextPosition','wide')
 }
 if(textPage==='Advanced')h+=advancedText(o);
 return h;
}
function borderInspector(v,outer=false){let s=state,pre=outer?'outer':'visual.',k=n=>outer?'outer'+n[0].toUpperCase()+n.slice(1):pre+n;
 return resetBtn(outer?'frame':'border')+((outer?s.outerType:v.borderType)==='Gradient'?direction(outer?'outerAngle':'visual.borderAngle',(outer?s.outerAngle:v.borderAngle)??45):'')+switchLine(outer?'Show poster frame':'Show border',outer?'outerEnabled':'visual.borderEnabled',outer?s.outerEnabled:v.borderEnabled)+((outer&&!s.outerEnabled)?'':select('Style',outer?'outerType':'visual.borderType',outer?s.outerType:v.borderType,outer?[...borderNames,...posterFrameTypes]:borderNames)+color('Color / gradient',outer?'outerColor':'visual.borderColor',outer?s.outerColor:scope==='Selected'?borderColor(selected):v.borderColor)+((outer?s.outerType:v.borderType)==='Gradient'?color('Start color',outer?'outerColor':'visual.borderColor',outer?s.outerColor:scope==='Selected'?borderColor(selected):v.borderColor,true):'')+(!['None','Solid','Dotted','Dashed'].includes(outer?s.outerType:v.borderType)&&!(outer&&frameMetals[s.outerType])?color((outer?s.outerType:v.borderType)==='Gradient'?'End color':'Secondary color',outer?'outerEnd':'visual.borderEnd',outer?s.outerEnd:v.borderEnd):'')+numericRow('Thickness',outer?'outerWidth':'visual.borderWidth',outer?s.outerWidth:v.borderWidth,0,40)+numericRow('Opacity',outer?'outerOpacity':'visual.borderOpacity',outer?s.outerOpacity:v.borderOpacity,0,100)+(!outer?switchLine('Use legend colors','channelBorder',s.channelBorder):''))
}
function photoShadow(v,outer=false){let a=outer?state.outerShadow:v.shadow;shadowTarget=outer?'Outer frame':'Photo';return resetBtn(outer?'outerShadow':'shadow')+switchLine('Show shadow','shadow.enabled',a.enabled)+color('Shadow color','shadow.color',a.color)+numericRow('Opacity','shadow.opacity',a.opacity,0,100)+numericRow('Blur','shadow.blur',a.blur,0,60)+numericRow('X offset','shadow.x',a.x,-60,60)+numericRow('Y offset','shadow.y',a.y,-60,60)}
const overlayPresets={
 'Soft bottom':{type:'Bottom',color:'#000000',height:55,opacity:72},
 'Soft top':{type:'Top',color:'#000000',height:48,opacity:68},
 'Soft left':{type:'Left',color:'#000000',height:50,opacity:65},
 'Soft right':{type:'Right',color:'#000000',height:50,opacity:65},
 'Dual edge fade':{type:'Both',height:100,opacity:70},
 'Cinematic shade':{type:'Cinematic',height:100,opacity:80},
 'Dark vignette':{type:'Vignette',height:100,opacity:75},
 'Centre spotlight':{type:'Radial',height:100,opacity:65,reverse:true},
 'Frosted overlay':{type:'Glass light',color:'#bcd2dc',height:100,opacity:40},
 'Soft white fade':{type:'Bottom',color:'#ffffff',height:48,opacity:75},
 'Transparent gradient':{type:'Gradient',gradientStart:'#18283e',end:'#18283e',count:2,startAlpha:0,endAlpha:100,height:100,opacity:75},
 'Radial gradient':{type:'Radial color',gradientStart:'#a9cbd9',color:'#a9cbd9',end:'#152941',height:100,opacity:70}
};
function smartOverlayGradient(c,o){
 if(o.type==='Glass light'){const g=c.createLinearGradient(-1,-1,1,1);g.addColorStop(0,rgba(o.color,62));g.addColorStop(.55,rgba(o.color,8));g.addColorStop(1,rgba(o.color,30));return g}
 if(o.type==='Radial color'){const g=c.createRadialGradient(0,0,0,0,0,1.4);g.addColorStop(0,o.reverse?o.end:o.color);g.addColorStop(1,o.reverse?o.color:o.end);return g}
 // For an arbitrary angle, use the full normalized box extent rather than a unit-radius segment.
 if(o.type==='Gradient'){const a=(Number(o.angle)||0)*Math.PI/180,x=Math.cos(a),y=Math.sin(a),d=Math.abs(x)+Math.abs(y);const g=c.createLinearGradient(-x*d,-y*d,x*d,y*d);const colors=+o.count===3?[o.color,o.middle,o.end]:[o.color,o.end],alphas=+o.count===3?[o.startAlpha??100,o.midAlpha??100,o.endAlpha??100]:[o.startAlpha??100,o.endAlpha??100];const start=(o.start??0)/100,span=Math.max(.01,((o.finish??100)-(o.start??0))/100);
  for(let j=0;j<=64;j++){let u=j/64,f=Math.pow(Math.max(0,Math.min(1,(u-start)/span)),100/Math.max(1,o.power??100));if(o.studioFade){const soft=Math.max(.01,(o.softness??100)/100);f=Math.min(1,Math.max(0,(f-.5)/soft+.5));f=f*f*(3-2*f)}if(o.reverse)f=1-f;const pos=f*(colors.length-1),i=Math.min(Math.floor(pos),colors.length-2),t=pos-i;const rgb=[1,3,5].map(b=>Math.round(parseInt(colors[i].slice(b,b+2),16)*(1-t)+parseInt(colors[i+1].slice(b,b+2),16)*t));g.addColorStop(u,'rgba('+rgb.join(',')+','+((alphas[i]*(1-t)+alphas[i+1]*t)/100)+')')}return g;
 }
 return overlayGradient(c,o);
}
let cineSmartIndex=0,cineSmartTimer=0,cineSmartInput='';
function smartCineDispatch(a,v,z){if(!state)return;let id=state.id;const apply=(a,v,z)=>{if(state?.id!==id)return;if(a==='select'){cineSmartIndex=+v;panel();return}let live=a==='set'&&(typeof z==='number'||/^#[0-9a-f]{6}$/i.test(z))&&v!=='mix',target=scope==='Selected'&&state.items[selected]?'photo:'+state.items[selected].id:'poster';
 const edit=()=>{state.cinemaLayers??=[];cineSmartIndex=cineMutate(state.cinemaLayers,cineSmartIndex,a,v,z,target)};
 if(live){if(cineSmartInput!==v){remember();cineSmartInput=v}edit();schedule();later();clearTimeout(cineSmartTimer);cineSmartTimer=setTimeout(()=>{cineSmartInput=''},250)}else{cineSmartInput='';change(edit)}};
 if(a==='png'||a==='replacePNG'){choose('image/png',false,async ([f])=>{try{apply(a,v,await cineImportPNG(f))}catch(e){msg(e.message)}});return}apply(a,v,z)}
function cineSmartPanel(){let ls=state.cinemaLayers||[];cineSmartIndex=Math.min(cineSmartIndex,Math.max(0,ls.length-1));return cineUI('smart',ls,cineSmartIndex,[['poster','Entire poster'],['all','All photos'],...state.items.map((it,i)=>[cinePhotoId(it),'Photo '+(i+1)])])}
function overlayTabBar(){return '<div class=stRow>'+button('Photo','overlayTarget:Photo',overlayTarget==='Photo'?'active':'')+button('Behind value','overlayTarget:Value',overlayTarget==='Value'?'active':'')+button('Cinematic','overlayTarget:Cinema',overlayTarget==='Cinema'?'active':'')+'</div>'}
function overlayInspector(){if(overlayTarget==='Cinema')return overlayTabBar()+cineSmartPanel();let a=scope==='Selected'?overlayFor(selected,overlayTarget):{...overlayDefault(overlayTarget),...state.overlays[overlayTarget]};let kinds=shadeKinds.filter(n=>n!=='Brush');
 return overlayTabBar()+switchLine('Show overlay','overlay.enabled',a.enabled)+(['Bottom','Top','Left','Right'].includes(a.type)?group('Fade direction','<div class=stRow>'+['Left','Top','Bottom','Right'].map((n,i)=>button(['←','↑','↓','→'][i],'fadeSide:'+n,a.type===n?'active':'')).join('')+'</div>'):'')+'<div class=stDesignGrid>'+kinds.map(n=>'<button class="stDesign '+(a.type===n?'active':'')+'" data-act="overlayType:'+safe(n)+'"><span class=stOverlaySample style="background:'+shadeSwatches[shadeKinds.indexOf(n)]+'"></span>'+safe(shadeNames[shadeKinds.indexOf(n)])+'</button>').join('')+Object.entries(overlayPresets).map(([name,p])=>'<button class=stDesign data-act="overlayPreset:'+safe(name)+'"><canvas width=144 height=76 data-overlay-preset="'+safe(name)+'"></canvas><span>'+safe(name)+'</span></button>').join('')+'</div>'+color('Overlay color / gradient','overlay.color',a.type==='Gradient'?(a.gradientStart||a.color):a.color)+(a.type==='Gradient'?color('Start color','overlay.gradientStart',a.gradientStart||a.color,true)+select('Gradient colors','overlay.count',a.count,[2,3])+(+a.count===3?color('Middle','overlay.middle',a.middle):'')+color('End color','overlay.end',a.end)+direction('overlay.angle',a.angle)+numericRow('Start opacity','overlay.startAlpha',a.startAlpha??100,0,100)+(+a.count===3?numericRow('Middle opacity','overlay.midAlpha',a.midAlpha??100,0,100):'')+numericRow('End opacity','overlay.endAlpha',a.endAlpha??100,0,100):'')+numericRow('Opacity','overlay.opacity',a.opacity,0,100)+numericRow('Fade height (%)','overlay.height',a.height,5,200)+(a.type==='Radial color'?color('Outer color','overlay.end',a.end):'')+(a.type==='Blur'?range('Blur','overlay.blur',a.blur,0,40):'')+group('Size and position',numericRow('Width (%)','overlay.width',a.width,5,200)+numericRow('Horizontal position','overlay.x',a.x,-50,150)+numericRow('Vertical position','overlay.y',a.y,-50,150)+numericRow('Rotation','overlay.rotation',a.rotation,-180,180))+group('Gradient adjustment',switchLine('Reverse','overlay.reverse',a.reverse)+range('Intensity','overlay.power',a.power,20,200)+range('Fade start','overlay.start',a.start,0,99)+range('Fade end','overlay.finish',a.finish,1,100)+range('Softness','overlay.softness',a.softness,0,100))+resetBtn('overlay')
}
const defaultsPhoto={opacity:100,brightness:100,contrast:100,saturation:100,blur:0}
const defaultsBG={bgOpacity:100,bgBrightness:100,bgContrast:100,bgBlur:0,bgZoom:1,bgX:0,bgY:0,bgFit:'Fill',tint:'None',tintA:'#000000',tintB:'#14284c',tintAngle:90,tintOpacity:40}
function capacity(){return (state.kind===0||state.kind===2?10:18)-state.items.filter(it=>it.photo).length}
function addTile(){return capacity()?'<button class="stAdd" data-act="upload" aria-label="Add photos">＋<small>'+capacity()+' left</small></button>':''}
function appendPhotos(list){
 for(const src of list){
  if(!capacity())break
  let idx=state.items.findIndex(it=>!it.photo)
  if(idx<0){idx=state.items.length;state.items.push(item(idx,state.kind))}
  state.items[idx].photo=src;selected=idx
 }
}
function photoFilter(c,v){
 c.globalAlpha*=(v.opacity??100)/100
 if((v.brightness??100)!==100||(v.contrast??100)!==100||(v.saturation??100)!==100||v.blur)
 c.filter='brightness('+(v.brightness??100)+'%) contrast('+(v.contrast??100)+'%) saturate('+(v.saturation??100)+'%) blur('+((v.blur||0)*Math.hypot(c.getTransform().a,c.getTransform().b))+'px)'
}
function paintBackground(c,state,w,h,preview){
 const s={...defaultsBG,...state},im=imgFor(s.bgImage,preview)
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
 if(im?.width){
  c.save();photoFilter(c,{opacity:s.bgOpacity,brightness:s.bgBrightness,contrast:s.bgContrast,blur:s.bgBlur})
  const factor=(s.bgFit==='Fit'?Math.min:Math.max)(w/im.width,h/im.height)*s.bgZoom
  const W=im.width*factor,H=im.height*factor
  c.drawImage(im,(w-W)/2+s.bgX*Math.max(w*.25,Math.abs(w-W)/2),(h-H)/2+s.bgY*Math.max(h*.25,Math.abs(h-H)/2),W,H);c.restore()
 }
 if(s.tint!=='None'){c.globalAlpha=s.tintOpacity/100;c.fillStyle=s.tint==='Gradient'?grad(c,s.tintA,s.tintB,w,h,s.tintAngle):s.tintA;c.fillRect(0,0,w,h)}
 c.restore()
}
function direction(path,angle=0){
 const a=(Number(angle)%360+360)%360
 return group(path==='text.bevelAngle'?'Light direction':'Gradient direction','<div class="stCompass">'+[225,270,315,180,null,0,135,90,45].map((v,i)=>v===null?'<b>360°</b>':button('↖↑↗←•→↙↓↘'[i],'setAngle:'+path+':'+v,v===a?'active':'')).join('')+'</div>'+numericRow('Custom angle',path,a,0,360)+button('Reverse direction','setAngle:'+path+':'+((a+180)%360),'wide'))
}
function adjustments(v){
 const a={...defaultsPhoto,...v}
 return numericRow('Photo opacity (%)','visual.opacity',a.opacity,0,100)+group('Photo adjustments',numericRow('Brightness','visual.brightness',a.brightness,0,200)+numericRow('Contrast','visual.contrast',a.contrast,0,200)+numericRow('Saturation','visual.saturation',a.saturation,0,200)+numericRow('Blur','visual.blur',a.blur,0,25)+resetBtn('photo'))
}
function bgTools(state){
 const s={...defaultsBG,...state}
 return numericRow('Photo opacity (%)','bgOpacity',s.bgOpacity,0,100)+color('Base colour','bg',s.bg,true)+numericRow('Blur','bgBlur',s.bgBlur,0,40)+numericRow('Brightness','bgBrightness',s.bgBrightness,0,200)+numericRow('Contrast','bgContrast',s.bgContrast,0,200)+select('Sizing','bgFit',s.bgFit,['Fill','Fit'])+numericRow('Zoom','bgZoom',s.bgZoom,1,5,.01)+numericRow('Horizontal','bgX',s.bgX,-1,1,.01)+numericRow('Vertical','bgY',s.bgY,-1,1,.01)+select('Overlay','tint',s.tint,['None','Solid','Gradient'])+(s.tint==='None'?'':color('Colour','tintA',s.tintA)+numericRow('Overlay opacity','tintOpacity',s.tintOpacity,0,100)+(s.tint==='Gradient'?color('End colour','tintB',s.tintB)+direction('tintAngle',s.tintAngle):''))+resetBtn('background')
}
function layoutOptions(s){
 return switchLine('Auto fit layout','adaptive',s.adaptive)+switchLine('Prevent overlap','protect',s.protect)+switchLine('Align row text','alignRows',s.alignRows!==false)+switchLine('Safe margins','safeMargins',s.safeMargins)+switchLine('Equal spacing','equalGaps',s.equalGaps)+select('Spacing','density',s.density,['Compact','Balanced','Spacious'])+resetBtn('layout')+button('Restore template defaults','restorePart:template','wide')
}
function resetBtn(k){return button('Reset '+({bgShadow:'background shadow',outerShadow:'frame shadow',frame:'frame',textGradient:'text gradient',textShadow:'text shadow',overlay:'overlay',photo:'photo adjustments'}[k]||k),'restorePart:'+k,'wide')}
function putFields(prefix,fields){for(const [k,v] of Object.entries(fields))assign(prefix+k,clone(v))}
function restorePart(k){
 const s=state,d=freshSmart(s.kind),v=d.visual,t=d.text[role]||tstyle()
 if(k==='template'&&!confirm('Restore template styling and layout? Your photos and written content will stay.'))return
 change(()=>{
  if(k==='template'){
   const keep=['id','name','title','subtitle','watermark','customText','topBarText','bottomBarText','customFonts','logo','bgImage','items','channelColors','start','interval','autoTime','timeFormat']
   for(const key of keep)if(key in s)d[key]=s[key]
   d.items=s.items.map((it,i)=>({...it,visual:{},text:{},overlays:{},valueSettings:{},channelSettings:{},zoom:1,dx:0,dy:0}))
   state=d;return
  }
  if(k==='layout'){for(const key of ['adaptive','protect','alignRows','safeMargins','equalGaps','density','padX','padY','gapX','gapY','headingHeight','headerPhotoGap','titleSubtitleGap','columns','ratio'])s[key]=d[key];return}
  if(k==='photo')putFields('visual.',defaultsPhoto)
  if(k==='crop')Object.assign(s.items[selected],{zoom:1,dx:0,dy:0})
  if(k==='background')Object.assign(s,defaultsBG,{bg:d.bg})
  if(k==='gradient')Object.assign(s,{bg:d.bg,bgEnd:d.bgEnd,bgAngle:90})
  if(k==='glass')applyBackgroundPreset(smartBackgrounds[s.glassPreset]?.[3]?s.glassPreset:20)
  if(k==='shape')putFields('visual.',{shape:v.shape,corners:[9,9,9,9],linked:false,flipX:false,flipY:false})
  if(k==='border'){putFields('visual.',{borderEnabled:true,borderType:v.borderType,borderWidth:v.borderWidth,borderOpacity:100,borderEnd:v.borderEnd,borderAngle:45,borderColor:v.borderColor});if(scope==='All')s.channelBorder=d.channelBorder}
  if(k==='frame'){for(const key in d)if(key.startsWith('outer')&&key!=='outerShadow')s[key]=d[key];s.outerAngle=45}
  if(k==='shadow')putFields('shadow.',v.shadow)
  if(k==='outerShadow')s.outerShadow=shadow()
  if(k==='textShadow'||k==='bgShadow')putFields(k==='textShadow'?'text.shadow.':'text.bgShadow.',shadow())
  if(k==='overlay')putFields('overlay.',{...d.overlays[overlayTarget],gradientStart:d.overlays[overlayTarget].color,startAlpha:100,endAlpha:100,midAlpha:100})
  if(k==='font'||k==='textGradient'){
   const fields=k==='font'?'size weight font italic under strike letter line word fit':'color end gradient gradientAngle gradientStops mid radial reverseGradient'
   for(const field of fields.split(' '))assign('text.'+field,t[field]??false)
  }
  if(k==='emboss')putFields('text.',{...bevelDefaults,depth:3,effect:'Plain'})
 })
}
function embossUI(o){
 if(!['Embossed','Debossed'].includes(o.effect))return ''
 let a={...bevelDefaults,...o}
 return '<section id=stEmbossSettings class=stEmbossSettings><h3>'+safe(o.effect==='Debossed'?'Deboss settings':'Emboss settings')+'</h3>'+select('Finish','text.bevelFinish',a.bevelFinish,['Classic','Soft','Hard','Metallic'])+numericRow('Depth','text.depth',a.depth,1,14)+numericRow('Thickness','text.bevelWidth',a.bevelWidth,0,6)+numericRow('Softness','text.bevelBlur',a.bevelBlur,0,16)+direction('text.bevelAngle',a.bevelAngle)+color('Highlight','text.bevelLight',a.bevelLight)+numericRow('Highlight opacity','text.bevelLightAlpha',a.bevelLightAlpha,0,100)+color('Shadow','text.bevelDark',a.bevelDark)+numericRow('Shadow opacity','text.bevelDarkAlpha',a.bevelDarkAlpha,0,100)+resetBtn('emboss')+'</section>'
}

function photosInspector(){let s=state,it=s.items[selected],v=currentVisual(),h=subbar(photoPages,photoPage,'photoPage');if(photoPage==='Manage')return h+button(state.items.some(i=>i.photo)?'+ Add photos':'Upload photos','upload','primary wide')+thumbList(true)+button(reorderMode?'Done reordering':'Reorder photos','toggleReorder',reorderMode?'active wide':'wide')+(reorderMode?'<p class=stNote>Drag one photo onto another in the preview to swap their positions. Photo, value, time and styling move together.</p>':'<p class=stNote>Use Reorder photos to move photos by dragging, or Earlier / Later below.</p>')+'<div class=stRow>'+button('Replace','replace')+button('Clear image','clear')+button('Remove selected','removeSlot')+'</div><p class=stNote>Clear keeps the slot. Remove deletes the slot and its labels; Undo is available.</p><div class=stRow>'+button('Earlier','earlier')+button('Later','later')+'</div>'+photoScope()+switchLine('Show photo','visual.visible',v.visible)+adjustments(v)+group('Details',field('Photo name','item.name',it.name)+field('Value','item.rating',it.rating)+field('Category label','item.channel',it.channel)+field('Date','item.date',it.date)+field('Time','item.time',it.time))+group('Replace all data',button('Replace all photos & data','replaceData','wide'));
 if(photoPage==='Crop')return h+thumbList()+numericRow('Zoom','item.zoom',it.zoom,1,5,.01)+numericRow('Horizontal crop','item.dx',it.dx,-1,1,.01)+numericRow('Vertical crop','item.dy',it.dy,-1,1,.01)+resetBtn('crop');
 h+=photoScope();
 if(photoPage==='Shapes'){h+=resetBtn('shape');let common=['Rectangle','Soft','Rounded','Capsule','Oval','Diagonal A','Diagonal B','Arch top','Slanted','Hexagon','Shield','Wave'];return h+shapeGallery(v,common)+group('All shapes',shapeGallery(v,shapeDefs.map(d=>d[0]).filter(n=>!common.includes(n))))+group('Custom corners',switchLine('Link corners','visual.linked',v.linked)+['Top left','Top right','Bottom right','Bottom left'].map((n,i)=>numericRow(n,'corner.'+i,v.corners[i],0,50)).join('')+'<div class=stRow>'+button('Reset','cornersReset')+button('Equal','cornersEqual')+button('Mirror','flipX')+button('Flip','flipY')+'</div>'+button('Save custom shape','saveShape','wide')+button('Load saved shape','loadShape','wide'))+color('Placeholder color','visual.placeholderColor',v.placeholderColor)}
 if(photoPage==='Borders')return h+borderInspector(v);
 if(photoPage==='Shadow')return h+photoShadow(v);
 return h+overlayInspector()
}
function layoutInspector(){let s=state,h=subbar(layoutPages,layoutPage,'layoutPage');
 if(layoutPage==='Arrange')return h+numericRow('Number of photos','count',s.items.length,1,s.kind===0?10:s.kind===2?10:18)+select('Poster ratio','ratio',s.ratio,Object.keys(ratioMap))+select('Columns','columns',s.columns||'Auto',['Auto',1,2,3,4,5])+group('Header & logo',switchLine('Heading','showTitle',s.showTitle)+switchLine('Subtitle','showSubtitle',s.showSubtitle)+button('Edit title','textRole:title','wide')+button('Edit subtitle','textRole:subtitle','wide')+switchLine('Show logo','showLogo',s.showLogo)+button('Add logo','logo','wide')+button('Remove logo','clearLogo','wide')+range('Logo size','logoSize',s.logoSize,20,150)+select('Logo position','logoPos',s.logoPos,['Left','Right']));
 if(layoutPage==='Spacing')return h+layoutOptions(s)+numericRow('Horizontal padding','padX',s.padX,0,120)+numericRow('Vertical padding','padY',s.padY,0,120)+numericRow('Horizontal gap','gapX',s.gapX,0,80)+(s.equalGaps?'':numericRow('Vertical gap','gapY',s.gapY,0,80))+numericRow('Header height','headingHeight',s.headingHeight,0,220)+headerSpacing()+group('Text-to-photo distance',['name','time','rating','channel','date'].filter(fieldConfigured).map(r=>button(roleNames[r],'spacingRole:'+r,'wide')).join(''));
 if(layoutPage==='Visibility')return h+visibilityInspector();
 const b=activeBar(),r=barRoles[barPage];
 return h+'<div class=stRow>'+['Top','Bottom'].map(side=>button(side+' bar'+(s.bars[side].enabled?' • On':''),'barPage:'+side,side===barPage?'active':'')).join('')+'</div>'+
 switchLine('Show '+barPage.toLowerCase()+' bar','showBar',b.enabled)+
 switchLine('Show bar text','fieldVisibility.'+r,fieldOn(r))+
 field('Bar text',r,s[r])+button('Text formatting & designs','textRole:'+r,'wide')+
 numericRow('Height','barHeight',Math.min(b.height,Math.floor(canvasGeometry(s).baseH*.24)),1,Math.min(150,Math.floor(canvasGeometry(s).baseH*.24)))+color('Bar color / gradient','barColor',b.color)+switchLine('Gradient','barGradient',b.gradient)+
 (b.gradient?color('Start color','barColor',b.color,true)+color('End color','barEnd',b.end)+direction('barAngle',b.angle):'')+
 numericRow('Bar opacity','barOpacity',b.opacity,0,100)+switchLine('Include bar inside ratio','barInside',b.inside)+
 group('Border & shadow',switchLine('Show border','barBorder',b.border)+color('Border color','barBorderColor',b.borderColor)+numericRow('Border thickness','barBorderWidth',b.borderWidth,0,15)+switchLine('Show shadow','barShadow.enabled',b.shadow.enabled)+color('Shadow color','barShadow.color',b.shadow.color)+numericRow('Shadow opacity','barShadow.opacity',b.shadow.opacity,0,100)+numericRow('Shadow blur','barShadow.blur',b.shadow.blur,0,40)+numericRow('Shadow X','barShadow.x',b.shadow.x,-30,30)+numericRow('Shadow Y','barShadow.y',b.shadow.y,-30,30))+
 button('Reset '+barPage.toLowerCase()+' bar','resetBar','wide');
}
function styleInspector(){let s=state,h=subbar(stylePages,stylePage,'stylePage');
 if(stylePage==='Background')return h+backgroundGallery(s)+select('Type','bgMode',s.bgMode,['Solid','Gradient','Glass','Photo','Transparent'])+(['Solid','Gradient'].includes(s.bgMode)?(s.bgMode==='Solid'?swatches('bg',s.bg):'')+color('Color / gradient','bg',s.bg):'')+(s.bgMode==='Gradient'?color('Start color','bg',s.bg,true)+color('Gradient end','bgEnd',s.bgEnd)+direction('bgAngle',s.bgAngle)+resetBtn('gradient'):'')+(s.bgMode==='Glass'?color('Glass start color','bg',s.bg,true)+color('Glass end color','bgEnd',s.bgEnd,true)+direction('bgAngle',s.bgAngle)+numericRow('Frosted highlight (%)','glassStrength',s.glassStrength??65,0,100)+resetBtn('glass'):'')+(s.bgMode==='Photo'?button('Choose photo','background','primary wide')+bgTools(s)+button('Clear photo','clearBG','wide'):'');
 if(stylePage==='Frame')return h+borderInspector(currentVisual(),true)+(s.outerEnabled?group('Frame position & spacing',numericRow('Inset','outerInset',s.outerInset??0,0,150)+numericRow('Horizontal position','outerX',s.outerX??0,-200,200)+numericRow('Vertical position','outerY',s.outerY??0,-200,200)+numericRow('Frame width (%)','outerScaleX',s.outerScaleX??100,10,120)+numericRow('Frame height (%)','outerScaleY',s.outerScaleY??100,10,120)+numericRow('Corner radius','outerRadius',s.outerRadius??0,0,180)+(['Double','Triple','Metallic double'].includes(s.outerType)?numericRow('Double line gap','outerGap',s.outerGap??8,2,60):''))+group('Frame shadow',photoShadow(currentVisual(),true)):'');
 if(stylePage==='Theme')return h+'<div class=stDesignGrid>'+smartThemes.map(([n,a,b,g])=>'<button class="stDesign '+(s.bgMode==='Gradient'&&s.bg===a&&s.bgEnd===b?'active':'')+'" data-act="theme:'+a+':'+b+'"><span class=stThemeSwatch style="background:linear-gradient(135deg,'+a+','+b+')"><span class=stThemeValue style="background-image:linear-gradient(180deg,'+g.join(',')+')">Value</span></span>'+safe(n)+'</button>').join('')+'</div>';
 return h+field('Project name','name',s.name)+button('Save project','save','primary wide')+button('Save as copy','saveCopy','wide')+button('Export project backup','backup','wide')+button('New template','gallery','wide')+group('Arrange data',button('Sort by value','sortRating','wide')+button('Sort by legend','sortChannel','wide')+button('Replace photos & data','replaceData','wide'));
}
function templatesInspector(){let s=state;return '<div class=stTemplateGrid>'+kinds.map((n,i)=>'<button data-act="template:'+i+'" class="stDesign '+(i===s.kind?'active':'')+'"><span class="stTemplateSample template'+i+'">'+Array.from({length:[5,9,10,6,6,6][i]},()=>'<i></i>').join('')+'</span>'+safe(n)+'</button>').join('')+'</div>'+button('Open template gallery','gallery','wide')+button('Save as copy','saveCopy','primary wide')+button('Back up project','backup','wide')}
function paintThumbnails(root){let previousRender=renderingPreview;renderingPreview=false;let v=currentVisual(),previewIdx=state.items[selected]?.photo?selected:(scope==='All'?state.items.findIndex(i=>i.photo):-1),previewItem=state.items[previewIdx],photo=previewItem?imgFor(previewItem.photo,true):null;function samplePhoto(c,w,h,base){c.setTransform(1,0,0,1,0,0);c.fillStyle=base;c.fillRect(0,0,w,h);if(photo?.width&&photo?.height){c.save();c.beginPath();c.rect(0,0,w,h);c.clip();cover(c,photo,w,h,previewItem.zoom||1,previewItem.dx||0,previewItem.dy||0);c.restore();c.fillStyle='rgba(0,0,0,.28)';c.fillRect(0,0,w,h)}}
 root.querySelectorAll('[data-shape]').forEach(c=>{let q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,c.height);q.setTransform(3,0,0,3,0,0);q.translate(5,5);q.shadowColor='transparent';q.filter='none';q.fillStyle='#93adb2';q.fill(shapePath(86,48,{...v,shape:c.dataset.shape}));q.resetTransform()});
 root.querySelectorAll('[data-text-design]').forEach(cv=>{let c=cv.getContext('2d');if(globalRole(role)){c.setTransform(1,0,0,1,0,0);c.fillStyle='#263445';c.fillRect(0,0,144,76)}else samplePhoto(c,144,76,'#263445');text(c,role==='rating'?'Value': 'Aa',role,72,38,136,70,scope==='Selected'?selected:undefined,{effect:cv.dataset.textDesign,size:36,weight:800,opacity:100,color:'#f5d68e',x:0,y:0,rotation:0,sx:100,sy:100,bg:false,curve:0,lineOffsets:[],runs:[],gradient:false,stroke:cv.dataset.textDesign==='Double stroke'?2:0,outer:cv.dataset.textDesign==='Double stroke'?3:0,strokeOn:true,outerOn:true,shadow:shadow(),opacity:100})});
 root.querySelectorAll('[data-value-design]').forEach(cv=>{let c=cv.getContext('2d');samplePhoto(c,144,98,'#536e7a');let cfg={...valueConfig(),design:cv.dataset.valueDesign,height:22,width:65,boxVisible:true};if(cfg.design==='Full-width'||cfg.design==='Gradient Fade')cfg.width=100;if(cfg.design==='Gradient Fade')valueFade(c,{...cfg,fadeEnabled:true},144,98);c.save();c.translate(0,70);valueBase(c,cfg,{...currentText(),bgColor:'#18232e',bgEnd:'#ad7e3c',bgOpacity:100,bgGrad:false,bgBorder:false,...valuePresets[cfg.design]},144,23);c.restore();c.fillStyle=cfg.design==='Royal Gold'?'#402c12':'#ffffff';c.font='bold 13px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(String(state.items[selected]?.rating||'Value '+(selected+1)).slice(0,24),72,82,136)});root.querySelectorAll('[data-overlay-preset]').forEach(cv=>{const c=cv.getContext('2d'),p=overlayPresets[cv.dataset.overlayPreset],o={...overlayDefault(),height:100,width:100,x:50,y:50,...p,enabled:true};samplePhoto(c,144,76,'#81999c');drawSTOverlay(c,o,0,0,144,76)});renderingPreview=previousRender;
}
function panel(){
 if(!state)return;
 const reorder=el('stReorder');reorder.classList.toggle('active',reorderMode);reorder.setAttribute('aria-pressed',String(reorderMode));reorder.title=reorderMode?'Done reordering':'Reorder photos';reorder.querySelector('span').textContent=reorderMode?'Done':'Reorder';
 el('smartStudio').classList.toggle('stReordering',reorderMode);
 updateFloatingToolbar();
 let root=el('stPanel'),oldScroll=root.scrollTop,oldRail=root.querySelector('.stThumbs')?.scrollLeft||0,previous=root.dataset.context,open=root.querySelector('details[open]')?.dataset.stGroup;
 if(tool==='Values'){tool='Text';role='rating'}if(tool==='Channels'){tool='Text';role='legend';textPage='Content'}if(tool==='Timing'){tool='Text';role='time';textPage='Content'}
 if(['Shapes','Borders','Overlay','Shadow'].includes(tool)){photoPage=tool;tool='Photos'}
 if(tool==='Spacing'){tool='Layout';layoutPage='Spacing'}if(tool==='Background'){tool='Style';stylePage='Background'}if(tool==='More'){tool='Style';stylePage='Project'}
 if(!['Templates','Photos','Layout','Text','Style'].includes(tool))tool='Layout';
 el('stTools').innerHTML=[['Templates','layout-dashboard'],['Photos','images'],['Layout','layout-grid'],['Text','type'],['Style','palette']].map(([t,icon])=>'<button data-act="tool:'+t+'" class="'+(tool===t?'active':'')+'">'+I(icon)+'<span>'+t+'</span></button>').join('');
 let context=tool+'|'+(tool==='Text'?role+'|'+textPage+(role==='rating'&&textPage==='Designs'?'|'+valueDesignPage:''):tool==='Photos'?photoPage:tool==='Layout'?layoutPage:stylePage)+(paintView?'|paint':fontView?'|font':'');
 let quick=el('stTextQuick'),oldThumbScroll=quick.querySelector('.stQuickThumbs')?.scrollLeft||0;quick.hidden=tool!=='Text'||!!paintView||fontView;if(!quick.hidden){quick.innerHTML=textPhotoBar();let rail=quick.querySelector('.stQuickThumbs');if(rail){rail.scrollLeft=oldThumbScroll;let b=rail.querySelector('.active');if(b){if(b.offsetLeft<rail.scrollLeft)rail.scrollLeft=b.offsetLeft;else if(b.offsetLeft+b.offsetWidth>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=b.offsetLeft+b.offsetWidth-rail.clientWidth}}}else quick.innerHTML='';let h=paintView?paintPanel():fontView?fontPanel():(tool==='Text'?'':sectionTitle(tool))+({Templates:templatesInspector,Photos:photosInspector,Layout:layoutInspector,Text:textInspector,Style:styleInspector}[tool]());
 root.innerHTML=h;root.dataset.context=context;
 if(previous===context){const rail=root.querySelector('.stThumbs');if(rail)rail.scrollLeft=oldRail;if(open){let d=[...root.querySelectorAll('details')].find(d=>d.dataset.stGroup===open);if(d)d.open=true}root.scrollTop=oldScroll}else root.scrollTop=0;
 paintThumbnails(root);cineThumbs(root);
}

function targetV(){return scope==='Selected'?state.items[selected].visual:state.visual}
function targetT(){if(scope!=='Selected'||globalRole(role))return state.text[role];return state.items[selected].text[role]??={}}
function assign(path,value){if(/^#[0-9a-f]{6}$/i.test(String(value)))keepColor(value);
 if(path==='valueOverlayEnabled'||path==='photoOverlayEnabled'){const key=path==='valueOverlayEnabled'?'Value':'Photo',old=overlayTarget;try{overlayTarget=key;assign('overlay.enabled',!!value)}finally{overlayTarget=old}return}
 if(path.startsWith('fieldVisibility.')){setFieldShown(path.slice(16),!!value);return}
 if(Object.hasOwn(barPaths,path)){activeBar()[barPaths[path]]=value;return}
 if(path.startsWith('barShadow.')){activeBar().shadow[path.slice(10)]=value;return}
 if(Object.values(barRoles).includes(path)){state[path]=value;enableContent(path,selected,value);return}
 if(path==='ratio'){if(Object.hasOwn(ratioMap,value))state.ratio=value;return}if(path==='density'){state.density=value;const [pad,gap]={Compact:[30,16],Balanced:[46,26],Spacious:[58,36]}[value];Object.assign(state,{padX:pad,padY:pad-6,gapX:gap,gapY:gap});return}if(path.startsWith('legendVisible.')){state.legendVisible={...state.legendVisible,[decodeURIComponent(path.slice(14))]:value};return}if(path.startsWith('lineOffset.')){let [,idx,axis]=path.split('.'),a=clone(currentText().lineOffsets||[]);while(a.length<=+idx)a.push([0,0]);a[+idx][+axis]=value;assign('text.lineOffsets',a);return}if(path==='textVisible'){setRoleVisible(value);return}if(path==='contentText'){if(globalRole(role))assign('text.runs',[]);else if(state.items[selected].text[role])delete state.items[selected].text[role].runs;if(globalRole(role)&&role!=='legend'){state[role]=value;enableContent(role,selected,value)}else setItemContent(selected,role,value);return}if(path==='contentIndex'){selected=+value;return}if(path==='gapY'||path==='gapX'){if(state.equalGaps)state.gapX=state.gapY=value;else state[path]=value;return}if(path==='role'){role=value;return}if(path==='shadowTarget'){shadowTarget=value;return}if(path==='kind'){let n=kinds.indexOf(value);if(n!==state.kind){state.kind=n;state.items=state.items.slice(0,n===0?10:n===2?10:18);selected=Math.min(selected,state.items.length-1)}return}if(path==='count'){let n=Math.max(1,Math.min(state.kind===0?10:state.kind===2?10:18,+value));while(state.items.length<n)state.items.push(item(state.items.length,state.kind));state.items.length=n;selected=Math.min(selected,n-1);return}if(path==='interval')state.endTime='';if(path==='autoTime'&&!value&&state.autoTime){state.items.forEach((it,i)=>{if(!it.time)it.time=time(i)})}if(['showName','showTime','showDate','showRank'].includes(path)){state[path]=value;let r=Object.keys(showKeys).find(k=>showKeys[k]===path);for(let it of state.items)if(it.text[r])delete it.text[r].visible;return}if(path==='showRating'){state.showRating=value;state.valueSettings.visible=null;for(const it of state.items)delete it.valueSettings.visible;return}if(path==='showChannel'){state.showChannel=value;state.channelSettings.visible=null;for(const it of state.items)delete it.channelSettings.visible;return}if(path==='columns'){state.columns=value==='Auto'?0:+value;return}if(path==='overlayTarget'){overlayTarget=value;return}if(path.startsWith('items.')){let [,idx,key]=path.split('.');if(state.items[+idx]&&['name','rating','channel','time','date'].includes(key)){if(key==='channel')state.items[+idx].channel=value;else setItemContent(+idx,key,value)}return}if(path.startsWith('valueSettings.')||path.startsWith('channelSettings.')){let [key,k]=path.split('.');let target=scope==='Selected'?state.items[selected][key]:state[key];target[k]=value;if(scope==='All'){for(let it of state.items)delete it[key][k];if(k==='visible')state[key==='valueSettings'?'showRating':'showChannel']=value}return}if(path.startsWith('overlay.')){let k=path.slice(8),target=scope==='Selected'?state.items[selected].overlays:state.overlays;target[overlayTarget]??={};target[overlayTarget][k]=value;if(scope==='All')for(let it of state.items)if(it.overlays[overlayTarget])delete it.overlays[overlayTarget][k];return}if(path.startsWith('item.')){let k=path.slice(5);if(['name','rating','channel','time','date','rank'].includes(k))setItemContent(selected,k,value);else state.items[selected][k]=value;return}if(path.startsWith('visual.')){let k=path.slice(7);targetV()[k]=value;if(scope==='All')for(let i of state.items)delete i.visual[k];if(k==='borderColor'){if(scope==='All')state.channelBorder=false;let v=currentVisual();if(v.borderType==='None')assign('visual.borderType','Solid');if(!v.borderWidth)assign('visual.borderWidth',2)}return}if(path.startsWith('text.shadow.')||path.startsWith('text.bgShadow.')){let [,key,k]=path.split('.'),o=targetT();o[key]={...o[key],[k]:value};if(scope==='All')for(let i of state.items)if(i.text[role]?.[key])delete i.text[role][key][k];return}if(path.startsWith('text.')){let k=path.slice(5);if(k==='bgGrad'&&!value)solidTextMode('bgDesign',v=>v==='Gradient','Rounded');targetT()[k]=value;if(k==='bg'&&value&&currentText().bgDesign==='None')assign('text.bgDesign','Rounded');if(k==='size')targetT().fit=false;if(scope==='All')for(let i of state.items)if(i.text[role])delete i.text[role][k];if(k==='size'&&scope==='All')for(let i of state.items)if(i.text[role])delete i.text[role].fit;if(k==='font')document.fonts.load('700 20px "'+value+'"').then(schedule).catch(()=>{});return}if(path.startsWith('corner.')){let v=currentVisual(),base=shapeDefs.find(d=>d[0]===v.shape)?.[1],a=[...(v.shape==='Custom'||!Array.isArray(base)?v.corners:base)];a[+path.slice(7)]=value;if(v.linked)a.fill(value);Object.assign(targetV(),{corners:a,shape:'Custom'});if(scope==='All')for(let i of state.items){delete i.visual.corners;delete i.visual.shape}return}if(path.startsWith('shadow.')){if(shadowTarget==='Outer frame'){state.outerShadow={...(state.outerShadow||shadow()),[path.slice(7)]:value};return}let v=shadowTarget==='Photo'?targetV():targetT(),k=shadowTarget==='Photo'||shadowTarget==='Text'?'shadow':'bgShadow',base=shadowTarget==='Photo'?currentVisual()[k]:currentText()[k];let field=path.slice(7);v[k]={...v[k],[field]:value};if(scope==='All')for(let i of state.items){let over=shadowTarget==='Photo'?i.visual:i.text[role];if(over?.[k])delete over[k][field]}return}if(path.startsWith('channelColor.')){state.channelColors={...state.channelColors,[path.slice(13)]:value};return}if(path==='channelBorder'&&value){for(let it of state.items)delete it.visual.borderColor}if(path==='outerEnabled'&&value){state.outerEnhanced=true;if(!state.outerWidth)state.outerWidth=4;if(state.outerType==='None')state.outerType='Solid'}if(['outerType','outerInset','outerX','outerY','outerScaleX','outerScaleY','outerRadius','outerGap'].includes(path))state.outerEnhanced=true;if(path==='outerColor'){if(!state.outerWidth)state.outerWidth=2;if(state.outerType==='None')state.outerType='Solid'}if(path!=='newChannel'){state[path]=value;if(['title','subtitle'].includes(path))enableContent(path,selected,value)}}
function control(e){let a=e.target;if(a.id==='stFontSearch'){let q=a.value.toLowerCase();el('stPanel').querySelectorAll('[data-font-name]').forEach(b=>b.hidden=!(b.dataset.fontName+' '+fontName(b.dataset.fontName)+' '+fontModeLabel(b.dataset.fontName)).toLowerCase().includes(q));return}if(a.id==='stNativeInk'||a.id==='stHex'){if(paintView&&hexOK(a.value)){liveInk(a.value);let other=el(a.id==='stNativeInk'?'stHex':'stNativeInk');if(other)other.value=a.value}return}let path=a.dataset.path;if(!path||path==='newChannel')return;if(path==='quickTextRole'||path==='otherRole'){if(e.type==='change'&&a.value)selectTextRole(a.value);return}if(path==='quickPhotoScope'){if(e.type==='change'){if(a.value==='All')scope='All';else{selected=+a.value;scope='Selected'}panel();schedule()}return}if(path.startsWith('renameChannel.')){let old=decodeURIComponent(path.slice('renameChannel.'.length)),name=a.value.trim();if(name&&name!==old&&!channelList().includes(name)){if(!a._recorded){remember();a._recorded=true}if(channelRename(old,name)){a.dataset.path='renameChannel.'+encodeURIComponent(name);a.setAttribute('aria-label','Channel name '+name);let sw=a.closest('.stChannelRow')?.querySelector('.stChannelSwatch');if(sw){sw.dataset.act='paint:channelColor.'+name+':'+(state.channelColors[name]||'#ffffff');sw.setAttribute('aria-label','Colour for '+name)}schedule();later();old=name}}if(e.type==='change'){if(name!==old)msg(name?'That channel name already exists':'Enter a channel name');a.value=old}return}
let numeric=a.type==='range'||a.type==='number';if(numeric&&a.value==='')return;let val=a.type==='checkbox'?a.checked:numeric?Math.max(a.min===''?-Infinity:+a.min,Math.min(a.max===''?Infinity:+a.max,+a.value)):a.value;if(a.dataset.hex!==undefined&&!/^#[0-9a-f]{6}$/i.test(val))return;if(['text.weight','text.gradientStops','overlay.count','contentIndex'].includes(path))val=+val;
let continuous=numeric||['text','textarea','color','time'].includes(a.type);if(e.type==='input'&&!continuous)return;
if(e.type==='change'&&continuous){scrubbing=false;if(numeric)a.value=val;a._recorded=false;if(path==='count'||path.startsWith('corner.')||path.endsWith('Angle')||path==='overlay.angle')panel();schedule();return}
if(e.type==='input'&&continuous){if(!a._recorded){remember();a._recorded=true}assign(path,val);if(numeric){for(let peer of el('stPanel').querySelectorAll('[data-path]'))if(peer!==a&&peer.dataset.path===path){peer.value=val;if(peer.type==='range'){let out=rangeParent(peer).querySelector('output');if(out)out.textContent=val}}if(a.type==='range'){let out=rangeParent(a).querySelector('output');if(out)out.textContent=val}if(path==='text.size'){let fit=el('stPanel').querySelector('[data-path="text.fit"]');if(fit)fit.checked=false}}
if(Object.values(barRoles).includes(path)){
 const side=path==='topBarText'?'Top':'Bottom',root=el('stPanel');
 const barToggle=root.querySelector('[data-path="showBar"]'),textToggle=root.querySelector('[data-path="fieldVisibility.'+path+'"]'),tab=root.querySelector('[data-act="barPage:'+side+'"]');
 if(barToggle)barToggle.checked=state.bars[side].enabled;
 if(textToggle)textToggle.checked=fieldOn(path);
 if(tab)tab.textContent=side+' bar'+(state.bars[side].enabled?' • On':'');
}
if(path==='contentText'){let vis=el('stPanel').querySelector('[data-path=textVisible]');if(vis)vis.checked=roleVisible();if(role==='time'){let auto=el('stPanel').querySelector('[data-path=autoTime]');if(auto)auto.checked=state.autoTime}}if(path.endsWith('.rating')){let global=el('stPanel').querySelector('[data-path=showRating]');if(global)global.checked=state.showRating;let vis=el('stPanel').querySelector('[data-path="valueSettings.visible"]');if(vis)vis.checked=(scope==='Selected'?settings(selected,'valueSettings'):state.valueSettings).visible??state.showRating}
if(path.endsWith('.channel')){let vis=el('stPanel').querySelector('[data-path="channelSettings.visible"]');if(vis)vis.checked=(scope==='Selected'?settings(selected,'channelSettings'):state.channelSettings).visible??state.showChannel}
if(a.type==='color'){let h=a.parentNode.querySelector('[data-hex]');if(h)h.value=val}else if(a.dataset.hex!==undefined){let c=a.parentNode.querySelector('[type=color]');if(c)c.value=val}schedule();later()}else if(['role','contentIndex','shadowTarget'].includes(path)){assign(path,val);panel();schedule()}else change(()=>assign(path,val))}
async function choosePhotos(mode){if(mode==='upload'&&!capacity())return msg('Full – remove a photo or use Replace');choose('image/*',mode==='upload'||mode==='replaceData',async arr=>{let src=[],max=mode==='upload'||mode==='replaceData'?(state.kind===0?10:state.kind===2?10:18):1;if(mode==='upload')max=capacity();if(arr.length>max)msg('Using first '+max+' photos');for(let f of arr.slice(0,max)){let u=await data(f);if(!u.startsWith('data:image/'))continue;let im=new Image();im.src=u;await im.decode();src.push(u)}if(!src.length)return;change(()=>{if(mode==='background'){state.bgImage=src[0];state.bgMode='Photo'}else if(mode==='logo')state.logo=src[0];else if(mode==='replace'){state.items[selected].photo=src[0]}else if(mode==='upload'&&state.items.some(i=>i.photo)){appendPhotos(src)}else{let max=state.kind===0?10:state.kind===2?10:18;if(src.length>max)msg('Using first '+max+' photos');let count=Math.min(max,src.length),empty=state.items.every((it,i)=>!it.photo&&!it.name&&!it.date&&(it.time===sampleTime(i)||it.time==='Time '+(i+1))&&it.channel===defaultsChannels[i%4]&&!Object.keys(it.text).length&&!Object.keys(it.visual).length&&it.rating==='Value '+(i+1));while(state.items.length<count)state.items.push(item(state.items.length,state.kind));src.slice(0,max).forEach((u,i)=>{if(mode==='replaceData')Object.assign(state.items[i],{name:'',rating:'',time:'',date:''});state.items[i].photo=u});if(mode==='replaceData'||empty)state.items.length=count;selected=Math.min(selected,state.items.length-1)}});})}
function selectTextRole(r){if(!Object.hasOwn(roleNames,r))return;
 if(!fieldConfigured(r)){remember();setFieldShown(r,true);later()}
 if(tool!=='Text'||role!==r)scope='All';reorderMode=false;showFloat=false;role=r;tool='Text';if(r==='rating')valueTab='style';if(r==='legend')legendTab='style';textPage=r==='rating'?'Designs':'Content';valueDesignPage='Box';paintView=null;fontView=false;panel();el('stPanel').scrollTop=0;schedule()}
async function action(a){let [key,...rest]=a.split(':'),arg=rest.join(':');
if(key==='metallicDesigns'){textPage='Designs';valueDesignPage='Text';panel();return}if(key==='textPage'){textPage=arg;panel();return}if(key==='valueDesignPage'){valueDesignPage=arg;panel();return}
if(key==='photoPage'){photoPage=arg;tool='Photos';if(arg!=='Manage')reorderMode=false;panel();schedule();return}
if(key==='layoutPage'){layoutPage=arg;tool='Layout';panel();return}
if(key==='barPage'){barPage=arg;panel();return}
if(key==='resetBar'){return change(()=>{state.bars[barPage]={...barDefaults(),enabled:activeBar().enabled};state.text[barRoles[barPage]]=tstyle(30,'#242629')})}
if(key==='addField'){if(!Object.hasOwn(roleNames,arg))return;remember();setFieldShown(arg,true);later();return selectTextRole(arg)}
if(key==='stylePage'){stylePage=arg;tool='Style';panel();return}
if(key==='template'){return change(()=>assign('kind',kinds[+arg]))}
if(key==='theme'){return change(()=>applyTheme(rest[0],rest[1]))}
if(key==='bgPresetPage'){bgPresetPage=arg;panel();return}
if(key==='bgPreset'){return change(()=>applyBackgroundPreset(Number(arg)))}
if(key==='bgImagePreset')return change(()=>chooseSmartBackgroundImage(Number(arg)));
if(key==='richApply'){let t=el('stRunText'),a=t.selectionStart,b=t.selectionEnd;if(a===b){msg('Highlight words in the box first');return}let font=el('stRunFont').value,size=Math.max(1,Math.min(500,+el('stRunSize').value||currentText().size)),color=el('stRunColor').value;return change(()=>{assign('text.runs',[...(currentText().runs||[]),{a,b,style:{font,size,color}}]);document.fonts.load('700 20px "'+font+'"').then(schedule).catch(()=>{})})}if(key==='richClear')return change(()=>assign('text.runs',[]));if(key==='valueEffectsOff')return change(()=>{assign('text.shadow.enabled',false);assign('text.bgShadow.enabled',false);assign('valueOverlayEnabled',false);assign('valueSettings.fadeEnabled',false)});if(key==='valueDesign'){return change(()=>{assign('valueSettings.design',arg);assign('valueSettings.fadeEnabled',arg==='Gradient Fade');assign('text.bgShadow.enabled',false);if(valuePresets[arg]){assign('valueSettings.boxVisible',true);const base={bgOpacity:100,bgGrad:false,bgBorder:false,bgBorderWidth:1,bgBorderOpacity:100,bgShadow:shadow()};for(const [k,v] of Object.entries({...base,...valuePresets[arg]}))assign('text.'+k,v)}})}
if(key==='fadeSide')return change(()=>assign('overlay.type',arg));if(key==='removeSlot'){const idx=arg===''?selected:Number(arg);if(!Number.isInteger(idx)||idx<0||idx>=state.items.length)return;return change(()=>{if(state.items.length>1){state.items.splice(idx,1);if(idx<selected)selected--;selected=Math.max(0,Math.min(selected,state.items.length-1))}else state.items[0].photo=''})};if(key==='restorePart')return restorePart(arg);if(key==='setAngle'){let [path,angle]=arg.split(':');return change(()=>assign(path,+angle))}if(key==='resetHeaderSpacing')return change(()=>{state.titleSubtitleGap=14;state.headerPhotoGap=state.adaptive?24:5});if(key==='resetAppearance'){return change(()=>{let o=currentText(),d={...tstyle(o.size),...freshSmart(state.kind).text[role],...bevelDefaults};for(let [k,v] of Object.entries(d))if(!['x','y','size','rotation','sx','sy','lineOffsets','placement','photoGap'].includes(k))assign('text.'+k,v)})}
if(key==='textRole'||key==='roleTool'||key==='spacingRole'){selectTextRole(arg);if(key==='spacingRole'){textPage='Position';panel()}return}
if(key==='legendOpen'||key==='legendTab'){scope='All';role='legend';tool='Text';textPage=arg==='style'?'Designs':'Content';legendTab=arg;panel();el('stPanel').scrollTop=0;schedule();return}
if(key==='valueTab'){role='rating';tool='Text';textPage=arg==='entry'?'Content':'Designs';valueTab=arg;panel();el('stPanel').scrollTop=0;schedule();return}
if(key==='valueOverlay'){overlayTarget='Value';tool='Photos';photoPage='Overlay';panel();el('stPanel').scrollTop=0;return}
if(key==='openGroup'){let d=[...el('stPanel').querySelectorAll('details')].find(d=>d.dataset.stGroup===arg);if(d){d.open=true;d.scrollIntoView({block:'nearest'})}return}
if(key==='fonts'){fontView=true;panel();return}if(key==='fontsClose'){fontView=false;panel();return}if(key==='setFont'){fontView=false;return change(()=>assign('text.font',arg))}
if(key==='fontStep')return change(()=>assign('text.size',Math.max(1,Math.min(500,currentText().size+Number(arg)))));if(key==='nudge'){let [path,delta]=arg.split(':');return change(()=>assign(path,Math.max(-500,Math.min(500,currentText()[path.slice(5)]+Number(delta)))))}if(key==='resetTextPosition')return change(()=>putFields('text.',{x:0,y:0,rotation:0,sx:100,sy:100,lineOffsets:[]}))
if(key==='alignValues'){scope='All';return change(()=>{state.alignRows=true;state.protect=true;Object.assign(state.text.rating,{x:0,y:0,rotation:0,lineOffsets:[]});for(const it of state.items){for(const k of ['x','y','rotation','lineOffsets'])if(it.text.rating)delete it.text.rating[k];for(const k of ['position','gap','height'])delete it.valueSettings[k]}})}
if(key==='textPaint')return change(()=>{assign('text.gradient',arg==='true');assign('text.effect','Plain')})
if(key==='effect'){change(()=>{assign('text.effect',arg);if(arg!=='Plain')assign('text.gradient',false);if(arg==='Double stroke'){assign('text.outer',3);assign('text.stroke',3)}if(arg==='Golden border')assign('text.stroke',4)});if(['Embossed','Debossed'].includes(arg))el('stEmbossSettings')?.scrollIntoView({block:'nearest'});return}
if(key==='bgDesign')return change(()=>{assign('text.bgDesign',arg);if(arg==='Solid')assign('text.bgGrad',false);else if(arg==='Gradient')assign('text.bgGrad',true);assign('text.bg',arg!=='None')})
if(key==='textToggle')return change(()=>assign('text.'+(arg==='bold'?'weight':arg),arg==='bold'?(currentText().weight>=700?400:700):!currentText()[arg]))
if(key==='overlayTarget'){overlayTarget=arg;panel();return}
if(key==='overlayPreset'&&overlayPresets[arg])return change(()=>{preserveOverlayGradientStart();const {type,...p}=overlayPresets[arg];const edge=['Top','Bottom','Left','Right'].includes(type);putFields('overlay.',{...overlayDefault(overlayTarget),type,enabled:true,height:100,width:100,x:50,y:50,startAlpha:100,midAlpha:100,endAlpha:100,...p});if(edge){const sz=p.height||50;assign('overlay.x',type==='Left'?sz/2:type==='Right'?100-sz/2:50);assign('overlay.y',type==='Top'?sz/2:type==='Bottom'?100-sz/2:50)}});
if(key==='overlayType')return change(()=>{preserveOverlayGradientStart();assign('overlay.type',arg);assign('overlay.enabled',true);if(['Top','Bottom'].includes(arg)){assign('overlay.width',100);assign('overlay.height',50);assign('overlay.x',50);assign('overlay.y',arg==='Top'?25:75)}else if(['Left','Right'].includes(arg)){assign('overlay.width',50);assign('overlay.height',state.adaptive?50:100);assign('overlay.x',arg==='Left'?25:75);assign('overlay.y',50)}else{assign('overlay.width',100);assign('overlay.height',100);assign('overlay.x',50);assign('overlay.y',50)}})
if(key==='copyStyle'){copyStyle=clone(currentText());msg('Style copied');return}
if(key==='saveStyle'){localStorage.stTextFavourite=JSON.stringify(currentText());msg('Style saved');return}
if(key==='pasteStyle'||key==='loadStyle'){let style=copyStyle;if(key==='loadStyle'){try{style=JSON.parse(localStorage.stTextFavourite||'null')}catch{}}if(!style)return msg('No saved style');return change(()=>Object.entries(style).forEach(([k,v])=>assign('text.'+k,v)))}
if(key==='preset'){let p={Thumbnail:{size:70,color:'#ffdf32',weight:800,stroke:4},News:{size:48,bg:true,bgColor:'#a92032',color:'#ffffff'},Instagram:{size:45,bg:true,bgDesign:'Pill',bgColor:'#1c6d62'},Cinema:{effect:'Golden shine',weight:800,size:56}}[arg]||{};return change(()=>Object.entries(p).forEach(([k,v])=>assign('text.'+k,v)))}
if(key==='paint'||key==='paintStop'){let parts=arg.split(':'),v=parts.pop(),path=parts.join(':'),stop=key==='paintStop';paintView={path,value:v,mode:0,ramp:null,stop,label:inkLabel(path,stop)};panel();return}
if(key==='paintClose'){paintView=null;panel();return}if(key==='paintMode'){paintView.mode=+arg;panel();return}if(key==='paintColor'){liveInk(arg);panel();return}
if(key==='ramp'){let ramp=arg.split(',');liveInk(ramp[1],ramp);panel();return}if(key==='paintStar'){let v=paintView.value;favouriteInks=favouriteInks.includes(v)?favouriteInks.filter(c=>c!==v):[v,...favouriteInks].slice(0,32);localStorage.kpsFavourites=JSON.stringify(favouriteInks);panel();return}
if(key==='paintApply'){paintView=null;panel();schedule();return}
if(key==='swatch'){let parts=arg.split(':');let v=parts.pop(),path=parts.join(':');return change(()=>applyInk(path,v))}if(key==='tool'){if(tool!==arg&&(arg==='Text'||arg==='Photos'))scope='All';tool=arg;if(arg!=='Photos')reorderMode=false;showFloat=false;paintView=null;fontView=false;panel();schedule();return}if(key==='scope'){scope=arg;panel();schedule();return}if(key==='pickText'){selected=+arg;scope='Selected';panel();schedule();return}if(key==='pick'){selected=+arg;if(tool==='Text'&&!globalRole(role))scope='Selected';panel();schedule();return}if(key==='shape')return change(()=>assign('visual.shape',arg));
if(['upload','replace','background','logo','replaceData'].includes(key))return choosePhotos(key);
if(key==='earlier'||key==='later'){let j=selected+(key==='earlier'?-1:1);if(j>=0&&j<state.items.length)change(()=>{[state.items[j],state.items[selected]]=[state.items[selected],state.items[j]];selected=j});return}
if(key==='clear')return change(()=>state.items[selected].photo='');if(key==='clearBG')return change(()=>state.bgImage='');if(key==='clearLogo')return change(()=>state.logo='');if(key==='cornersReset'||key==='cornersEqual')return change(()=>{assign('visual.corners',Array(4).fill(key==='cornersReset'?0:25));assign('visual.shape','Custom')});if(key==='flipX'||key==='flipY')return change(()=>assign('visual.'+key,!currentVisual()[key]));
if(key==='saveShape'){localStorage.stShape=JSON.stringify(currentVisual());msg('Shape saved');return}if(key==='loadShape'){try{let v=JSON.parse(localStorage.stShape);change(()=>Object.keys(v).forEach(k=>assign('visual.'+k,v[k])))}catch{msg('No custom shape saved yet')}return}
if(key==='save')return store(true);if(key==='saveCopy'){if(!await store(true))return;change(()=>{state.id=crypto.randomUUID();state.name+=' copy'});hasSaved=false;return store(true)}if(key==='sortRating'||key==='sortChannel')return change(()=>state.items.sort(key==='sortRating'?(a,b)=>(+b.rating||0)-(+a.rating||0):(a,b)=>a.channel.localeCompare(b.channel)));if(key==='addChannel'){let n=el('stPanel').querySelector('[data-path=newChannel]').value.trim();if(n&&!channelList().includes(n))change(()=>{state.channelColors={...state.channelColors,[n]:'#ffffff'}});else if(n)msg('That channel already exists');return}
if(key==='font'){const id=state.id;choose('.ttf,.otf,.woff,.woff2,.zip',true,async files=>{const r=await importFontFiles(files);if(!r)return;if(r.first&&state?.id===id){fontView=false;change(()=>assign('text.font',r.first))}showFontReport(r)});return}
if(key==='gallery'){if(await close())return gallery();return}if(key==='backup'){return backup()}}
async function open(k,saved){if(state){clearTimeout(autosave);if(!await store())return}dialog.close();await(fontReady??=initFonts());let missingFonts=[];for(let [name,url] of Object.entries(saved?.customFonts||{}))if(validFamily(name)&&/^data:[\w.+/-]*;base64,[\w+/=]+$/.test(url)){custom[name]=url;try{await loadFamily(name,url)}catch{missingFonts.push(name)}}applyFontModes(saved?.fontModes,Object.keys(saved?.customFonts||{}));state=saved?{...freshSmart(k),adaptive:false,protect:false,safeMargins:false,equalGaps:false,outerEnhanced:false,...saved}:freshSmart(k);if(saved&&!saved.outerWidth)state.outerEnabled=false;if(saved&&!saved.valueSettings){state.valueSettings={...valueDefault(),suffix:saved.ratingFormat==='TVR'?' TVR':'',position:saved.ratingPosition==='Above'?'Above photo':saved.ratingPosition==='Below'?'Below photo':'Inside bottom'};if(saved.ratingShade){state.overlays={...state.overlays,Photo:{...overlayDefault(),enabled:true,color:saved.shadeColor||'#000000',opacity:saved.shadeOpacity??90}}}}let defaults=freshSmart(k);state.bars=normalizeBars(saved);if(saved&&!Array.isArray(saved.configuredText)){state.configuredText=[];for(const r of Object.keys(roleNames))if(fieldConfigured(r))markConfigured(r)}barPage=state.bars.Top.enabled&&!state.bars.Bottom.enabled?'Top':'Bottom';state.text=Object.fromEntries(Object.entries(defaults.text).map(([r,o])=>[r,{...o,...state.text?.[r],shadow:{...shadow(),...state.text?.[r]?.shadow},bgShadow:{...shadow(),...state.text?.[r]?.bgShadow}}]));state.visual={...shapeStyle(),...state.visual};state.valueSettings={...valueDefault(),...(saved&&!saved.valueSettings?.design?{design:'Legacy'}:{}),...state.valueSettings};if(saved?.valueSettings?.design==='Gradient Fade'&&saved.valueSettings.fadeEnabled===undefined)state.valueSettings.fadeEnabled=true;state.channelSettings={...defaults.channelSettings,...state.channelSettings};state.overlays={...defaults.overlays,...state.overlays};state.cinemaLayers=cineClean(state.cinemaLayers);cineSmartIndex=0;overlayTarget='Photo';state.items.forEach(it=>{it.id=typeof it.id==='string'&&/^[a-zA-Z0-9-]{1,100}$/.test(it.id)?it.id:crypto.randomUUID();it.valueSettings??={};if(it.valueSettings.design==='Gradient Fade'&&it.valueSettings.fadeEnabled===undefined)it.valueSettings.fadeEnabled=true;it.channelSettings??={};it.overlays??={};it.visual??={};it.text??={}});state.kind=Number(state.kind);dirtySmart=!!saved?.imported;hasSaved=!!saved&&!saved.imported;delete state.imported;previousPanel='';panelMemory.clear();copyStyle=null;if(!Object.hasOwn(ratioMap,state.ratio))state.ratio='1:1';selected=0;scope='All';reorderMode=false;showFloat=false;tool='Layout';textPage='Content';valueDesignPage='Box';photoPage='Manage';layoutPage='Arrange';stylePage='Background';bgPresetPage=state.bgMode==='Photo'?'Images':state.bgMode==='Glass'?'Glass':state.bgMode==='Gradient'?'Gradients':(smartBackgrounds.find(p=>!p[3]&&p[1]===state.bg)?.[2]?'Light':'Dark');el('smartStudio').classList.remove('stExpanded');el('smartStudio').style.removeProperty('--stSheet');role='title';valueTab='entry';legendTab='names';paintView=null;fontView=false;undo=[];redo=[];cache.clear();el('smartStudio').classList.add('open');syncWebNav();panel();for(let t of [...Object.values(state.text),...state.items.flatMap(i=>Object.values(i.text))].filter(t=>t.font))document.fonts.load('700 20px "'+t.font+'"').then(schedule).catch(()=>{});schedule();if(dirtySmart)later();if(missingFonts.length)msg(missingFonts.length+' project font(s) unavailable; re-import before exporting.')}
async function webBack(){
 if(!state)return false;
 if(paintView){paintView=null;panel();schedule();return true}
 if(fontView){fontView=false;panel();return true}
 const root=el('smartStudio');
 if(root.classList.contains('stExpanded')){root.classList.remove('stExpanded');schedule();return true}
 if(reorderMode){toggleReorder();return true}
 if(showFloat){showFloat=false;updateFloatingToolbar();return true}
 await close();return true
}
async function close(){if(!state)return true;clearTimeout(autosave);if(!await store())return false;el('smartStudio').classList.remove('open');state=null;reorderMode=false;showFloat=false;cache.clear();drag=null;scrubbing=false;await home();return true}
async function listDrafts(){try{return (await dbOp('getAll')).map(a=>({smart:true,p:{id:a.id,name:a.name||kinds[a.kind],ratio:a.ratio||'1:1'},date:a.updated||Date.now()}))}catch{return []}}
async function gallery(){let graphic=k=>{let n=[5,9,10,6,6,6][k],rows=k===0?[2,3]:k===2?[3,4,3]:k===1?[3,3,3]:k===3?[2,2,1,1]:[3,3],h=54/rows.length;let y=12;return '<svg viewBox="0 0 100 70"><rect width="100" height="70" rx="5" fill="#183046"/><rect x="23" y="5" width="54" height="4" rx="2" fill="#fff"/>'+rows.map(count=>{let w=90/count,out=Array.from({length:count},(_,i)=>'<rect x="'+(5+i*w)+'" y="'+y+'" width="'+(w-3)+'" height="'+(h-4)+'" rx="3" fill="#7c9ca9"/>').join('');y+=h;return out}).join('')+'</svg>'};show('Smart Templates','<div class=stGallery>'+kinds.map((n,i)=>B('',graphic(i)+safe(n),'ST.open('+i+')')).join('')+'</div>')}
async function resume(id){let a=await dbOp('get',id);if(a)return open(Number(a.kind),a);msg('Project not found')}
async function draftRename(id,name){let a=await dbOp('get',id);if(!a)return;a.name=name.trim()||kinds[a.kind];a.updated=Date.now();await dbOp('put',a);await home(true)}
async function duplicate(id){let a=await dbOp('get',id);if(!a)return;a.id=crypto.randomUUID();a.name+=' copy';a.updated=Date.now();await dbOp('put',a);await home(true)}
async function draftBackup(id){let a=await dbOp('get',id);if(a)await send(new Blob([JSON.stringify(backupData(a))],{type:'application/json'}),'smart.json',a.name)}
async function remove(id){if(confirm('Delete this project from this device?')){await dbOp('delete',id);await home(true)}}
async function importData(a){if(!Number.isInteger(a.kind)||!kinds[a.kind]||!Array.isArray(a.items)||!a.items.length||a.items.length>18||!a.text||!a.visual)throw Error('Invalid smart template');a.id=crypto.randomUUID();a.imported=true;await open(a.kind,a);await store(true)}
function importProject(){choose('.json',false,async ([f])=>importData(JSON.parse(await f.text())))}
function exportMenu(){let pick=(id,arr,v)=>row(arr.map(([val,label])=>B('',label,`document.getElementById('${id}').value='${val}';for(let b of this.parentElement.children)b.classList.toggle('on',b===this);ST.exportPreview()`,v==val?'on':'')).join(''))+'<input type=hidden id='+id+' value="'+v+'">';show('Export image','<canvas id=stProof></canvas>'+pick('stFmt',[['JPG','JPG'],['PNG','PNG'],['WebP','WebP']],'PNG')+H('Resolution')+pick('stRes',[[2048,'2K'],[3840,'4K'],[7680,'8K']],3840)+'<p id=stExportSize></p><div id=stQualityBox><h4>Quality<output id=stQv>95%</output></h4><input id=stQuality type=range min=10 max=100 value=95 oninput="document.getElementById(&quot;stQv&quot;).value=this.value+&quot;%&quot;"></div>'+B('download','Save image','ST.exportImage(this)','primary wide')+B('folder','Back up project','ST.backup()','wide'));exportPreview()}
function exportPreview(){if(!state||!el('stProof'))return;render(el('stProof'),440);let g=canvasGeometry(state),r=g.W/g.H,z=+el('stRes').value;el('stExportSize').textContent=(r>=1?z:Math.round(z*r))+' × '+(r>=1?Math.round(z/r):z)+' px';el('stQualityBox').hidden=el('stFmt').value==='PNG'}
function smartUsedFonts(a){return [...new Set([...Object.values(a.text||{}),...(a.items||[]).flatMap(i=>Object.values(i.text||{}))].flatMap(t=>[t.font,...(t.runs||[]).map(r=>r.style.font)]).filter(Boolean))]}
function backupData(a){let used=smartUsedFonts(a);return {...a,customFonts:Object.fromEntries(used.filter(n=>custom[n]||savedFonts[n]||a.customFonts?.[n]).map(n=>[n,custom[n]||savedFonts[n]||a.customFonts[n]])),fontModes:fontModes(used)}}
async function backup(){await send(new Blob([JSON.stringify(backupData(state))],{type:'application/json'}),'smart.json',state.name)}
async function exportImage(btn){btn.disabled=true;btn.textContent='Rendering…';let c=document.createElement('canvas');try{await cineReady(state.cinemaLayers);await ensureExportFonts(smartUsedFonts(state));await Promise.all([...new Set([state.logo,state.bgImage,...state.items.map(i=>i.photo)].filter(Boolean))].map(src=>{let i=imgFor(src,false);return i.decode().catch(()=>{})}));let ext=el('stFmt').value.toLowerCase(),mime='image/'+(ext==='jpg'?'jpeg':ext);render(c,+el('stRes').value);let b=await new Promise(ok=>c.toBlob(ok,mime,(+el('stQuality')?.value||95)/100));if(!b||b.type!==mime)throw Error();await send(b,ext,state.name)}catch(e){msg(e?.message?.startsWith('Imported font')?e.message+'. Re-import before exporting.':'Export failed. Try a lower resolution.')}finally{btn.disabled=false;btn.textContent='Save image';c.width=0}}
function swapItems(from,to){if(!state||from===to||!state.items[from]||!state.items[to])return;change(()=>{[state.items[from],state.items[to]]=[state.items[to],state.items[from]];selected=to;scope='Selected'})}
function toggleReorder(){reorderMode=!reorderMode;showFloat=false;if(reorderMode){tool='Photos';photoPage='Manage';scope='Selected';paintView=null;fontView=false}panel();schedule()}
function updateFloatingToolbar(){let f=el('stFloating');if(!f)return;f.hidden=!state||!showFloat||!smartPref('float')||reorderMode||tool!=='Text';if(!f.hidden)f.innerHTML='<strong>'+safe(roleNames[role])+'</strong>'+button('Format','textPage:Format')+button('Designs','textPage:Designs')+button('Position','textPage:Position')+button('Close','hideFloat')}
function refreshPreferences(){if(state){panel();schedule()}}
function fontEncodingChanged(){if(state){dirtySmart=true;panel();schedule();later()}}
function mount(){document.body.insertAdjacentHTML('beforeend','<section id=smartStudio aria-label="Smart Templates"><header id=stHead><button class=flat data-act="close" aria-label="Return to studio">'+I('arrow-left')+'</button>'+brand+'<span class=stSpacer></span><button data-act="undo" class=flat title="Undo">'+I('undo-2')+'</button><button data-act="redo" class=flat title="Redo">'+I('redo-2')+'</button><button data-act="save" title="Save">'+I('save')+'</button><button class=primary data-act="export">'+I('download')+' Export</button></header><nav id=stTools></nav><section id=stSide><button id=stGrip aria-label="Expand or resize settings" title="Tap to expand settings or drag to resize"></button><div id=stTextQuick hidden></div><div id=stPanel></div></section><section id=stWork><div class=stTopBar><select id=stRatio data-path=ratio aria-label="Quick poster ratio" title="Change poster ratio">'+opt(Object.keys(ratioMap),'1:1')+'</select><span class=stSpacer></span><button id=stReorder data-act="toggleReorder" aria-pressed=false title="Reorder photos">'+I('move')+'<span>Reorder</span></button><button id=stThemeIcon class=flat data-act="appearance" title="Appearance settings" aria-label="Appearance settings">'+I(mode==='Auto'?'sun-moon':mode==='Light'?'sun':'moon')+'</button><button data-act="expand" title="Expand preview">'+I('expand')+'</button></div><div id=stStage><canvas id=stCanvas></canvas><div id=stFloating hidden></div></div><div class=stFooter id=stDims></div></section></section>');let root=el('smartStudio'),canvas=el('stCanvas');root.addEventListener('click',e=>{let a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;if(a==='toggleReorder')toggleReorder();else if(a==='appearance')themes();else if(a==='hideFloat'){showFloat=false;updateFloatingToolbar()}else if(a==='close')close();else if(a==='expand'){root.classList.toggle('stExpanded');fitCanvas()}else if(a==='undo'||a==='redo')history(a==='undo');else if(a==='export')exportMenu();else action(a)});root.addEventListener('input',control);root.addEventListener('change',control);root.addEventListener('focusout',e=>{e.target._recorded=false});root.addEventListener('kps-slider-start',e=>{e.target._recorded=false;scrubbing=true});root.addEventListener('kps-slider-end',()=>{if(scrubbing){scrubbing=false;schedule();later()}});for(let ev of ['pointerup','pointercancel'])root.addEventListener(ev,()=>{if(scrubbing){scrubbing=false;schedule();later()}});root.addEventListener('dragstart',e=>{let b=e.target.closest('[data-index]');if(b&&state){e.dataTransfer.setData('application/x-kps-photo',b.dataset.index);e.dataTransfer.effectAllowed='move'}});root.addEventListener('dragover',e=>{if(e.target.closest('[data-index]')&&e.dataTransfer.types.includes('application/x-kps-photo'))e.preventDefault()});root.addEventListener('drop',e=>{let b=e.target.closest('[data-index]');if(!b)return;e.preventDefault();let raw=e.dataTransfer.getData('application/x-kps-photo'),a=Number(raw),j=+b.dataset.index;if(raw!==''&&Number.isInteger(a)&&state)swapItems(a,j)});let coords=e=>{let r=canvas.getBoundingClientRect(),g=canvasGeometry(state);return [(e.clientX-r.left)*g.W/r.width,(e.clientY-r.top)*g.H/r.height]};canvas.onpointerdown=e=>{if(!state)return;let [x,y]=coords(e);if(reorderMode){let b=hits.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(!b)return;selected=b.i;drag={kind:'reorder',from:b.i,target:b.i,x,y,moved:false};canvas.setPointerCapture(e.pointerId);panel();schedule();return}showFloat=false;{let hit=textHits.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(hit){let keep=tool==='Text'&&role===hit.role;role=hit.role;tool='Text';if(!keep){textPage=role==='rating'?'Designs':'Content';valueDesignPage='Box'}if(role==='legend')legendTab='style';if(role==='rating')valueTab='style';if(hit.i!=null){selected=hit.i;scope='Selected'}let o=currentText();showFloat=true;alignGuideX=false;alignGuideY=false;drag={kind:'text',x,y,dx:o.x,dy:o.y,centerX:hit.x+hit.w/2,centerY:hit.y+hit.h/2,moved:false};canvas.setPointerCapture(e.pointerId);panel();schedule();return}}
let b=hits.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(!b)return;selected=b.i;if(tool==='Text'&&!globalRole(role)){scope='Selected';panel();schedule();return}if(tool!=='Photos'){tool='Photos';photoPage='Crop'}if(['Shapes','Borders','Shadow','Text','Values','Overlay','Channels','Photos'].includes(tool))scope='Selected';if(tool==='Photos'){let it=state.items[b.i];drag={kind:'photo',x,y,b,dx:it.dx,dy:it.dy,moved:false};if(photoPage==='Crop')canvas.setPointerCapture(e.pointerId);else drag=null}panel();schedule()};
canvas.onpointermove=e=>{if(!drag||!state)return;let [x,y]=coords(e);if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<4)return;if(drag.kind==='reorder'){drag.moved=true;let b=hits.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);drag.target=b?.i??null;schedule();return}if(!drag.moved){remember();drag.moved=true}if(drag.kind==='text'){let X=drag.dx+x-drag.x,Y=drag.dy+y-drag.y,g=canvasGeometry(state),cx=drag.centerX+x-drag.x,cy=drag.centerY+y-drag.y;alignGuideX=Math.abs(cx-g.W/2)<12;alignGuideY=Math.abs(cy-g.H/2)<12;if(smartPref('snap')){if(alignGuideX)X+=g.W/2-cx;if(alignGuideY)Y+=g.H/2-cy}assign('text.x',Math.round(Math.max(-500,Math.min(500,X))));assign('text.y',Math.round(Math.max(-500,Math.min(500,Y))))}else{let it=state.items[drag.b.i];it.dx=Math.max(-1,Math.min(1,drag.dx+2*(x-drag.x)/drag.b.w));it.dy=Math.max(-1,Math.min(1,drag.dy+2*(y-drag.y)/drag.b.h))}schedule()};
function finishPointer(commit){let d=drag;drag=null;alignGuideX=alignGuideY=false;if(!d)return;if(d.kind==='reorder'){if(commit&&d.moved&&d.target!=null&&d.target!==d.from)swapItems(d.from,d.target);else{panel();schedule()}return}if(d.moved){panel();schedule();later()}}
canvas.onpointerup=()=>finishPointer(true);canvas.onpointercancel=canvas.onlostpointercapture=()=>finishPointer(false);
let pane=el('stPanel');pane.addEventListener('toggle',e=>{let d=e.target;if(!(d instanceof HTMLDetailsElement)||!d.open||!d.isConnected)return;for(let peer of pane.querySelectorAll('details[open]'))if(peer!==d&&!peer.contains(d)&&!d.contains(peer))peer.open=false},true);let grip=el('stGrip'),start=null;grip.onpointerdown=e=>{start={y:e.clientY,h:el('stSide').offsetHeight};grip.setPointerCapture(e.pointerId)};grip.onpointermove=e=>{if(start){let h=Math.max(36,Math.min(innerHeight*.65,start.h+start.y-e.clientY));root.style.setProperty('--stSheet',h+'px')}};grip.onpointerup=e=>{if(start&&Math.abs(e.clientY-start.y)<4)root.style.setProperty('--stSheet',start.h>innerHeight*.50?'40dvh':'62dvh');start=null};grip.onpointercancel=()=>start=null;new ResizeObserver(fitCanvas).observe(el('stStage'));document.addEventListener('visibilitychange',()=>{if(document.hidden&&state)store()})}
return {mount,open,gallery,resume,remove,importProject,importData,listDrafts,draftRename,duplicate,draftBackup,exportImage,exportPreview,backup,close,refreshPreferences,fontEncodingChanged,webBack,cineDispatch:smartCineDispatch};
})();window.__smartTemplateEditor.mount();
