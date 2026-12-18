"use strict";
const id = "zero-cubes-v3/c5-75-r1", schema = "multicubes-v3.0";
const I = [0,1,2,3,4], charts = [];
for (const z of I) {
  const [a,...rest] = I.filter(x=>x!==z);
  for (const b of rest) {
    const [c,d] = rest.filter(x=>x!==b);
    charts.push([z,a,b,c,d]);
  }
}
function decimal(s) {
  if (typeof s!=="string" || s.length>20000 || !/^(?:0|-?[1-9][0-9]*)$(?![\s\S])/.test(s)) throw Error("digits");
  return BigInt(s);
}
function inputInt(s) {
  if (s.length>20000 || !/^[+-]?[0-9]+$(?![\s\S])/.test(s)) throw Error("digits");
  return BigInt(s);
}
function generate(chart, values) {
  if (!Number.isSafeInteger(chart) || !charts[chart-60]) throw Error("chart");
  if (!Array.isArray(values) || values.length!==2) throw Error("shape");
  const [z,a,b,c,d] = charts[chart-60], [u,v] = values.map(decimal);
  const x = [0n,0n,0n,0n,0n]; x[a]=u;x[b]=-u;x[c]=v;x[d]=-v;
  return {schema,atlas_id:id,n:5,chart,parameters:values,expected:x.map(String)};
}
function recover(values) {
  if (!Array.isArray(values) || values.length!==5) throw Error("shape");
  const X=values.map(decimal);
  if (X.reduce((a,x)=>a+x*x*x,0n)!==0n) throw Error("nonzero");
  const i=charts.findIndex(([z,a,b,c,d])=> !X[z] && X[a]+X[b]===0n && X[c]+X[d]===0n);
  if(i<0) throw Error("missing");
  const [,a,,c]=charts[i], result=generate(i+60,[values[a],values[c]]);
  if (!result.expected.every((x,k)=>x===values[k])) throw Error("order");
  return result;
}
function replay(p) {
  p=p?.certificate??p;
  if (!p || p.schema!==schema || p.atlas_id!==id || p.n!==5 || p.label!=null) throw Error("schema");
  if (!Array.isArray(p.expected) || p.expected.length!==5) throw Error("shape");
  p.expected.forEach(decimal);
  const r=generate(p.chart,p.parameters);
  if (!r.expected.every((x,i)=>x===p.expected[i])) throw Error("order");
  return r;
}
if (typeof module!=="undefined") module.exports={charts,generate,recover,replay,inputInt};
if (typeof document!=="undefined") {
const zh = new URLSearchParams(location.search).get("lang")==="zh";
const $ = key=>document.getElementById(key);
const translations = {
 topic:"多立方专题",legacy:"旧版计算器",six:"六项旧版",seven:"七项旧版",
 title:"五立方和为零 · V3 配对公式",
 scope:"本页运行 V3 五项图表的 15 套配对公式（编号 60–74）。V3 的另外 60 套五项通用公式，以及六项 619 输入、七项 311 输入的新版计算器，暂未在本页开放。旧版计算器另有入口。",
 paper:"Hexagon V3 预印本",forward:"一、从自由整数参数生成解",chart:"图表及坐标顺序",generate:"生成有序整数解",
 inverse:"二、配对解反推",target:"按顺序输入五个带符号整数",recover:"搜索 15 套配对公式",
 replay:"三、逐坐标复算证书",paste:"粘贴 V3 证书 JSON",verify:"复算全部坐标",export:"下载证书"
};
const notice={
 ok:["完成，已逐坐标生成或复算。","Done. The ordered coordinates were generated or replayed exactly."],
 digits:["请输入有效的整数；证书中的整数必须是规范十进制字符串（每项最多 20,000 位）。","Enter valid integers. In certificates, use canonical decimal strings (at most 20,000 characters each)."],
 shape:["请检查项数和参数个数。","Check the number of coordinates or parameters."],
 chart:["这里仅支持图表 60–74；其他图表没有在本页开放。","This edition only evaluates charts 60–74."],
 nonzero:["输入的立方和不为零。","The input does not sum to zero."],
 missing:["输入满足立方和为零，但不属于配对型；本次没有运行通用反推。","The tuple is a zero sum but not paired. A general inverse search was not run."],
 schema:["这不是本页可复算的五项 V3 配对证书。","This is not a supported five-term V3 paired certificate."],
 order:["复算结果与证书中的有序坐标不一致。","Replay did not match the expected ordered coordinates."],
 json:["证书记法无效，或数据过长。","Invalid certificate JSON or input too long."]
};
document.documentElement.lang=zh?"zh-CN":"en";
if (zh) {
  document.title=translations.title+" · Mandolin Maths Base";
  document.querySelectorAll("[data-i]").forEach(e=>e.textContent=translations[e.dataset.i]);
  $("topic").href="../../zh/multicubes/index.html";
}
for (const key of ["legacy","six","seven"]) $(key).href+="?lang="+(zh?"zh":"en");
for (const [i,[z,a,b,c,d]] of charts.entries()) {
  const opt=document.createElement("option"); opt.value=String(i+60);
  opt.textContent=(i+60)+" · x"+(z+1)+" = 0; ("+(a+1)+","+(b+1)+") ↦ (u,−u); ("+(c+1)+","+(d+1)+") ↦ (v,−v)";
  $("chart").appendChild(opt);
}
let last=null;
function attempt(run){
  last=null; $("output").textContent=""; $("export").disabled=true;
  try{
    last=run(); const txt=JSON.stringify(last,null,2);
    $("output").textContent=txt;$("proof").value=txt;$("export").disabled=false;
    $("status").textContent=notice.ok[zh?0:1];
  }catch(e){$("status").textContent=(notice[e.message]??notice.json)[zh?0:1];}
}
$("generate").onclick=()=>attempt(()=>generate(Number($("chart").value),["u","v"].map(k=>String(inputInt($(k).value.trim())))));
$("recover").onclick=()=>attempt(()=>{
  const s=$("target").value;
  if (s.length>100100) throw Error("digits");
  return recover(s.trim().split(/[\s,，;；、]+/).map(t=>String(inputInt(t))));
});
$("verify").onclick=()=>attempt(()=>{
  const s=$("proof").value;
  if(s.length>150000)throw Error("json");
  return replay(JSON.parse(s));
});
$("export").onclick=()=>{
  if(!last)return;
  const link=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)+"\n"],{type:"application/json"}));
  link.href=url;link.download="multicubes-v3-five-chart-"+last.chart+".json";link.click();setTimeout(()=>URL.revokeObjectURL(url),500);
};
}

