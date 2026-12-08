(function(){
"use strict";
const KEY="seu-study-theme-v1",root=document.documentElement,valid=v=>v==="dark"||v==="light";let mode="light",button=null;
function read(){try{let x=StudentState.getItem(KEY);if(valid(x))return x}catch(e){}try{if(window.parent!==window){let v=window.parent.document.documentElement.dataset.theme;if(valid(v))return v}}catch(e){}return "light"}
function paint(v){if(!valid(v))return;mode=v;root.dataset.theme=v;root.style.colorScheme=v;if(button){let dark=v==="dark";button.setAttribute("aria-pressed",String(dark));button.setAttribute("aria-label",dark?"تفعيل الوضع المضيء":"تفعيل الوضع المظلم");button.title=dark?"الوضع المضيء":"الوضع المظلم";button.innerHTML=(dark?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.5 14a8.8 8.8 0 0 1-10.5-10.5A9 9 0 1 0 20.5 14Z"/></svg>')+'<span>'+(dark?"الوضع المضيء":"الوضع المظلم")+'</span>'}}
function broadcast(v){document.querySelectorAll("iframe").forEach(f=>{try{f.contentWindow.postMessage({type:"seu-theme",theme:v},location.origin)}catch(e){}})}
function set(v){if(!valid(v))return;try{StudentState.setItem(KEY,v)}catch(e){}paint(v);broadcast(v);if(window.parent!==window)try{window.parent.postMessage({type:"seu-theme",theme:v},location.origin)}catch(e){}}
paint(read());
window.addEventListener("storage",e=>{if(e.key?.startsWith("seu-anonymous-progress-v2:")){let v=read();paint(v);broadcast(v)}});
window.addEventListener("student-state-change",e=>{if(e.detail?.key===KEY){let v=read();if(v!==mode){paint(v);broadcast(v)}}});
window.addEventListener("message",e=>{if(e.origin!==location.origin||e.data?.type!=="seu-theme"||!valid(e.data.theme))return;let v=e.data.theme;if(mode!==v){paint(v);broadcast(v)}});
function init(){paint(read());if(window.parent!==window)return;button=document.createElement("button");button.type="button";button.className="site-theme-toggle";button.id="siteThemeToggle";let host=document.querySelector(".top-header")||document.querySelector(".labhead")||document.querySelector(".lesson-bar")||document.querySelector(".toolbar")||document.querySelector(".app-header")||document.querySelector(".header");if(host){host.append(button)}else{button.classList.add("floating");document.body.append(button)}button.addEventListener("click",()=>set(mode==="dark"?"light":"dark"));paint(mode)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
window.SEUTheme={get:()=>mode,set};
})();