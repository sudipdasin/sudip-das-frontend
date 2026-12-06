/* IMMUTABLE WEBSTUDIO PRODUCTION CANDIDATE — PREVIEW REVIEW ONLY.
 * This file is DISABLED in the draft PR. Enabling requires a reviewed,
 * explicitly authorized immutable release after live-approval verification.
 * Unlike personal staging, it never reads the mutable preview D1 Worker.
 */
(()=>{'use strict';
 const APPROVED=false;
 const RELEASE={"schema":"webstudio-personal-bundle/1","themeId":"velvet-singularity","backgroundId":"mercury-drapery","effect":"glow","shaderId":"obsidian-glass","motion":"system","plugins":["atmosphere","hero","portfolio","quick-menu","theme"],"elements":["image","background","button","smart-button","smart-panel","header","footer","navigation","typography","icon","card","form","badge","divider","link"]};
 const REVISION=1796582010123;
 if(!APPROVED)return;
 const host=location.hostname;
 if(!['sudipdas.is-a.dev','sudip-das-frontend.pages.dev'].includes(host)||
    window.PORTFOLIO_PREVIEW_MODE===true)return;
 const b=document.body;
 if(!b||!b.classList.contains('ws-parity'))return;
 if(RELEASE.schema!=='webstudio-personal-bundle/1'||RELEASE.themeId!=='velvet-singularity'||
   RELEASE.backgroundId!=='mercury-drapery'||RELEASE.shaderId!=='obsidian-glass')return;
 b.dataset.wsPreviewSelected=RELEASE.themeId;
 b.dataset.wsEffect=RELEASE.effect;
 b.dataset.wsMotion=RELEASE.motion;
 b.dataset.wsReleasePlugins=RELEASE.plugins.join(',');
 b.style.setProperty('--stage-art','url("/webstudio/v4-backgrounds/'+RELEASE.themeId+'/'+RELEASE.backgroundId+'.svg")');
 const banner=document.createElement('aside');banner.id='ws-staged-theme-status';
 banner.setAttribute('role','status');banner.textContent='WEBSTUDIO · APPROVED LIVE RELEASE '+REVISION+' · '+RELEASE.themeId;
 b.insertBefore(banner,b.firstChild);
 window.WebStudioShaderStage?.apply(RELEASE.shaderId,RELEASE.motion);
 window.WebStudioLiveRelease=Object.freeze({revision:REVISION,theme:RELEASE.themeId,approved:true});
})();