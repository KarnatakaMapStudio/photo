/* App-only integration; never overrides the website or browser navigation. */
(function(){
  if(!window.Phone)return;
  const root=document.documentElement;
  function color(v,fallback){
    v=v.trim();
    if(/^#[0-9a-f]{6}$/i.test(v))return v;
    if(/^#[0-9a-f]{3}$/i.test(v))return '#'+v.slice(1).split('').map(c=>c+c).join('');
    const m=v.match(/^rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/i);
    return m?'#'+m.slice(1,4).map(n=>Math.min(255,Number(n)).toString(16).padStart(2,'0')).join(''):fallback;
  }
  function syncTheme(){
    const s=getComputedStyle(root), night=root.classList.contains('dark'), glass=root.classList.contains('kpsGlass'), crystal=root.classList.contains('kpsCrystal');
    const c=(key,f)=>color(s.getPropertyValue(key),f);
    try{Phone.setAppearance(glass?(night?'#2b4357':'#f2f7fb'):c('--paper','#1b2021'),c('--ink','#e2e8e6'),c('--a','#82c6b8'),c('--btn','#102924'),c('--line','#303a3a'),glass?(night?'#182f40':'#d7e8ef'):c('--wash','#101415'),glass||crystal,night)}catch{}
  }
  let themeFrame=0;function scheduleTheme(){cancelAnimationFrame(themeFrame);themeFrame=requestAnimationFrame(syncTheme)}
  syncTheme();new MutationObserver(scheduleTheme).observe(root,{attributes:true,attributeFilter:['class','style']});
  // Present every ordinary select in the app's current theme without replacing its data or handlers.
  let activeSelect=null;
  function showSelect(select){
    if(activeSelect||!select.isConnected||select.matches(':disabled')||select.multiple||select.size>1)return;
    const sheet=document.createElement('dialog');
    sheet.id='kpsSelectSheet';sheet.setAttribute('aria-labelledby','kpsSelectTitle');
    const head=document.createElement('header');head.className='kps-select-head';
    const title=document.createElement('h2');title.id='kpsSelectTitle';
    title.textContent=select.getAttribute('aria-label')||select.getAttribute('title')||select.closest('label')?.querySelector('span')?.textContent?.trim()||'Choose an option';
    const done=document.createElement('button');done.type='button';done.textContent='Cancel';
    head.append(title,done);
    const options=document.createElement('div');options.className='kps-select-options';
    let finished=false;
    function dismiss(index){
      if(finished)return;finished=true;activeSelect=null;
      sheet.close();sheet.remove();
      if(index!=null&&select.isConnected&&!select.matches(':disabled')&&select.selectedIndex!==index){
        select.selectedIndex=index;
        // Existing editor bindings own the change and all resulting rendering and saving.
        select.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    done.onclick=()=>dismiss();
    let lastGroup=null;
    for(const opt of select.options){
      if(opt.hidden||opt.parentElement?.hidden)continue;
      const group=opt.parentElement?.tagName==='OPTGROUP'?opt.parentElement:null;
      if(group&&group!==lastGroup){const g=document.createElement('div');g.className='kps-select-group';g.textContent=group.label;options.append(g)}
      lastGroup=group;
      const button=document.createElement('button');button.type='button';
      button.className='kps-select-option';button.disabled=opt.disabled||!!group?.disabled;
      const label=document.createElement('span');label.textContent=opt.label;
      const mark=document.createElement('span');mark.className='kps-select-radio';mark.setAttribute('aria-hidden','true');
      button.setAttribute('aria-pressed',String(opt.selected));button.append(label,mark);
      button.onclick=()=>dismiss(opt.index);
      options.append(button);
    }
    sheet.append(head,options);document.body.append(sheet);activeSelect=sheet;
    sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
    sheet.addEventListener('close',()=>dismiss());
    sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)dismiss()});
    sheet.showModal();
    options.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
  }
  function selectTarget(e){const s=e.target.closest?.('select');return s&&!s.matches(':disabled')&&!s.multiple&&s.size<=1?s:null}
  // Cancel WebView's native dropdown before it can display. Event delegation covers newly rendered panels.
  document.addEventListener('pointerdown',e=>{if(selectTarget(e)&&e.isPrimary)e.preventDefault()},true);
  document.addEventListener('mousedown',e=>{if(selectTarget(e))e.preventDefault()},true);
  document.addEventListener('click',e=>{const s=selectTarget(e);if(s){e.preventDefault();e.stopImmediatePropagation();showSelect(s)}},true);
  document.addEventListener('keydown',e=>{const s=selectTarget(e);if(s&&['Enter',' ','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();showSelect(s)}},true);
  // A three-choice dialog preserves a saved draft and never discards it without consent.
  window.KPSNavChoice=function(title,message,options){
    return new Promise(resolve=>{
      const old=document.getElementById('kpsNavigationDialog');if(old&&old.open){resolve('stay');return}
      if(old)old.remove();
      const d=document.createElement('dialog');d.id='kpsNavigationDialog';d.setAttribute('aria-labelledby','kpsNavTitle');
      const head=document.createElement('h2');head.id='kpsNavTitle';head.textContent=title;
      const p=document.createElement('p');p.textContent=message;
      const actions=document.createElement('div');actions.className='kps-nav-actions';
      let ended=false;
      function finish(value){if(ended)return;ended=true;d.close();d.remove();resolve(value)}
      for(const x of options){let b=document.createElement('button');b.type='button';b.textContent=x.label;b.dataset.choice=x.key;if(x.primary)b.className='primary';b.onclick=()=>finish(x.key);actions.append(b)}
      d.append(head,p,actions);document.body.append(d);d.addEventListener('cancel',e=>{e.preventDefault();finish('stay')});d.addEventListener('close',()=>finish('stay'));d.showModal();
    })
  };
  let navigating=false;
  window.KPSAndroidBack=async function(){
    if(activeSelect?.open){activeSelect.close();return true}
    const nav=document.getElementById('kpsNavigationDialog');
    if(nav?.open){nav.querySelector('[data-choice="stay"]')?.click();return true}
    if(navigating)return true;
    navigating=true;
    try{
      const openDialog=document.querySelector('dialog[open]');
      if(openDialog){openDialog.close();return true}
      const smart=document.getElementById('smartStudio');
      if(smart?.classList.contains('open')){
        if(typeof window.__smartTemplateEditor?.androidBack==='function')await window.__smartTemplateEditor.androidBack();
        else await ST.close();
        return true;
      }
      if(typeof landing!=='undefined'&&!landing){
        if(typeof paintSession!=='undefined'&&paintSession){cancelPicker();return true}
        if(typeof fontView!=='undefined'&&fontView){closeFonts(true);return true}
        if(document.body.classList.contains('full')){document.body.classList.remove('full');return true}
        if(typeof clean!=='undefined'&&clean){clearView();return true}
        if(document.getElementById('floatBar')&&!document.getElementById('floatBar').hidden){dismissFloat();return true}
        if(matchMedia('(max-width:740px)').matches&&document.getElementById('side')?.getBoundingClientRect().height>72){
          document.body.style.setProperty('--sheet','32px');return true
        }
        if(typeof dirty!=='undefined'&&dirty){
          clearTimeout(timer);
          const choice=await KPSNavChoice('Save changes?','Save your current project before returning to the homepage?',[
            {key:'save',label:'Save and return',primary:true},{key:'discard',label:'Discard unsaved changes'},{key:'stay',label:'Stay here'}]);
          if(choice==='stay'){if(dirty)timer=setTimeout(save,450);return true}
          if(choice==='discard'){clearTimeout(timer);dirty=false}
        }
        await home();return true;
      }
      if(document.getElementById('homeSearch')){await home();return true}
      const exit=await KPSNavChoice('Exit Photo Studio?','Close the app? Your saved projects will remain on this device.',[
        {key:'exit',label:'Exit app',primary:true},{key:'stay',label:'Stay here'}]);
      if(exit==='exit')Phone.exitApp();
      return true;
    }catch(e){console.error(e);if(typeof msg==='function')msg('Please try again. Your project has not been closed.');return true}
    finally{navigating=false}
  };
})();
