(function(){"use strict";
try{if(window.parent!==window&&window.parent.StudentState){window.StudentState=window.parent.StudentState;window.StudyProfile=window.StudentState;return}}catch(e){}
const ACTIVE="seu-anonymous-active-v2",LIST="seu-anonymous-visitors-v2",PREFIX="seu-anonymous-progress-v2:",allowed=/^(seu-ai-visited-(ann|cnn|rnn|nlp)|seu_ai_games_(progress_v2|score)|seu-review-(ann|cnn|rnn|nlp)|seu-python-labs-v2|seu_ai_quiz_history_v1|seu-study-theme-v1|seu-student-chat-v1)$/;
let temp={},volatile=false;
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){volatile=true;return false}}
function uid(){return crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join("")}
let profiles=read(LIST,[]);if(!Array.isArray(profiles))profiles=[];
let active=read(ACTIVE,null);
if(!profiles.some(x=>x.id===active)){active=uid();profiles.push({id:active,n:profiles.length+1});write(LIST,profiles);write(ACTIVE,active)}
const id=active,key=PREFIX+id;let observed={};
function cache(){return read(key,temp)}
function getItem(k){if(!allowed.test(k))return null;let v=cache()[k]??null;observed[k]=v;return v}
function announce(k){window.dispatchEvent(new CustomEvent("student-state-change",{detail:{key:k}}))}
function setItem(k,v){if(!allowed.test(k))throw Error("Unknown setting");if(read(ACTIVE,id)!==id)throw Error("Visitor changed");v=String(v);let c=cache();if(c[k]===v){observed[k]=v;return}if(Object.prototype.hasOwnProperty.call(observed,k)&&observed[k]!== (c[k]??null)){status("تغير التقدم في نافذة أخرى. أعد تحميل الصفحة قبل المتابعة.");throw Error("Stale view")}c[k]=v;observed[k]=v;temp=c;const ok=write(key,c);announce(k);if(!ok){status("لم يتوفر التخزين الدائم؛ التقدم محفوظ مؤقتا.");throw Error("Storage unavailable")}}
function status(s){document.querySelectorAll("[data-visitor-status]").forEach(e=>e.title=s)}
function choose(next){write(ACTIVE,next);location.reload()}
function open(){let d=document.createElement("dialog");d.className="student-dialog";d.dir="rtl";d.innerHTML='<div class="student-dialog-head"><strong>تقدم الدراسة على هذا الجهاز</strong><button type="button" aria-label="إغلاق" data-close>×</button></div><div class="student-dialog-body"><p>يحفظ تقدمك تلقائيا في متصفحك دون حساب. إذا اشترك أكثر من طالب في الجهاز، اختر سجل دراسة منفصلا. هذه السجلات محلية وليست محمية بكلمة مرور.</p><label>سجل الدراسة الحالي<select data-select></select></label><div class="student-actions"><button data-new>زائر جديد</button><button data-switch>فتح السجل المحدد</button></div><p class="student-hint">لا ينتقل التقدم تلقائيا إلى جهاز آخر، وقد يفقد عند حذف بيانات المتصفح.</p></div>';document.body.append(d);let select=d.querySelector("[data-select]");select.style.cssText="display:block;width:100%;padding:10px;font:inherit;margin:8px 0";for(const p of read(LIST,profiles)){let o=document.createElement("option");o.value=p.id;o.textContent="سجل الدراسة "+p.n;select.append(o)}select.value=id;d.querySelector("[data-close]").onclick=()=>d.close();d.querySelector("[data-switch]").onclick=()=>choose(select.value);d.querySelector("[data-new]").onclick=()=>{let p=read(LIST,profiles),next=uid();p.push({id:next,n:Math.max(0,...p.map(x=>x.n))+1});if(write(LIST,p))choose(next)};d.addEventListener("close",()=>d.remove());d.showModal()}
function init(){if(window.parent!==window)return;let host=document.querySelector(".top-header");if(!host)return;let b=document.createElement("button");b.type="button";b.className="student-account-button";b.textContent="تقدمي";b.onclick=open;host.append(b);b.title=volatile?"التخزين الدائم غير متاح":"يحفظ تقدمك تلقائيا على هذا الجهاز";b.dataset.visitorStatus="";}
window.addEventListener("storage",e=>{if(e.key===ACTIVE&&read(ACTIVE,id)!==id)location.reload();if(e.key===key){try{if(JSON.parse(e.oldValue||"{}")["seu-study-theme-v1"]!==JSON.parse(e.newValue||"{}")["seu-study-theme-v1"])announce("seu-study-theme-v1")}catch(e){}}});
window.StudentState={getItem,setItem,open,show:open,identity:()=>id,isSignedIn:()=>false,flush:async()=>{}};window.StudyProfile=window.StudentState;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();