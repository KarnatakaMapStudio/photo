
const brand=`<svg viewBox="0 0 44 44" class=brand><path fill="#33dabb" d="M2 13 22 3l20 10-20 10Z"/><path fill="#5689ea" d="M2 21.5 8 18.5 22 25.5 36 18.5 42 21.5 22 32Z"/><path fill="#8034e9" d="M2 30 8 27l14 7.5L36 27l6 3-20 11Z"/></svg><strong>Photo Studio</strong>`
let mode=localStorage.kpsMode||'Auto',cat='All',section='Layout',landing=true,library=[],themeMedia=matchMedia('(prefers-color-scheme: dark)')
function theme(v){mode=v;localStorage.kpsMode=v;document.documentElement.classList.toggle('dark',v=='Dark'||v=='Auto'&&themeMedia.matches);applyAppPalette(localStorage.kpsPalette);for(const el of document.querySelectorAll('#themeIcon,#stThemeIcon'))el.innerHTML=I(v=='Auto'?'sun-moon':(v==='Light'?'sun':'moon'))}
themeMedia.onchange=()=>theme(mode)
function themes(){preferences()}
function themeBtn(){return '<button class=flat title="Settings" aria-label="Appearance settings" id=themeIcon onclick="themes()">'+I(mode=='Auto'?'sun-moon':(mode==='Light'?'sun':'moon'))+'</button>'}
function card(a){let id=esc(a.p.id),fn=a.smart?'ST.resume':'readDraft';return '<div class="row record">'+B(a.smart?'layout-dashboard':'layers','<span>'+esc(a.p.name)+'<small>'+formatDisplayDate(a.date)+' · '+esc(a.p.ratio)+(a.smart?' · Smart Template':'')+'</small></span>',fn+"('"+id+"')",'flat')+B('ellipsis','',"actions('"+id+"')",'flat','Project options')+'</div>'}
function actions(id){let a=library.find(d=>d.p.id==id);if(!a)return;let opts=a.smart?[['pencil','Resume editing','ST.resume'],['square-pen','Rename','renameDraft'],['copy','Duplicate','ST.duplicate'],['download','Back up','ST.draftBackup'],['trash-2','Delete','ST.remove']]:[['pencil','Resume editing','readDraft'],['square-pen','Rename','renameDraft'],['copy','Duplicate','duplicateDraft'],['download','Back up','copyOut'],['trash-2','Delete','erase']];show(esc(a.p.name),opts.map(([ic,t,fn],i)=>B(ic,t,fn+'("'+id+'")',i?'wide':'primary wide')).join(''))}
async function duplicateDraft(id){let a=await transaction('get',id);a.p.id=uid();a.p.name+=' copy';a.date=Date.now();await transaction('put',a,a.p.id);home(true)}
async function erase(id){if(!confirm('Delete this project from this device?'))return;await transaction('delete',id);if(p.id===id){dirty=false;localStorage.removeItem('lastProject')}home(true)}
function renameDraft(id){show('Rename project','<input id=renameInput class=wide value="'+esc(library.find(x=>x.p.id==id).p.name)+'">'+B('check','Save','storeName("'+id+'")','primary wide'))}
async function storeName(id){if(library.find(d=>d.p.id===id)?.smart)return ST.draftRename(id,$('renameInput').value);let a=await transaction('get',id);a.p.name=$('renameInput').value.trim()||'Untitled';await transaction('put',a,id);home(true)}
async function copyOut(id){let a=await transaction('get',id);await send(new Blob([JSON.stringify(a)]),'kps',a.p.name)}
let homeSequence=0;
async function home(all=false){clean=false;toolbarPoint=null;dismissFloat();
 dialog.close();if(!landing){await save();if(dirty)return}
 hidePicker();closeFonts();landing=true;document.body.className='landing';
 const ticket=++homeSequence;startPage(all);syncWebNav();
 // Draft I/O is deliberately separate from first paint and both stores load concurrently.
 const results=await Promise.allSettled([Promise.resolve(studioDbReady).then(projectList),typeof ST!=='undefined'?ST.listDrafts():[]]);
 if(ticket!==homeSequence||!landing)return;
 library=results.flatMap(r=>r.status==='fulfilled'?r.value:[]).sort((a,b)=>b.date-a.date);
 if(!document.getElementById('cards'))return;
 const cards=document.getElementById('cards');
 if(!document.getElementById('smartStudio')?.classList.contains('open')){
  const q=document.getElementById('homeSearch')?.value;
  cards.innerHTML=q?library.filter(a=>a.p.name.toLowerCase().includes(q.toLowerCase())).map(card).join('')||'<p>No matching drafts.</p>':homeCards(all);
  if(!all&&library.length&&!document.getElementById('homeSeeAll'))document.getElementById('homeRecentHead')?.insertAdjacentHTML('beforeend','<span id=homeSeeAll>'+B('chevron-right','See all','home(true)','flat accent')+'</span>');
 }
}
function searchDrafts(q){$('cards').innerHTML=library.filter(a=>a.p.name.toLowerCase().includes(q.toLowerCase())).map(card).join('')||'<p>No matching drafts.</p>'}
function createMenu(){show('New project',B('image','Edit photo',"begin('photo')",'wide')+B('layout-dashboard','Collage · 2–10 photos',"begin('collage')",'wide')+B('type','Text poster',"begin('poster')",'wide')+B('layout-dashboard','Smart Templates','ST.gallery()','wide')+B('upload','Import project','restore()','wide'))}
function enter(){
 landing=false;document.body.style.removeProperty('--sheet');document.body.className='';section='Layout';cat='All';syncWebNav()
 $('head').innerHTML=B('arrow-left','','home()','flat','Home')+brand+'<i></i><button class="desk flat" id=title onclick="rename()"></button><small class=desk id=status></small><i></i>'+B('undo-2','','historyGo(undo,redo)','flat','Undo')+B('redo-2','','historyGo(redo,undo)','flat','Redo')+themeBtn()+B('download','Export','exportMenu()','primary')
}
async function begin(kind){
 dialog.close()
 if(kind=='poster'){let a=fresh();a.name='Text poster';a.bg='#1b2345';a.ratio='4:5';await openProject({p:a});add('Text');return}
 choose('image/*',kind=='collage',async arr=>{
 if(arr.length>10||kind=='collage'&&arr.length<2)return alert('Choose between 2 and 10 photos for a collage.')
 let a=fresh(),photos={};a.name=kind=='photo'?'My photo':'My collage';a.ratio=kind=='photo'?'Original':'1:1';a.gap=kind=='photo'?0:12
 for(let f of arr){let id=uid();photos[id]=await data(f);a.photos.push(photo(id))}
 await openProject({p:a,photos});update()
 })
}
const palette=['#ffffff','#101010','#ffcf00','#ff8411','#ff3549','#8739f6','#167bff','#12bc67']
function colors(k){
 return `<div class=colors>${palette.map(x=>`<button aria-label="${x}" style="background:${x};color:${['#ffffff','#ffcf00'].includes(x)?'#281749':'#fff'}" class="${O()[k]==x?'chosen':''}" onclick="set('${k}','${x}',true)">${O()[k]==x?I('check'):''}</button>`).join('')}${B('plus','',`pickerPanel('${k}')`,'spectrum','Custom color')}</div>`
}
function styles(k){pickSection(k)}
function textControls(o,bar){prep(o);
 advancedDefaults(o);return (bar?row(B('','Top bar',"barKey='top';ui();render();$('words').select()",barKey=='top'?'on':'')+B('','On photo',"textTab()")+B('','Bottom bar',"barKey='bottom';ui();render();$('words').select()",barKey=='bottom'?'on':'')):'')+
 `<div class="wordBox"><textarea rows=1 id=words placeholder="Type in Kannada or English" oninput="set('text',this.value)">${esc(bar?splitCaption(o).text:o.text)}</textarea><button type="button" aria-label="${bar?'Clear caption':'Remove text'}" title="${bar?'Clear caption':'Remove text'}" onclick="removeWords()">${I('x')}</button></div>`+
 row(B('type',sampleHTML(o.font,o.text,o.weight),'faceList()','fontpick','Choose font')+`<div class=step>${B('minus','',"set('size',Math.max(1,O().size-2),true)",'flat','Smaller')}${fontSizeInput(o.size)}${B('plus','',"set('size',Math.min(500,O().size+2),true)",'flat','Larger')}</div>`)+
 textRail(bar)+
 (bar?barOptions(o):o.kind==='Text'?lineTools(o):'')+
 formatPanel(o,bar)+
 (bar?row(B('','Yellow',"set('color','#ffe233',true)")+B('','White',"set('color','#ffffff',true)")+B('eye','','set(\'hiddenBar\',!O().hiddenBar,true)',o.hiddenBar?'on':'',o.hiddenBar?'Show bar':'Hide bar')):'')+
  row('<b id=fillStart>Text color</b><i></i>'+B('pipette','',`drop=true;msg('Tap a color on the photo')`,'flat','Pick from photo'))+colors('color')+''+paintControls(o,bar)+

 (o.kind=='Watermark'?row(['Single','Corner','Grid','Diagonal'].map(t=>B('',t,`set('mode','${t}',true)`,o.mode==t?'on':'')).join(''))+range('opacity','Opacity',0,100)+range('gap','Spacing',110,700):'')+
 (bar?D('Bar style & height',row(B('','Fit each line',"set('fitLines',true,true)",o.fitLines?'on':'')+B('','Wrap text',"set('fitLines',false,true)",o.fitLines?'':'on'))+barUI(o)+directBars(o)+row(B('save','Save bar style','keepBars()')+B('copy','Apply saved style','applyQuickStyle()'))):'')+
 '<div class="tiles four">'+B('pencil','Edit text',"$('words').focus();$('words').select()")+B('type','Outline',"styles('outline')")+B('copy','Shadow',"styles('shade')")+B('ellipsis','More',"let d=$('format');d.open=!d.open;if(d.open)d.scrollIntoView({block:'start'})")+'</div>'
}
function textTab(){sel=p.layers.findLastIndex(x=>x.kind=='Text'&&!x.hidden);if(sel<0){add('Text');$('words').blur()}else go('Text')}
function switchTool(t){ensureSheet();if(t=='More')t='Tools';if(t=='Collage'){section=['Mix','Blend'].includes(p.creative)?'Blend':p.creative==='Free'?'Free':p.creative==='Art'?'Styles':p.creative==='Grid'?'Layout':'Creative';family=p.family||0};if(t=='Text')return textTab();if(['Watermark','Overlay'].includes(t))sel=p.layers.findLastIndex(x=>x.kind==t&&!x.hidden);go(t);if(t=='Watermark'&&sel<0){add(t);$('words').blur()}}
function layoutIcon(v){return '<svg viewBox="0 0 100 78" class="scheme">'+v.boxes.map(r=>'<polygon points="'+corners(r).map(([x,y])=>[x*100,y*78].join(',')).join(' ')+'"/>').join('')+'</svg>'}
function choices(n,full=false){
 const list=designs(n),groups=['All',...new Set(list.map(v=>v.group))]
 if(!groups.includes(cat))cat='All'
 return '<div class=chips>'+groups.map(g=>B('',g,`cat='${g}';${full?'browse()':'ui()'}`,g==cat?'on':'')).join('')+'</div><div class="'+(full?'gallery':'strip')+'">'+list.map((v,i)=>cat=='All'||cat==v.group?B('',layoutIcon(v)+'<small>'+String(i+1).padStart(3,'0')+'</small>',`applyDesign(${i})`,p.creative==='Grid'&&p.layout==i+6?'on':'',v.group+' '+(i+1)):'').join('')+'</div>'
}
function browse(){dialog.classList.add('large');show('120 layouts · '+p.photos.length+' photos',choices(p.photos.length,true));dialog.scrollTop=0}
function applyDesign(i){dialog.close();change(()=>{p.layout=i+6;p.creative='Grid'})}
function collagePage(next){
 section=next
 if(next==='Free'&&p.creative!=='Free')change(()=>p.creative='Free')
 else ui()
 $('side').scrollTop=0
}
function collageSelect(label,items,selected,action){
 return '<select aria-label="'+label+'" onchange="'+esc(action)+'">'+items.map(([id,title])=>'<option value="'+esc(id)+'" '+(id===selected?'selected':'')+'>'+esc(title)+'</option>').join('')+'</select>'
}
function collageTabs(items,active,cls,dest={}){
 return '<div class="'+cls+'">'+items.map(([id,title])=>B('',title,"collagePage('"+(dest[id]||id)+"')",active===id?'on':'').replace('<button','<button aria-pressed="'+(active===id)+'"')).join('')+'</div>'
}
function collageLayouts(n){
 const modes=[['Layout','Grids'],['Styles','Styles'],['Creative','Creative'],['Free','Free layout'],['Directional','Blend layouts']]
 const list=designs(n),groups=['All',...new Set(list.map(v=>v.group))]
 if(!groups.includes(cat))cat='All'
 let controls=collageSelect('Layout type',modes,section,'collagePage(this.value)'),body=''
 if(section==='Layout'){
  controls+=collageSelect('Grid category',groups.map(g=>[g,g==='All'?'All grids':g]),cat,"cat=this.value;collagePage('Layout')")
  const filtered=list.map((v,i)=>({v,i})).filter(({v})=>cat==='All'||v.group===cat)
  const current=filtered.findIndex(({i})=>i+6===p.layout)
  if(p.creative==='Grid'&&current>=8)filtered.unshift(...filtered.splice(current,1))
  body='<div class="cGallery">'+filtered.slice(0,8).map(({v,i})=>B('',layoutIcon(v),'applyDesign('+i+')',p.creative==='Grid'&&p.layout===i+6?'on':'',v.group+' '+(i+1))).join('')+'</div>'+
   B('layout-grid','Browse all '+list.length+' grids',"cat='All';browse()",'wide flat')
 }else if(section==='Styles'){
  controls+=collageSelect('Style family',collections.map((k,i)=>[i,k]),family,"family=+this.value;collagePage('Styles')")
  body=artGallery(n)
 }else if(section==='Free')body=freeControls()
 else if(section==='Directional')body=specialLayouts()
 else body=designButtons(creatives,'creative',name=>"set('creative','"+name+"',true)")+(p.creative==='Blend'?range('feather','Blend width',10,100):'')+range('gap','Spacing',0,65)
 return '<div class=cSelectors>'+controls+'</div>'+body
}
function collagePalette(k,label){
 const grad=k==='bg'&&p.bgGrad&&hexOK(p.bgMid)&&hexOK(p.bgEnd)
 const current=hexOK(p[k])?p[k]:'#ffffff'
 const sample=grad?'linear-gradient(90deg,'+[current,p.bgMid,p.bgEnd].join(',')+')':current
 const custom=B('','<span class=cSample style="background:'+sample+'"></span>'+(grad?'Gradient':current.toUpperCase())+' ＋',"pickerPanel('"+k+"')",'cCustom','Custom '+label)
 return '<div class=cLabel><b>'+label+'</b>'+custom+'</div><div class=cPalette>'+
 palette.map(v=>'<button title="'+v+'" aria-label="'+label+' '+v+'" aria-pressed="'+(!grad&&current===v)+'" style="--swatch:'+v+'" onclick="set(\''+k+'\',\''+v+'\',true)">'+(!grad&&current===v?I('check'):'')+'</button>').join('')+'</div>'
}
function pickBackdrop(){
 const project=p.id
 choose('image/*',false,async ([file])=>{
  const url=await data(file)
  if(!url.startsWith('data:image/'))throw Error()
  const id=uid();await load(id,url)
  if(p.id!==project||landing){delete pics[id];return}
  files[id]=url
  change(()=>Object.assign(p,{bgPhoto:id,bgZoom:1,bgPanX:0,bgPanY:0,bgFade:100,bgSoft:0,bgMargin:32}))
 })
}
function collageColours(){
 const image=!!p.bgPhoto
 let s=collagePalette('bg',image?'Base colour':'Background')+
 row(B('upload',image?'Replace BG':'Manual BG','pickBackdrop()','',image?'Replace background photo':'Upload a background photo')+
 (image?B('x','Remove',"change(()=>{delete p.bgPhoto;delete p.bgMargin})"):B('palette','Custom colour',"pickerPanel('bg')")))
 if(image)s+=range('bgMargin','Background margin',0,180)+D('Adjust background photo',range('bgZoom','Zoom',1,5,.05)+range('bgPanX','Horizontal',-1,1,.01)+range('bgPanY','Vertical',-1,1,.01)+range('bgSoft','Blur',0,35)+range('bgFade','Opacity',0,100)+B('rotate-ccw','Reset photo',"change(()=>Object.assign(p,{bgZoom:1,bgPanX:0,bgPanY:0,bgFade:100,bgSoft:0,bgMargin:32}))",'wide'))
 const blocked=seamActive()&&['Grid','Art'].includes(p.creative)
 s+=blocked?row(B('','Turn off Blend to adjust spacing',"set('seams',false,true)")):range('gap','Photo spacing',0,80)
 return s+range('radius','Rounded corners',0,180)
}
function collageBorder(){
 let s=row(['Canvas','Each photo'].map(k=>B('',k,"set('edgeAt','"+k+"',true)",p.edgeAt===k?'on':'')).join(''))+collageSelect('Border style',borderNames.map(k=>[k,k==='None'?'No border':k]),p.edgeType,"set('edgeType',this.value,true)")
 if(p.edgeType!=='None')s+=collagePalette('edgeColor','Border colour')+range('edgeWidth','Thickness',1,40)+D('Border details',colorRow('edgeEnd','Second colour')+range('edgeStep','Spacing',6,120)+range('edgeInset','Inset',0,100)+range('edgeOpacity','Opacity',0,100))
 return s+D('Preview border styles',designButtons(borderNames,'edgeType',name=>"set('edgeType','"+name+"',true)"))
}
function collage(n,addPhotos){
 if(n<2)return '<div class=cPanel>'+(section==='Spacing'?collageColours():section==='Border'?B('arrow-left','Back to collage',"collagePage('Layout')",'flat')+collageBorder():'<p>Choose two or more photos for a collage.</p>'+addPhotos+collagePalette('bg','Background')+B('square-pen','Borders',"collagePage('Border')",'wide'))+'</div>'
 const more=['Shape','Border','Map'].includes(section)
 const group=more?'More':section==='Spacing'||section==='Blend'?section:'Layout'
 const target=p.creative==='Free'?'Free':p.creative==='Art'?'Styles':p.creative==='Mix'?'Directional':p.creative==='Grid'?'Layout':'Creative'
 const tabs=collageTabs([['Layout','Layout'],['Spacing','Colour'],['Blend','Blend'],['More','More']],group,'cNav',{More:'Shape',Layout:group==='Layout'?section:target})
 let content=''
 if(more){
  content=collageTabs([['Shape','Shape'],['Border','Border'],['Map','Map']],section,'cSub')
  if(section==='Map')content+=mapCollageUI()
  else if(section==='Border')content+=collageBorder()
  else content+='<div class=tiles>'+shapes.map((v,i)=>B('','<span class="mask mask'+i+'"></span>'+v,"set('shape','"+v+"',true)",p.shape===v?'on':'')).join('')+'</div>'
 }else if(group==='Spacing')content=collageColours()
 else if(group==='Blend')content=blendUI()
 else content=collageLayouts(n)
 const actions=row((n<10||sample?addPhotos:'')+B('shuffle','Shuffle','change(()=>{for(let i=p.photos.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[p.photos[i],p.photos[j]]=[p.photos[j],p.photos[i]]}})'))
 return '<div class=cPanel>'+tabs+content+'<div class=cPhotos>'+actions+(section==='Free'||section==='Blend'&&p.seams&&p.singleFade?'':thumbs())+'</div></div>'
}
function toolGrid(){return '<div class=tiles>'+[['sliders-horizontal','Settings'],['crop','Crop'],['rotate-cw','Rotate'],['scaling','Ratio'],['image-plus','Add Photo Layer'],['layers','Map Design'],['layers','Layers'],['stamp','Watermark'],['panels-top-left','Bars'],['palette','Background'],['square-pen','Borders'],['save','Save draft'],['folder','Projects'],['pencil','Rename'],['rotate-ccw','Reset']].map(([ic,t])=>B(ic,t,({Settings:'themes()','Map Design':'mapPicker()','Add Photo Layer':"pick('overlay')",'Save draft':'save(true)',Projects:'home(true)',Rename:'rename()',Reset:'resetEdits()',Rotate:"go('Crop')",Borders:"go('Collage');section='Border';ui()",Background:"section='Spacing';go('Collage')" ,Ratio:'ratioPanel()'})[t]||`switchTool('${t}')`)).join('')+'</div>'}
function ratioPanel(){show('Image ratio','<div class=tiles>'+[...Object.keys(ratios),'Custom'].map(t=>B('',t,`dialog.close();ratioChange('${t}')`,p.ratio==t?'on':'')).join('')+'</div>')}
function exportMenu(){
 if(paintSession){if(!$('hexCode').reportValidity())return;applyPaint()}
 let pick=(id,arr,v)=>row(arr.map(([val,label])=>B('',label,`$('${id}').value='${val}';for(let b of this.parentElement.children)b.classList.toggle('on',b===this);dimensions()`,v==val?'on':'')).join(''))+`<input type=hidden id=${id} value="${v}">`
 show('Export image','<canvas id=proof></canvas>'+pick('fmt',[['JPG','JPG'],['PNG','PNG'],['WebP','WebP']],'JPG')+H('Resolution')+pick('res',[[0,'Original'],[2048,'2K'],[3840,'4K'],[7680,'8K']],3840)+'<p id=size></p><div id=qualityBox><h4>Quality<output id=qv>95%</output></h4><input type=range id=quality min=10 max=100 value=95 oninput="$(\'qv\').value=this.value+\'%\'"></div>'+B('download','Save image','downloadImage(this)','primary wide')+B('folder','Back up project','backup()','wide'));dimensions()
}

