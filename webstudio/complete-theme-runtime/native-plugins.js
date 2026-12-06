/* Actual portable-DOM plugin adapters, independent of old Neon site markup.
 * Only reviewed names from owner release. First-party features only, no storage,
 * no remote imports, no third-party code or production site execution.
 */
(()=>{'use strict';
 const root=document.body;
 if(!root||!root.classList.contains('ws-portable')||
  !['preview-personalweb.sudip-das-frontend.pages.dev','sudipdas.is-a.dev','sudip-das-frontend.pages.dev'].includes(location.hostname))return;
 const available=['theme','hero','atmosphere','quick-menu','portfolio'];
 const raw=(root.dataset.wsReleasePlugins||'').split(',').filter(Boolean);
 if(raw.some(x=>!available.includes(x))||new Set(raw).size!==raw.length)return;
 const selected=new Set(raw);
 let dock=null,trigger=null,nav=null;
 if(selected.has('quick-menu')){
  dock=document.createElement('aside');dock.className='ws-native-shortcuts';
  dock.setAttribute('aria-label','Portfolio quick navigation');
  trigger=document.createElement('button');trigger.type='button';
  trigger.textContent='Explore';trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls','ws-native-shortcuts-nav');
  nav=document.createElement('nav');nav.id='ws-native-shortcuts-nav';
  nav.setAttribute('aria-label','Portfolio shortcuts');nav.hidden=true;
  const targets=[['Projects','#projects'],['About','#about'],['Contact','/index.html#contact'],
   ['Complete profile','/index.html']];
  for(const [label,url] of targets){
   const a=document.createElement('a');a.textContent=label;a.href=url;nav.append(a);
   a.addEventListener('click',()=>{nav.hidden=true;trigger.setAttribute('aria-expanded','false')});
  }
  function open(value){
   nav.hidden=!value;trigger.setAttribute('aria-expanded',String(value));
   if(value)nav.querySelector('a')?.focus();else trigger.focus();
  }
  trigger.addEventListener('click',()=>open(nav.hidden));
  dock.append(trigger,nav);root.append(dock);
  document.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&!nav.hidden)open(false);
  });
 }
 const checks=Object.freeze({
  theme:selected.has('theme')&&root.hasAttribute('data-theme')&&!!document.querySelector('.ws-backdrop'),
  hero:selected.has('hero')&&!!document.querySelector('.ws-hero #ws-hero-title')&&!!document.querySelector('#ws-atmosphere'),
  atmosphere:selected.has('atmosphere')&&!!document.querySelector('#ws-forest-plugin')&&!!document.querySelector('#ws-motion-toggle'),
  'quick-menu':selected.has('quick-menu')&&!!dock?.isConnected&&!!nav,
  portfolio:selected.has('portfolio')&&!!document.querySelector('.ws-gallery .ws-project')&&
   !!document.querySelector('.ws-project-link[href^="https://github.com/sudipdasin/"]')
 });
 const verified=raw.every(x=>checks[x]===true);
 const detail=Object.freeze({schema:'webstudio-native-portable-modules/1',
  themeId:root.dataset.theme,revision:root.dataset.wsReleaseRevision,
  installed:Object.freeze([...raw]),checks,verified,
  implementation:'native equivalents; no Neon-specific host code injected'});
 window.WebStudioNativeModules=detail;
 if(!verified){
  const warning=document.createElement('span');warning.className='ws-native-module-warning';
  warning.setAttribute('role','status');
  warning.textContent='Some theme modules require review; original theme remains available.';
  document.querySelector('.ws-preview-banner')?.append(warning);
 }
})();
