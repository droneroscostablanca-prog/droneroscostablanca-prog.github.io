import {fallback} from "./knowledge.js";
const $=s=>document.querySelector(s), log=$("#messages"), q=$("#question"), send=$("#send"), speak=$("#speak");
const initial=log.innerHTML;
let last="", busy=false;
function add(text,kind,links=[],mode=""){
 const el=document.createElement("article");el.className=kind;const p=document.createElement("p");p.textContent=text;el.append(p);
 if(mode){const small=document.createElement("small");small.textContent=mode==="ia"?"Respuesta generada por IA · verifica información crítica":"Guía de consulta";el.append(small);}
 for(const link of links){try{const u=new URL(link.url);if(!["https:","mailto:"].includes(u.protocol))continue;const a=document.createElement("a");a.href=u.href;a.textContent=link.label;a.target="_blank";a.rel="noopener noreferrer";el.append(a);}catch{}}
 log.append(el);log.scrollTop=log.scrollHeight;return el;
}
async function ask(value){
 if(busy||!value.trim()||value.length>500)return;busy=true;send.disabled=true;q.value="";add(value,"user");const wait=add("Preparando respuesta…","bot");let result=fallback(value);

 wait.remove();add(result.answer,"bot",result.links,result.mode);last=result.answer;speak.disabled=!("speechSynthesis" in window);busy=false;send.disabled=false;q.focus();
}
$("#ask").addEventListener("submit",e=>{e.preventDefault();ask(q.value)});
log.addEventListener("click",e=>{if(e.target instanceof HTMLButtonElement)ask(e.target.textContent)});
speak.addEventListener("click",()=>{if(!last||!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(last);utterance.lang="es-ES";window.speechSynthesis.speak(utterance)});
$("#reset").addEventListener("click",()=>{if(busy)return;window.speechSynthesis?.cancel();log.innerHTML=initial;last="";speak.disabled=true;q.value="";q.focus()});
