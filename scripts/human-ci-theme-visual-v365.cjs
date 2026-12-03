// Human CI / Playwright regression smoke for all seven themes and 4 widths.
// Run: PORTFOLIO_QA_URL=http://127.0.0.1:8000/ node scripts/human-ci-theme-visual-v365.cjs
// No remote writes or CI providers. Requires playwright in the local/sandbox runtime.
const{chromium}=require('playwright'),fs=require('fs');
const BASE=process.env.PORTFOLIO_QA_URL||'http://127.0.0.1:8000/';
const OUT=process.env.PORTFOLIO_QA_OUTPUT||'theme-visual-qa-v365.json';
const LOCAL=/^https?:\/\/(127\.0\.0\.1|localhost)(:|\/)/.test(BASE);
(async()=>{let b=await chromium.launch({args:['--no-sandbox']}),out=[];
for(let w of [390,820,1280,1727]){
 let page=await b.newPage({viewport:{width:w,height:960},reducedMotion:'reduce'});
 let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(BASE,{waitUntil:'domcontentloaded'});
 for(let theme of ['neon-studio','design-2','aurora-peak','bento','terminal','editorial','orbit']){
 await page.evaluate(t=>{let e=document.querySelector('#theme-select');e.value=t;e.dispatchEvent(new Event('change',{bubbles:true}))},theme);
 await page.waitForTimeout(360);
 let d=await page.evaluate(()=>{
  let nav=document.querySelector('.navlinks'),menu=document.querySelector('.menu'),a=document.querySelector('.hero-art'),c=a.querySelector('.core');
  let labels=[...a.querySelectorAll('.ws-orbit-chip .ws-orbit-label')].map(el=>{let r=el.getBoundingClientRect();return{t:el.textContent.trim(),w:r.width,h:r.height,visible:r.width>0&&r.height>0,scroll:el.scrollWidth,wrap:getComputedStyle(el).overflowWrap}});
  let chip=[...a.querySelectorAll('.ws-orbit-chip')].map(el=>{let r=el.getBoundingClientRect();return[r.width,r.height]});
  return{theme:document.body.dataset.theme,fit:document.body.dataset.wspLandingFit,overflow:document.documentElement.scrollWidth-innerWidth,navDisplay:getComputedStyle(nav).display,menuDisplay:getComputedStyle(menu).display,artWidth:a.getBoundingClientRect().width,coreWidth:c.getBoundingClientRect().width,labels,chip};
 });
 if(w===820){await page.locator('.menu').click();await page.waitForTimeout(150);d.menuOpened=await page.locator('.navlinks').evaluate(e=>getComputedStyle(e).display==='flex');await page.locator('.menu').click();}
 out.push({w,selected:theme,...d,errors:errors.slice(-3)});
 }
 await page.close();
}
fs.writeFileSync(OUT,JSON.stringify(out,null,2));
const problems=out.filter(r=>r.theme!==r.selected||r.overflow>0||(r.w===820&&!r.menuOpened)||r.errors.some(e=>!(LOCAL&&e.includes('Cloudflare Turnstile')&&e.includes('110200'))));
console.log('CASES',out.length,'FAILURES',problems.length,JSON.stringify(problems.map(r=>({w:r.w,theme:r.theme,overflow:r.overflow,menu:r.menuOpened,errors:r.errors})),null,2));
if(problems.length)process.exitCode=1;
await b.close()})().catch(e=>{console.error(e.stack);process.exitCode=1});