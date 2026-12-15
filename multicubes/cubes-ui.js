(function(){
'use strict';
const $=s=>document.getElementById(s),math=CubeMath,branch=cubeBranches;
const only=document.body.dataset.page==='12',url=new URL(location.href),en=url.searchParams.get('lang')==='en';
const l=(c,e)=>en?e:c,str=x=>String(x),json=x=>JSON.stringify(x,(_,v)=>typeof v==='bigint'?String(v):v,2);
const h=x=>str(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const range=n=>Array.from({length:n},(_,i)=>i);
const route=en?'../index.html':'../../zh/multicubes/index.html';
const alt=new URL(url);alt.searchParams.set('lang',en?'zh':'en');
let n=only?12:Number(url.searchParams.get('n')||12);
if(!Number.isInteger(n)||n<4||n>2000)n=12;
const other=(only?'../calculator/':'../twelve/')+'?lang='+(en?'en':'zh');
const title=only?l('十二立方和计算器','Twelve cubes'):l('多立方和计算器','Sums of cubes');
document.title=title+' · Mandolin Maths Base';document.documentElement.lang=en?'en':'zh-CN';
const raw12=branch[12].label;
const defaultBlock=()=>({kind:'block',n:12,M:BigInt(raw12.M),layout:raw12.layout,b:raw12.b.map(BigInt),u:Array(102).fill(0n),g:1n});
const small12=()=>({...defaultBlock(),M:1n,b:Array(102).fill(0n),u:[0,1,-1,-1,1,-1,-1,1,0,1,-1,1,1,-1,1,1,1,0,1,-1,1,1,0,-1,1,-1,1,0,0,1,0,0,0,-1,0,0,0,0,-1,1,0,0,0,1,0,0,-1,-1,0,0,-1,1,1,0,0,-1,-1,-1,0,1,0,1,-1,1,0,-1,-1,1,0,0,0,0,0,1,-1,0,1,-1,0,1,1,-1,0,-1,-1,-1,1,-1,1,0,0,-1,-1,1,0,1,1,0,-1,-1,-1,1].map(BigInt)});
const theta=d=>d.kind==='fixed'?branch[d.n].label:d;
const kind=d=>d.kind==='fixed'?l('固定编号','Fixed branch')+' · '+d.n:(d.kind==='simple'?l('小整数构造','Small-input family'):d.kind==='block'?l('十二项分组公式','12-term block map'):l('目标专用余类','Target residue class')+' · '+d.kind);
const about=l('可独立输入正负整数和零。生成后逐项计算立方，检查总和。','Use negative integers, positive integers or zero. Each cube is checked in the browser.');
const big=l('使用 BigInt 在本机计算，不上传输入。','Exact BigInt arithmetic. Your inputs stay on this device.');
let d=math.preset(n),current=null,verified=null,mode='make',timer;
const settings=l('分组与编号','Branch data'),certName=l('下载证书','Save certificate');
const termSwitch=only?'':'<div id="chooser"><label for="size">'+l('项数','Terms')+'</label><input type="number" id="size" min="4" max="2000" value="'+n+'">'+[6,8,10,12,16].map(k=>'<button class="chip" data-n="'+k+'">'+k+'</button>').join('')+'<button id="apply">'+l('切换','Apply')+'</button></div>';
$('app').innerHTML=`
<header><div class="wide"><a class="brand" href="${en?'../../index.html':'../../zh/index.html'}">Mandolin Maths Base</a><nav><a href="${route}">${l('论文','Paper')} ↗</a><a href="${h(alt.href)}" id="lang" lang="${en?'zh-CN':'en'}">${l('English','中文')}</a></nav></div></header>
<main class="wide">
<div class="intro"><div><p class="eyebrow">NUMBER THEORY &nbsp; / &nbsp; MULTICUBES &nbsp; · &nbsp; v1.1</p>
<h1>${title}</h1><p>${about} ${big}</p></div><a class="other" href="${other}">${only?l('多立方统一计算器','All term counts'):l('十二项专页','Twelve-cube page')} →</a></div>
${termSwitch}
<div class="tabs"><div role="group" aria-label="${l('计算模式','Mode')}">
<button id="make">${l('生成整数解','Generate')}</button><button id="check">${l('验算与反推','Check & recover')}</button><button id="replay">${l('重放证书','Replay')}</button></div>
<span id="formula"></span></div>
<div class="workspace">
<section id="controls" class="panel"></section>
<section class="panel results"><div id="result"></div></section>
</div>
<section class="foot"><h2>${l('如何理解结果','How to read the result')}</h2>
<p>${l('绿色校验表示当前向量的立方和精确等于零。下方提供整数运算的重放数据。有限次计算无法证明全覆盖。','A green check means the displayed vector has zero cube sum exactly. A certificate records inputs for replay. A finite test cannot prove coverage.')}</p>
<p>${l('论文 v1.1 的定理 3 对每个固定的 n ≥ 12 给出有限套整式与反推论证。这里直接执行选定分支，未枚举全部编号。十项是专项例子，十六项采用另一个单割线分支。','Theorem 3 of v1.1 gives a finite family and inverse argument for each fixed n ≥ 12. This tool evaluates selected branches without enumerating the entire list. Ten terms use a separate example. Sixteen terms use a one-secant variant.')}</p>
<details><summary>${l('公式和反推范围','Formulas and inverse scope')}</summary>
<p>${l('记 C(X) = Σxᵢ³，B(X,Y) = Σxᵢ²yᵢ。十二项取三组、四组、五组中心，依次记作 A、A′、V。用斜对称矩阵 K 取 X = K(Vᵢ²)，再算 G = 3B(X,V)X − C(X)V。','Write C(X) = Σxᵢ³ and B(X,Y) = Σxᵢ²yᵢ. In twelve variables, A, A′, V use three, four and five blocks respectively. With K skew-symmetric, set X = K(Vᵢ²), then G = 3B(X,V)X − C(X)V.')}</p>
<p class="eq">T<sub>A</sub>(X) = B(A,X)X − B(X,A)A<br>F = T<sub>A</sub>(T<sub>A′</sub>(G)) &nbsp; · &nbsp; P = g F(b + M u) / M</p>
<p>${l('编号固定后，F(b)/M 为整数常量。其余部分用差分乘法展开，正向输入仅参与加减乘。用自选中心反推时，按原尺度重算并逐项比较。网页只尝试指定的中心，不自动穷举全部中心。','For a fixed label, F(b)/M is an integer constant. The remaining polynomial uses addition, subtraction and multiplication. Recovery checks the chosen centers and compares each coordinate at the original scale. The browser does not search all centers.')}</p>
<p>${l('小整数模式在偶数项用 R，奇数项用相邻差确定配对和并作切线。快速反推先约去目标公因数。偶数项取 R(P)=H(P)P，必要时交换两个位置，再为这一目标选 M=|H|。奇数项仅尝试去掉零坐标，或选择等于全体坐标和的单项并满足切线条件。快速反推的编号取决于目标，未给统一上界。','Small inputs use R for even n or a tangent map with cyclic differences as pair sums for odd n. Fast recovery removes the content. For even n use R(P)=H(P)P, swapping entries when needed, then M=|H|. For odd n this shortcut tries removing a zero or finding a singleton equal to the total with a nonzero tangent factor. Labels depend on the target, without a uniform bound.')}</p>
</details>
<a href="../multicubes-v1.1-en.pdf#page=11">${l('第 11 页 · 分层公式','Page 11 · Formula')}</a> &nbsp; · &nbsp; <a href="../multicubes-v1.1-en.pdf#page=18">${l('第 18 页 · 算例','Page 18 · Example')}</a> &nbsp; · &nbsp; <a href="${route}">${l('论文与源稿','Paper and source')} →</a></section>
<div role="status" id="toast"></div>
</main>`;
function msg(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('on'),3000)}
function fail(t){throw Error(t)}
function number(t,max=150000){
 const v=str(t).trim().replaceAll('−','-');
 if(!/^[+-]?\d+$/.test(v)||v.length>max)fail(l('请只输入十进制整数，并检查长度。','Enter decimal integers and check their length.'));
 return BigInt(v);
}
function list(s,len,max=150000){
 const t=s.trim().replace(/^[\[(（]\s*/,'').replace(/\s*[\])）]$/,'');
 if(t.length>3000000)fail(l('输入超出本页处理范围。','Input exceeds the page size limit.'));
 const a=t?t.split(/[\s,，;；、]+/):[];
 if(a.length!==len)fail(l('需要 '+len+' 个整数，当前为 '+a.length+' 个。','Expected '+len+' integers, received '+a.length+'.'));
 return a.map(x=>number(x,max));
}
function setSize(k){
 if(k<4||k>2000||!Number.isInteger(k)){msg(l('项数可取 4 到 2000。','Choose between 4 and 2,000 terms.'));return}
 n=k;d=math.preset(n);verified=null;current=null;
 if(!only){$('size').value=n;const u=new URL(location.href);u.searchParams.set('n',k);history.replaceState({},'',u);u.searchParams.set('lang',en?'zh':'en');$('lang').href=u.href}
 panel(mode);
}
function groupRanges(state){
 if(state.kind==='block'||state.kind==='fixed'&&n===12)return [['A',15],['A′',12],['V',9],['K',66]];
 if(state.kind==='fixed'&&n===16)return [['A',20],['V',17],['K',120]];
 if(state.kind==='fixed'&&n===10)return [['v',5],['K',10],['g₀',1],['u',5]];
 return [[state.kind==='simple'?'t':'u',state.u.length]];
}
const labelText=state=>{
 const v=theta(state);if(!v.M)return '';
 return '<details class="label"><summary>'+settings+'</summary><p>'+l('坐标编号从 0 开始。','Coordinate indices start at 0.')+'</p><p>M = '+h(v.M)+'</p><p>b = ('+h(v.b.join(', '))+')</p><p>'+h(json(v.layout||v.order).replace(/\s/g,''))+'</p></details>';
};
function make(){
 const inputSelect=(branch[n]?'<option value="fixed">'+l('固定编号 · '+n+' 项','Fixed branch · '+n+' terms')+'</option>':'')+
 (n===12?'<option value="raw">'+l('十二项分组 · M = 1','12-term blocks · M = 1')+'</option>':'')+
 '<option value="simple">'+l('小整数模式','Small-input family')+'</option>'+
 (d.kind!=='simple'&&d.kind!=='fixed'&&!(d.kind==='block'&&d.M===1n)?'<option value="'+d.kind+'">'+kind(d)+'</option>':'');
 const note=d.kind==='block'&&d.M===1n?l('分组原式，M = 1，b = 0。预设只用 0 和 ±1。','Block formula with M = 1, b = 0. Preset uses only 0 and ±1.'):d.kind==='simple'?(n%2?l('奇数项在此使用简化切线构造。','Odd sizes use a simplified tangent construction. '):'')+l('修改下方整数，或随机换一组。此分支只演示一族解。','Edit the integers below or try a random set. This is one family of solutions.'):
 d.kind==='block'||d.kind==='fixed'?l('默认参数可原尺度复算。先试试改变 g。其他参数即使只加 1，也可能产生很长的整数。','The preset replays the exact example. Try changing g first. A unit step in other parameters can produce very long integers.'):
 l('此余类从指定目标得到。可继续修改自由参数产生新解。','This class was built from the target. Vary the free inputs to generate new solutions.');
 let pos=0;
 const group=groupRanges(d).map(([name,len],i)=>{
  const s=d.u.slice(pos,pos+len);pos+=len;
  return '<details '+(d.kind==='simple'||i===0?'open':'')+'><summary>'+name+' <span>'+l(len+' 个整数',len+' integers')+'</span></summary><textarea rows="'+Math.min(6,Math.max(2,Math.ceil(len/11)))+'" aria-label="'+name+'" class="params" spellcheck="false" data-count="'+len+'">'+s.join(' ')+'</textarea></details>';
 }).join('');
 $('controls').innerHTML=`<div class="row"><h2>${l('自由参数','Free inputs')}</h2><button id="reset" class="text">${l('恢复预设','Reset')}</button></div>
 <label for="method">${l('构造方式','Formula')}</label><select id="method">${inputSelect}</select>
 <p class="hint">${note}</p>
 <div class="scale"><label for="scale">${l('倍率','Scale')} g</label><button id="minus" aria-label="g − 1">−</button><input id="scale" value="${d.g}" spellcheck="false"><button id="plus" aria-label="g + 1">+</button></div>
 <div id="groups">${group}</div>
 <p class="hint">${l('共 '+(d.u.length+1)+' 个自由整数。用空格或逗号分隔。',(d.u.length+1)+' free integers. Separate entries with spaces or commas.')}</p>
 <div class="actions"><button class="primary" id="generate">${l('计算整数解','Compute')}</button><button id="random">${l('随机参数','Randomize')}</button></div>
 ${labelText(d)}<p class="error" role="alert" id="err"></p>`;
 $('method').value=d.kind==='block'&&d.M===1n?'raw':d.kind;
 $('method').onchange=()=>{d=$('method').value==='raw'?small12():$('method').value==='simple'?{kind:'simple',n,g:1n,u:math.base(n)}:math.preset(n);make()};
 $('reset').onclick=()=>{d=math.preset(n);make()};
 const go=()=>guard(()=>{
  const u=Array.from(document.querySelectorAll('.params')).flatMap(x=>list(x.value,Number(x.dataset.count),d.kind==='fixed'||d.kind==='block'?256:2000));
  d={...d,u,g:number($('scale').value,512)};
  render(math.run(d),d);
 });
 for(const [id,step] of [['minus',-1n],['plus',1n]])$(id).onclick=()=>guard(()=>{$('scale').value=number($('scale').value)+step;go()});
 $('random').onclick=()=>{
  const a=document.querySelectorAll('.params');
  for(const el of a)el.value=range(Number(el.dataset.count)).map(()=>Math.floor(Math.random()*7)-3).join(' ');
  if($('scale').value==='0')$('scale').value='1';go();
 };
 $('generate').onclick=go;
 $('controls').oninput=()=>dirty();
 go();
}
function dirty(){if($('err'))$('err').textContent='';if($('old'))$('old').hidden=false}
function guard(fn){
 if($('err'))$('err').textContent='';
 try{fn()}catch(ex){dirty();const m=ex.message==='invalid'||!(ex instanceof Error)||ex.name!=='Error'?l('数据或编号无效，请检查输入。','Invalid data or label. Check your inputs.'):ex.message;
 if($('err'))$('err').textContent=m;else msg(m);}
}
function verify(){
 const p=current?.length===n?current:math.run(d);
 $('controls').innerHTML=`<div class="row"><h2>${l('输入目标','Target vector')}</h2><button id="demo" class="text">${l('载入样例','Example')}</button></div>
 <label for="target">${l(n+' 个整数，空格、逗号或换行分隔',n+' integers, separated by spaces, commas or lines')}</label>
 <textarea spellcheck="false" id="target" rows="6"></textarea>
 <div class="actions"><button class="primary" id="verify">${l('验算立方和','Check sum')}</button><button id="back">${l('反推参数','Recover')}</button></div>
 <p class="hint">${l('反推后可逐坐标比较、保存证书，或把参数送回生成页。','After recovery, compare coordinates, save the certificate or send the inputs to the generator.')}</p>
 ${n===12?`<details><summary>${l('指定中心与分组','Specify centers and layout')}</summary>
 <label for="centers">A · A′ · V &nbsp; ${l('共 36 个中心参数','36 center inputs')}</label>
 <textarea id="centers" spellcheck="false" rows="4">${raw12.b.slice(0,36).join(' ')}</textarea>
 <label for="layout">${l('三层分组，坐标从 0 开始','Three layouts, indexed from 0')}</label>
 <textarea id="layout" spellcheck="false" rows="5">${JSON.stringify(raw12.layout)}</textarea>
 <button id="strict">${l('仅用这些中心反推','Try only these centers')}</button></details>`:''}
 <p class="hint">${l('优先复用已知编号或指定中心。若未命中，再试目标专用余类。后者没有统一编号上界。','Known inputs and chosen centers take priority. The fallback uses a target-specific residue class with no uniform bound here.')}</p>
 <p class="error" id="err" role="alert"></p>`;
 $('target').value=p.join(' ');$('controls').oninput=dirty;
 $('demo').onclick=()=>{$('target').value=math.run(math.preset(n)).join(' ');if(n===12){$('centers').value=raw12.b.slice(0,36).join(' ');$('layout').value=JSON.stringify(raw12.layout)}test()};
 function test(recover=false,strict=false){guard(()=>{
  const y=list($('target').value,n);
  if(math.C(y)!==0n||!recover){render(y,null);return}
  if(n===12&&math.content(y)&&y.every(a=>String(a).length<=1000)){
   const w=math.twelveBack(y,JSON.parse($('layout').value),list($('centers').value,36,100));
   if(w){render(y,w.d,l('指定中心命中，逐坐标相等。','Chosen centers recovered every coordinate.')+' D₁ = '+w.D[0]+', D₂ = '+w.D[1]+', e = '+w.e+', c = '+w.c);return}
  }
  if(strict){render(y,null,l('指定中心未命中或超出本页中心反推范围。此结果不排除其他中心。','The centers did not match or the target exceeds the center-search size limit. Other centers remain possible.'));return}
  for(const trial of [d,math.preset(n)]){
   const v=math.run({...trial,g:1n}),k=v.findIndex(x=>x!==0n);
   if(k>=0&&y[k]%v[k]===0n){
    const g=y[k]/v[k];
    if(v.every((x,i)=>x*g===y[i])){render(y,{...trial,g},l('已匹配该分支，所有坐标完全一致。','Known branch matched every coordinate.'));return}
   }
  }
  const w=math.inverse(y);
  if(!w){render(y,null,l('立方和为零。当前快捷反推未命中，不能由此判断没有其他原像。','The sum is zero. This shortcut found no preimage. Other preimages may exist.'));return}
  render(y,w,w.kind==='simple'?l('全零目标以 g = 0 命中。','The zero target uses g = 0.'):l('本次使用目标专用余类。所有坐标完全一致，尚未核对它是否在统一有限表内。','Target-specific class. All coordinates match. Membership in a uniform finite list has not been checked.'));
 })}
 $('verify').onclick=()=>test();$('back').onclick=()=>test(true);
 if($('strict'))$('strict').onclick=()=>test(true,true);test();
}

function blank(){ $('result').innerHTML='<div class="empty">'+l('选择 JSON 证书后，将在本地重算并逐项比较。','Load a JSON certificate to recompute and compare every entry locally.')+'</div>'}
function replay(){
 $('controls').innerHTML=`<h2>${l('重放证书','Replay a certificate')}</h2><p class="hint">${l('选择本页导出的 v1.1 JSON 文件，或粘贴证书内容。只读取声明的数字字段，不执行导入代码。','Choose a v1.1 JSON export from this tool or paste its contents. No executable code is imported.')}</p>
 <input id="upload" type="file" accept=".json,application/json"><label for="json">JSON</label><textarea spellcheck="false" id="json" rows="8"></textarea>
 <div class="actions"><button class="primary" id="runfile">${l('重放并比较','Replay & compare')}</button><button id="example">${l('载入样例','Example')}</button></div><p class="error" role="alert" id="err"></p>`;
 $('controls').oninput=dirty;blank();
 const read=()=>guard(()=>{blank();
  const body=$('json').value;if(body.length>12000000)fail(l('文件过大。','File too large.'));
  const data=JSON.parse(body),o=data.inputs,k=o.n;
  if(data.format!=='multicubes-1.1'||!Number.isInteger(k)||k<4||k>2000||only&&k!==12||!Array.isArray(o.u)||!Array.isArray(data.vector)||data.vector.length!==k||o.u.length>2200)fail(l('证书版本或项数不符。','Wrong certificate version or term count.'));
  const a=x=>{if(typeof x!=='string')fail('invalid');return number(x,600000)};
  const r={kind:o.kind,n:k,g:a(o.g),u:o.u.map(a)};
  if(['R','S','block'].includes(o.kind)){
   if(!Array.isArray(o.b)||o.b.length!==o.u.length)fail('invalid');
   r.b=o.b.map(a);r.M=a(o.M);
   if(o.kind==='block')r.layout=o.layout;
   else r.order=o.order;
  }
  if(['block','fixed'].includes(o.kind)&&[...r.u,...(r.b||[]),r.g,r.M||1n].some(x=>String(x).length>5000))fail(l('编号或输入过长。','Label or inputs too long.'));
  const v=math.run(r);
  if(String(v)!==String(data.vector.map(a))||math.C(v)!==0n)fail(l('重放不符。请检查参数与目标坐标。','Replay mismatch. Check parameters and coordinates.'));
  n=k;d=r;if(!only){$('size').value=n;const path=new URL(location.href);path.searchParams.set('n',n);history.replaceState({},'',path);path.searchParams.set('lang',en?'zh':'en');$('lang').href=path.href}heading();
  render(v,r,l('证书重放成功。所有坐标一致。','Replay passed. All coordinates agree.'));
 });
 $('upload').onchange=async()=>{const f=$('upload').files[0];if(!f)return;if(f.size>12000000){msg(l('文件过大','File too large'));return}
 const t=await f.text();if(!$('json'))return;$('json').value=t;read()};
 $('runfile').onclick=read;$('example').onclick=()=>{const x=math.preset(n);$('json').value=certificate(x,math.run(x));read()};
}
function certificate(x,v){return json({format:'multicubes-1.1',inputs:x,vector:v})}
function save(filename,s){
 const link=document.createElement('a');link.download=filename;link.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
}
async function copy(s){
 try{await navigator.clipboard.writeText(s)}
 catch{const el=document.createElement('textarea');document.body.append(el);el.value=s;el.select();const ok=document.execCommand('copy');el.remove();if(!ok){msg(l('请手动复制。','Please copy manually.'));return}}
 msg(l('完整坐标已复制','All coordinates copied'));
}
function short(x,k=24){const a=str(x);return a.length<=k?a:a.slice(0,10)+'…'+a.slice(-7)+' ('+(x<0n?a.length-1:a.length)+l(' 位)', ' digits)')}
function render(v,x,note=''){
 if(x&&String(math.run(x))!==String(v))fail('invalid');
 current=v;verified=x;
 const sum=math.C(v),ok=sum===0n,G=math.content(v),m=v.reduce((z,x)=>z>math.abs(x)?z:math.abs(x),0n);
 const p=v.filter(x=>x>0n).length,q=v.filter(x=>x<0n).length;
 const line=(a,i)=>'<div class="num"><small>x<sub>'+(i+1)+'</sub></small><code class="'+(a<0n?'negative':'')+'">'+short(a,18)+'</code></div>';
 const extra=x&&mode!=='make'?'<details class="witness" open><summary>'+l('反推 / 重放参数','Recovered or replayed inputs')+'</summary><p>'+kind(x)+' · g = '+x.g+(x.M?' · M = '+short(x.M):'')+'</p><p class="small">u = ('+x.u.map(a=>short(a)).join(', ')+')</p><button id="send">'+l('带入生成页','Use in generator')+' →</button></details>':'';
 const shown=v.slice(0,60);
 $('result').innerHTML=`
 <p id="old" hidden>${l('输入已改。下方仍为上次计算结果。','Inputs changed. The previous result is still shown.')}</p>
 <div class="row"><h2>${l('计算结果','Result')}</h2><span class="state ${ok?'pass':'bad'}">${ok?l('✓ 立方和为零','✓ Zero sum'):l('✕ 立方和非零','✕ Nonzero sum')}</span></div>
 <div class="eqsum ${ok?'':'bad'}" aria-live="polite">∑ xᵢ³ = ${short(sum,32)}</div>
 <div class="stats"><div><span>${l('正 / 负 / 零','Pos / neg / zero')}</span><b>${p} / ${q} / ${n-p-q}</b></div><div><span>${l('最大绝对值','Max |xᵢ|')}</span><b>${short(m,17)}</b></div><div><span>${l('最大公因数','GCD')}</span><b>${short(G,17)}</b></div></div>
 ${note?'<p class="note">'+h(note)+'</p>':''}
 <div class="nums">${shown.map(line).join('')}</div>
 ${v.length>60||String(m).length>18?'<p class="hint">'+l('长数或多项已缩略，展开下表查看全部。','Preview shortened. Expand below for full values.')+'</p>':''}
 <div class="actions out"><button id="copy">${l('复制坐标','Copy vector')}</button>${mode!=='check'?'<button id="take">'+l('送去验算','Check vector')+'</button>':''}${x?'<button class="primary" id="save">'+certName+'</button>':''}</div>
 ${extra}
 <details id="expanded"><summary>${l('完整坐标与逐项立方','All coordinates and cubes')}</summary><div id="detailrows"></div></details>
 ${x?'<details><summary>'+l('重放数据','Replay data')+'</summary><textarea rows="7" aria-label="JSON" id="data" readonly></textarea></details>':''}
 `;
 $('expanded').ontoggle=()=>{
  if(!$('expanded')?.open||$('detailrows').childElementCount)return;
  $('detailrows').innerHTML='<table><thead><tr><th>i</th><th>xᵢ</th><th>xᵢ³</th></tr></thead><tbody>'+v.map((a,i)=>'<tr><td>'+(i+1)+'</td><td>'+a+'</td><td>'+a**3n+'</td></tr>').join('')+'</tbody></table><p class="small">Σ = '+sum+'</p>';
 };
 $('copy').onclick=()=>copy(v.join(', '));
 if($('take'))$('take').onclick=()=>panel('check');
 if(x){
  const data=certificate(x,v);$('data').value=data;$('save').onclick=()=>save('multicubes-'+n+'-v1.1.json',data);
  if($('send'))$('send').onclick=()=>{d=x;panel('make')};
 }
}
function heading(){
 $('formula').textContent='x₁³ + ⋯ + xₙ³ = 0  ·  n = '+n;
 document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.n)===n));
}
function panel(k){
 mode=k;heading();
 for(const t of ['make','check','replay'])$(t).setAttribute('aria-pressed',t===mode);
 $('controls').oninput=null;
 if(mode==='make')make();else if(mode==='check')verify();else replay();
}
if(!only){
 $('apply').onclick=()=>setSize(Number($('size').value));$('size').onkeydown=e=>{if(e.key==='Enter')$('apply').click()};
 document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>setSize(Number(b.dataset.n)));
}
for(const t of ['make','check','replay'])$(t).onclick=()=>panel(t);
panel('make');
})();

