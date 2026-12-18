"use strict";
const $=x=>document.getElementById(x);
const lang=new URLSearchParams(location.search).get("lang")==="en"?"en":"zh";
const tr=(z,e)=>lang==="en"?e:z;
const EN={topic:"Sums of cubes",legacy:"Legacy recovery and certificates",pairs:"Five-term paired calculator",title:"Six and seven cubes · V3 compact formulas",intro:"619 inputs for six terms and 311 for seven. Choose a fixed formula label, then evaluate or replay a certificate coordinate by coordinate. General recovery given only a target is not implemented here.",instr:"The template evaluates to the zero solution and shows the fields; it is not a coverage test. Use decimal strings for parameters, residues and large moduli. Order uses zero-based coordinates. Formula labels do not count as free inputs.",terms:"Terms",blank:"Load zero template",budgetLabel:"Time limit (seconds)",quick:"5 minutes",sourceLabel:"Parameters or certificate JSON",run:"Evaluate",replay:"Replay certificate",cancel:"Stop",download:"Download certificate"};
document.documentElement.lang=lang==="en"?"en":"zh-CN";
if(lang==="en"){for(const [i,t] of Object.entries(EN))$(i).textContent=t;$("topic").href="../index.html";$("legacy").href="../calculator/?lang=en";$("pairs").href="../v3-calculator/?lang=en";document.title=EN.title+" · Mandolin Maths Base";}
const schema="multicubes-v3.0";
let w=null,timer=null,seq=0,cert=null;
function template(){
 const n=Number($("n").value),n6=n===6,z=Array(n6?618:310).fill("0"),order=Array.from({length:n},(_,i)=>i);
 const label=n6?{signs:[1,1,1,1,1,1],i:0,j:0,b:z,order}:{L:"1",c0:"1",sign:1,signL:1,b:z,order};
 $("source").value=JSON.stringify({schema,atlas_id:n6?"zero-cubes-v3/c6-619-r1":"zero-cubes-v3/c7-311-r1",n,chart:0,parameters:[...z,"1"],label},null,2);
}
function stop(msg){if(w)w.terminate();w=null;clearTimeout(timer);timer=null;$("cancel").disabled=true;$("status").textContent=msg;}
function start(operation){
 if(w)stop("");
 cert=null;$("download").disabled=true;$("output").textContent="";
 try{
   const txt=$("source").value, seconds=Number($("budget").value);
   if(txt.length>3000000)throw Error(tr("参数文本过长。","Input exceeds the page limit."));
   if(!Number.isSafeInteger(seconds)||seconds<1||seconds>86400)throw Error(tr("请填 1–86400 之间的整秒。","Enter whole seconds from 1 to 86400."));
   const payload=JSON.parse(txt),id=++seq,start=performance.now(),deadline=start+seconds*1000;
   const expire=()=>stop(tr("本次已达时限。","Time limit reached."));
   w=new Worker("compute.js?v=20261218-compact");const worker=w;
   $("status").textContent=tr("正在后台计算…","Computing in a worker…");$("cancel").disabled=false;
   timer=setTimeout(()=>{if(w===worker)expire();},seconds*1000);
   worker.onerror=()=>{if(w===worker)stop(tr("后台程序未能完成。","The worker could not finish."));};
   worker.onmessage=({data})=>{
     if(w!==worker||data?.id!==id)return;
     if(performance.now()>=deadline){expire();return;}
     if(!data.ok){stop(tr("当前输入或公式标签未通过核验：","Input or formula label did not pass validation: ")+data.error);return;}
     cert=data.certificate;$("source").value=JSON.stringify(cert,null,2);$("output").textContent=cert.expected.join(", ");
     $("download").disabled=false;
     stop(operation==="verify"?tr("全部坐标与证书完全一致。","Every coordinate matches the certificate exactly."):tr("已生成有序整数解。","Generated an ordered integer solution."));
   };
   worker.postMessage({id,operation,payload});
 }catch(e){stop(String(e?.message||e));}
}
$("quick").onclick=()=>$("budget").value="300";
$("run").onclick=()=>start("forward");$("replay").onclick=()=>start("verify");
$("cancel").onclick=()=>stop(tr("已停止，输入未修改。","Stopped. Your input is unchanged."));
$("blank").onclick=template;
$("download").onclick=()=>{
 if(!cert)return;
 const u=URL.createObjectURL(new Blob([JSON.stringify(cert,null,2)+"\n"],{type:"application/json"}));
 const a=document.createElement("a");a.href=u;a.download="multicubes-v3-"+cert.n+"-certificate.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),500);
};
template();
