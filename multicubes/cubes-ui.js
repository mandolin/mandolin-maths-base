'use strict';
(function mount(cache=new Map(),address=location.href,initialMode="make"){
const $=s=>document.getElementById(s),math=CubeMath,branch=cubeBranches;
const only=document.body.dataset.page==='12',url=new URL(address),en=url.searchParams.get('lang')==='en';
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
const kind=d=>d.kind==='paired'?l('配对切线','Paired tangent'):d.kind==='shifted'?l('一次割线与配对切线','One secant and paired tangent'):d.kind==='opposites'?l('相反对','Opposite pairs'):d.kind==='atlas'?l('论文有限族 · 已核编号','Verified paper index'):d.kind==='general'?l('论文分组','Paper blocks'):d.kind==='compact'?l('奇数项简化分组','Odd blocks without swaps'):d.kind==='fixed'?l('固定编号','Fixed branch')+' · '+d.n:(d.kind==='simple'?l('小整数构造','Small-input family'):d.kind==='block'?l('十二项分组公式','12-term block map'):l('目标专用余类','Target residue class')+' · '+d.kind);
const about=only?l('可编辑全部 103 个自由参数，按组定位，逐项复算。','Edit all 103 free inputs and check every term.'):l('6–9 项可查配对障碍并尝试割线。10–120 项可试论文分组。简式和验算支持 4–2,000 项。','Inspect pair obstructions for 6–9 terms or paper blocks for 10–120. Basic checks support 4–2,000.');
const big=l('使用 BigInt 在本机计算，不上传输入。','Exact BigInt arithmetic. Your inputs stay on this device.');
function startPreset(n){
 if(n>=6&&n<=9){
  const p=[[2,7,55,-1,-21,-54],[2,-7,-5,-9,-3,6,10],[1,6,9,11,-2,-2,-4,-13],[1,1,1,1,1,1,1,1,-2]][n-6].map(BigInt);
  const t=CubePair.search(p);if(t)return t;
 }
 if(n===10||n===11)return CubeGeneral.preset(n,'atlas');
 if(n>=12&&n<=120&&!branch[n])return CubeGeneral.preset(n,n%2?'compact':'general');
 return math.preset(n);
}
let d=startPreset(n),current=null,mode='make',timer;
const settings=l('分组与编号','Branch data'),certName=l('下载证书','Save certificate');
const termSwitch=only?'':'<div id="chooser"><label for="size">'+l('项数','Terms')+'</label><input type="number" id="size" min="4" max="2000" value="'+n+'">'+[6,7,8,9,10,11,12,13,16,30,100].map(k=>'<button class="chip" data-n="'+k+'">'+k+'</button>').join('')+'<button id="apply">'+l('切换','Apply')+'</button></div>';
$('app').innerHTML=`
<header><div class="wide"><a class="brand" href="${en?'../../index.html':'../../zh/index.html'}">Mandolin Maths Base</a><nav><a href="${route}">${l('论文','Paper')} ↗</a><a href="${h(alt.href)}" id="lang" lang="${en?'zh-CN':'en'}">${l('English','中文')}</a></nav></div></header>
<main class="wide">
<div class="intro"><div><p class="eyebrow">NUMBER THEORY &nbsp; / &nbsp; MULTICUBES &nbsp; · &nbsp; v1.27</p>
<h1>${title}</h1><p>${about} ${big}</p></div><a class="other" href="${other}">${only?l('多立方统一计算器','All term counts'):l('十二项专页','Twelve-cube page')} →</a></div>
<div class="actions" style="margin:0 0 12px"><a class="other" href="../six-full/?lang=${en?'en':'zh'}">${l('六项全覆盖 · 937 参数','Six-cube cover · 937 inputs')}</a> <a class="other" href="../seven-full/?lang=${en?'en':'zh'}">${l('七项双配对 · 411 参数','Seven · Two pairings · 411 inputs')}</a> <a class="other" href="../marked/?lang=${en?'en':'zh'}">${l('七项割线 · 189 参数','Seven · Secants · 189 inputs')}</a> <a class="other" href="../bounded-row/?lang=${en?'en':'zh'}">${l('七项有界情形 · 176 参数','Seven · Bounded case · 176 inputs')}</a> <a class="other" href="../rows/?lang=${en?'en':'zh'}">${l('七项 · 行公因数','Row content · 7')}</a><a class="other" href="../norm/?lang=${en?'en':'zh'}&amp;n=${n===7?7:6}">${l('六、七项 · 27 / 17 参数','6–7 · 27 / 17 inputs')}</a><a class="other" href="../six-seven/?lang=${en?'en':'zh'}&amp;case=${n===7?3:0}">${l('第 30–32 节','Sections 30–32')}</a><a class="other" href="../secants/?lang=${en?'en':'zh'}">${l('八项起 · 自动反推与重放','Auto recovery · 8+')} →</a><a class="other" href="../weights/?tab=weights&amp;lang=${en?'en':'zh'}&amp;n=${n}">${l('六项起 · 大权重反推','Large weights · 6+')}</a><a href="../weights/?lang=${en?'en':'zh'}&amp;n=${n}">${l('为什么有多套公式？','Why several maps?')}</a></div>
<details style="margin:0 0 16px"><summary>${l('其他专题计算器','More calculators')}</summary>
<p style="margin:0 0 12px"><a class="other" href="../product/?lang=${en?'en':'zh'}">${l('指定乘积计算器','Prescribed products')} →</a> &nbsp; ${l('第 17 节 · MN 等于多立方和，六项起完整正反推。参数改变时因子可变。','Section 17 · Products from six terms. Editing inputs can change both factors.')}</p>
<p style="margin:0 0 16px"><a class="other" href="../slice/?lang=${en?'en':'zh'}">${l('八项置零与七项公式','From eight cubes to seven')} →</a> &nbsp; ${l('第 16 节 · 旋转倍率、本原余类和配对限制','Section 16 · Rotation, primitive lifts and limits on paired recovery')}</p>
<p style="margin:0 0 16px"><a class="other" href="../sections/?lang=${en?'en':'zh'}">${l('六、七项 19 参数公式','19 inputs for six and seven cubes')} →</a> &nbsp; ${l('第 14–15 节 · 三个子族、一步判定与两步反推','Sections 14–15 · One-move decision and two-move search')}</p>
<p style="margin:0 0 16px"><a class="other" href="../paired/?lang=${en?'en':'zh'}">${l('六、七项配对割线计算器','Six and seven cubes')} →</a> &nbsp; ${l('第 13 节 · 定理 21 · 已有见证的转换','Section 13 · Theorem 21 · Paired witnesses')}</p>
</details>
${termSwitch}
<div class="tabs"><div role="group" aria-label="${l('计算模式','Mode')}">
<button id="make">${l('生成整数解','Generate')}</button><button id="check">${l('验算与反推','Check & recover')}</button><button id="lift">${l('同余提升','Residues')}</button><button id="replay">${l('重放证书','Replay')}</button></div>
<span id="formula"></span></div>
<div class="workspace">
<section id="controls" class="panel"></section>
<section class="panel results"><div id="result"></div></section>
</div>
<section class="foot"><h2>${l('如何理解结果','How to read the result')}</h2>
<p>${l('生成、验算和重放页的绿色校验表示立方和精确等于零。同余提升页只判断余数。下方提供整数运算的重放数据。有限次计算无法证明全覆盖。','On the generation, verification and replay tabs a green check means the displayed vector has zero cube sum exactly. A certificate records inputs for replay. A finite test cannot prove coverage.')}</p>
<p>${l('论文 v1.27 的定理 3 与 14 分别处理 n ≥ 12 和 n = 10、11。网页能核验部分统一编号，尚未实现任意目标的通用反推。十项的旧固定编号和十六项的单割线编号是补充例子。','Theorems 3 and 14 in v1.27 cover n ≥ 12 and n = 10, 11 respectively. This tool verifies individual indices. General recovery remains in progress. The older 10-term and one-secant 16-term presets are separate examples.')}</p>
<p>${l('八项起，定理 20 证明逐层枚举必能找到参数，可完全不用分解。网页的快速搜索可能只尝试其中一部分，用时超限不能判为无解。','From eight terms, Theorem 20 guarantees recovery by exhaustive search without factoring. A timeout in a shorter web search is inconclusive.')} <a href="../multicubes-v1.27-en.pdf#page=66">${l('定理 36 · 有理反推的限制','Theorem 36 · Limits on rational inverses')}</a></p>
<p><a href="../bridge/?lang=${l('zh','en')}">${l('从四项到六项 · 15 参数','From four cubes to six · 15 inputs')}</a> ${l('新增定理 50 的同余和整数对照，另附三对检验。','Compare congruences and exact recovery in Theorem 50, or test three pairs.')}</p>
<p><a href="../tower/?lang=${l('zh','en')}">${l('六项起 · 可逆参数族','From six terms · Injective families')}</a> ${l('每套用 n − 1 个自由整数。六、七项可以用不同公式反推同一目标，判定只限所选公式。','Only n − 1 free integers. Compare membership in two images on the same six- or seven-term target.')}</p>
<p><a href="../paired7/?lang=${l('zh','en')}">${l('六七项 · 配对和反推计算器','Six and seven terms · Pair sums and recovery')}</a> ${l('给定中心进入已解截面时可以反推并编辑整组参数。只选出中心还不够。','Recover and edit all inputs when a supplied center reaches a solved section. Selecting a center alone is insufficient.')}</p>
<details><summary>${l('验收标准与编号核验','Acceptance and index verification')}</summary>
<p>${l('验收须支持所有参数编辑，从任意有序整数解自动反推出统一有限族中的编号和参数，逐项还原原值并重放。单次命中只说明当前例子成立。','Acceptance requires editing every input, recovering a uniform-family index and inputs from any ordered solution, checking the original coordinates and replaying the certificate. One match verifies only the current example.')}</p>
<p>${l('令 B 为 997 以内的素数之积。第 8、9 节均有 L₁、L₂、c* ≥ B。本页检查 0 < |D₁| ≤ 42B²、0 < D₂ ≤ B²、0 < |c| ≤ B、e > 0、e 整除 c，进而核对 M、余类范围和 F(b) 的整除性。这是充分条件。','Let B be the product of primes through 997. Sections 8 and 9 give L₁, L₂, c* ≥ B. We check 0 < |D₁| ≤ 42B², 0 < D₂ ≤ B², 0 < |c| ≤ B and e a positive divisor of c, then verify M, the centered residue range and divisibility of F(b). These checks are sufficient.')}</p>
<p>${l('第 10 节补充子族使用 m = min(5, ⌊n/2⌋) 对，取 0 < |c| ≤ B。直接切线取 M = 3|c|。一次割线时还要求 0 < |D| ≤ B，取 M = (3c)²|D|³。两种情形都核对余类和常数整除性。','The Section 10 supplement uses m = min(5, ⌊n/2⌋) pairs and 0 < |c| ≤ B. Use M = 3|c| for a direct tangent. With one secant require 0 < |D| ≤ B and M = (3c)²|D|³. Both check the residues and constant divisibility.')}</p>
<p>${l('补充反推采用二元平方检验、三元格约化及合并系数。六至九项还会改变中心。搜索限制本原坐标绝对值不超过 2⁴⁴⁰，分解、中心和合并比例都有预算。配对诊断只能排除所列的直接法。','The supplementary inverse uses binary squares, lattice reduction and combined coefficients. It also varies centers for 6–9 terms. Primitive entries are limited to 2⁴⁴⁰ in magnitude. Factorization, centers and ratios are bounded. The audit concerns direct pairings alone.')}</p>
<p>${l('独立反推跳过预设。先检查等绝对值分组，再试至多 72 种顺序与小权重，再选三对，用模平方根和三维格约化求大整数权重。三对法最多考察三个各含 14 个坐标的子集，本原坐标绝对值限 2²⁰⁰。两次割线、分解和搜索均有限制，未命中不排除其他原像。','Independent recovery skips the presets. It checks a special equal-magnitude block, then tries up to 72 permutations with small weights, then modular square roots and three-dimensional lattice reduction on three disjoint pairs. This second stage uses up to three sets of at most 14 positions and primitive entries of magnitude at most 2²⁰⁰. The secants, factorization and search are restricted. A miss is inconclusive.')} <a href="https://johncremona.github.io/papers/conics.pdf">Cremona &amp; Rusin (2003)</a></p>
<p>${l('挑战样例取从 0 起算的 uᵢ = (i+1)⁵ + 222i² − 23，用小整数模式生成目标。独立反推只接收目标坐标，不读取生成时的参数。','Challenge uses uᵢ = (i+1)⁵ + 222i² − 23 starting at i = 0 in the small-input family. Only the target coordinates are passed to independent recovery.')}</p></details>
<details><summary>${l('公式和反推范围','Formulas and inverse scope')}</summary>
<p>${l('记 C(X) = Σxᵢ³，B(X,Y) = Σxᵢ²yᵢ。十二项取三组、四组、五组中心，依次记作 A、A′、V。用斜对称矩阵 K 取 X = K(Vᵢ²)，再算 G = 3B(X,V)X − C(X)V。','Write C(X) = Σxᵢ³ and B(X,Y) = Σxᵢ²yᵢ. In twelve variables, A, A′, V use three, four and five blocks respectively. With K skew-symmetric, set X = K(Vᵢ²), then G = 3B(X,V)X − C(X)V.')}</p>
<p class="eq">T<sub>A</sub>(X) = B(A,X)X − B(X,A)A<br>F = T<sub>A</sub>(T<sub>A′</sub>(G)) &nbsp; · &nbsp; P = g F(b + M u) / M</p>
<p>${l('编号固定后，F(b)/M 为整数常量。其余部分用差分乘法展开，正向输入仅参与加减乘。用自选中心反推时，按原尺度重算并逐项比较。网页只尝试指定的中心，不自动穷举全部中心。','For a fixed label, F(b)/M is an integer constant. The remaining polynomial uses addition, subtraction and multiplication. Recovery checks the chosen centers and compares each coordinate at the original scale. The browser does not search all centers.')}</p>
<p>${l('小整数模式在偶数项用 R，奇数项用相邻差确定配对和并作切线。快速反推先约去目标公因数。偶数项取 R(P)=H(P)P，必要时交换两个位置，再为这一目标选 M=|H|。奇数项仅尝试去掉零坐标，或选择等于全体坐标和的单项并满足切线条件。快速反推的编号取决于目标，未给统一上界。','Small inputs use R for even n or a tangent map with cyclic differences as pair sums for odd n. Fast recovery removes the content. For even n use R(P)=H(P)P, swapping entries when needed, then M=|H|. For odd n this shortcut tries removing a zero or finding a singleton equal to the total with a nonzero tangent factor. Labels depend on the target, without a uniform bound.')}</p>
</details>
<details><summary>${l('编辑、筛选与导出','Editing, filters and export')}</summary>
<p>${l('输入全局编号（如 #37）或名称（如 K[1,2]）后按回车。点击每格的 ↗ 可以查看及编辑完整整数。↑ ↓ 可加减 1。↶ 可恢复单项初值。','Enter an index such as #37 or a name such as K[1,2] and press Enter. Use ↗ for full-length editing, ↑ ↓ for steps of 1 and ↶ to revert one input.')}</p>
<p>${l('“全部”包含组内参数和最后的倍率 g。批量编辑和复制作用于所选组中全部匹配项，跨越分页。随机参数更改所有组。改动记录以当前分支初值为准，切换公式、项数或语言会在本页暂留编辑记录。刷新、重放或离开本页前请保存证书。','All includes the final scale g. Bulk edit and copy use the entire filtered selection across pages. Randomize affects every group. Changes refer to the initial inputs of this branch. Switching formulas, term counts or language keeps edits in this tab. Save a certificate before refreshing, replaying or leaving the page.')}</p>
<p>${l('参数名称及矩阵下标从 1 开始。A、A′、V 分别是两组割线中心和切线中心，K[i,j] 表示斜对称矩阵的上三角元素。编号常量 M、b 及分组顺序另列，改动自由参数时保持不变。','Input numbers and matrix indices start at 1. A and A′ are the secant centers, V is the tangent center and K[i,j] is an upper entry of a skew matrix. Branch constants M, b and the layout stay fixed when the free inputs change.')}</p>
</details>
<a href="../multicubes-v1.27-en.pdf#page=11">${l('第 11 页 · 分层公式','Page 11 · Formula')}</a> &nbsp; · &nbsp; <a href="../multicubes-v1.27-en.pdf#page=18">${l('第 18 页 · 算例','Page 18 · Example')}</a> &nbsp; · &nbsp; <a href="../multicubes-v1.27-en.pdf#page=19">${l('第 19 页 · 十项与十一项','Page 19 · 10 and 11 terms')}</a> &nbsp; · &nbsp; <a href="${route}">${l('论文与源稿','Paper and source')} →</a></section>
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
 if(k===n){$('size').value=n;return}
 stash();n=k;restore();
 if(!only){$('size').value=n;const u=new URL(location.href);u.searchParams.set('n',k);history.replaceState({},'',u);u.searchParams.set('lang',en?'zh':'en');$('lang').href=u.href}
 panel(mode);restoreForm();
}
const groupedType=k=>k==='general'||k==='compact'||k==='atlas';
const canUse=(k,size)=>size>=10&&size<=120&&(k==='atlas'||k==='general'||(k==='compact'&&size%2===1));
function groupRanges(state){
 if(CubePair.accepts(state.kind))return CubePair.groups(state.n,state.kind);
 if(groupedType(state.kind))return CubeGeneral.groups(state.n,state.kind);
 if(state.kind==='block'||state.kind==='fixed'&&state.n===12)return [['A',15],['A′',12],['V',9],['K',66]];
 if(state.kind==='fixed'&&state.n===16)return [['A',20],['V',17],['K',120]];
 if(state.kind==='fixed'&&state.n===10)return [['v',5],['K',10],['g₀',1],['u',5]];
 return [[state.kind==='simple'?'t':'u',state.u.length]];
}
const labelText=state=>{
 const v=theta(state);if(v.kind==='opposites')return '<details><summary>'+settings+'</summary><p>'+h(v.order.join(', '))+'</p></details>';if(!v.M)return '';
 return '<details class="label"><summary>'+settings+'</summary><p>'+l('以下是固定编号常量。布局中的坐标从 0 起算，编辑器中的参数从 1 起算。','These are constants of the selected branch. Layout slots start at 0. Editable inputs start at 1.')+'</p><p>M = '+h(v.M)+'</p><p>b = ('+h(v.b.join(', '))+')</p><p>'+h(json(v.other?{A:v.other,V:v.order}:v.layout||v.order).replace(/\s/g,''))+'</p></details>';
};
function namesFor(state){
 const groups=[],labels=[],N=state.u.length;
 for(const [title,count]of groupRanges(state)){
  const start=labels.length;
  if(groupedType(state.kind)||state.n===12&&['block','fixed'].includes(state.kind)){
   const labelKind=groupedType(state.kind)?state.kind:'general';
   for(let i=0;i<count;i++)labels.push(CubeGeneral.label(state.n,labelKind,start+i));
  }else if(title==='K'){
   const size=CubePair.accepts(state.kind)?Math.min(5,state.n>>1):state.n===10?5:state.n;
   for(let i=1;i<size;i++)for(let j=i+1;j<=size;j++)labels.push('K['+i+','+j+']');
  }else{
   for(let i=0;i<count;i++)labels.push(count===1?title:title+'['+(i+1)+']');
  }
  groups.push({title,start,count});
 }
 if(labels.length!==N)fail('invalid');
 labels.push('g');
 return {groups,labels};
}
function integerLimit(state){return groupedType(state.kind)||['fixed','block'].includes(state.kind)?256:2000}
const pretty=x=>x.toLocaleString(en?'en-US':'zh-CN');
function editor(state){
 const {groups,labels}=namesFor(state),N=state.u.length;
 const base=[...state.u.map(str),str(state.g)];
 return {source:state,groups,labels,N,base,values:base.slice(),section:0,filter:'all',page:0,per:8,
  changed:new Set(),invalid:new Set(),past:[],future:[],applied:true,live:true};
}
let edit=null,calcTimer;
let drafts=new Map(),fields={},imported=false;
function stash(){
 clearTimeout(timer);clearTimeout(calcTimer);
 fields={};
 for(const id of ['target','layout','centers','json','locate','modN','modZ'])if($(id))fields[id]=$(id).value;
 // A tab-local cache keeps edits through count and language switches.
 // Avoid retaining large untouched presets as the user explores term counts.
 if(imported||drafts.size||edit?.changed.size||edit?.past.length||edit?.future.length||mode!=='make'||edit?.section||edit?.filter!=='all'||edit?.per!==8||edit?.live===false||fields.locate||edit?.page)
  cache.set(n,{d,edit,drafts,fields,current,imported});
 else cache.delete(n);
}
function restore(){
 const state=cache.get(n);
 if(state){({d,edit,drafts,fields,current,imported}=state);cache.delete(n)}
 else{d=startPreset(n);edit=null;drafts=new Map();fields={};current=null;imported=false}
}
function restoreForm(){
 for(const [id,value]of Object.entries(fields)){
  if(!$(id)||$(id).value===value)continue;
  $(id).value=value;if(id==='target'||id==='json'||id==='centers'||id==='layout')dirty();
 }
}

function formulaFor(state){
 if(state.kind==='block'&&state.M===1n&&state.b.every(x=>x===0n))return 'raw';
 return state.kind;
}
function presetFor(k){
 if(k==='simple')return {kind:'simple',n,g:1n,u:math.base(n)};
 if(k==='raw')return small12();
 if(groupedType(k))return CubeGeneral.preset(n,k);
 return math.preset(n);
}
function errorText(ex){
 if(ex?.message==='budget')return n%2&&d.kind!=='compact'
  ?l('数值超过浏览器计算预算。请撤销，或将奇数组外乘数改回 0，或切换至“奇数项简化分组”。','The result exceeds the browser budget. Undo, zero the odd-block scales or choose “Odd blocks without swaps”.')
  :l('结果超过浏览器的计算预算。请撤销修改、减小输入或改用小整数模式。','This result exceeds the browser budget. Undo the edit, reduce values or use the small-input family.');
 return ex?.message==='invalid'||!(ex instanceof Error)||ex.name!=='Error'?l('数据或编号无效，请检查输入。','Invalid data or branch. Check the inputs.'):ex.message;
}
function make(){
 clearTimeout(calcTimer);
 if(!edit||edit.source!==d)edit=editor(d);
 const E=edit,{N,values,base,groups,labels,changed,invalid,past,future}=E;
 const form=formulaFor(d),max=integerLimit(d);
 const options=[
  ...(branch[n]?[['fixed',l('固定编号 · '+n+' 项','Fixed branch · '+n+' terms')]]:[]),
  ...(n===12?[['raw',l('十二项分组 · M = 1','12-term blocks · M = 1')]]:[]),
  ...(form==='atlas'||drafts.has('atlas')||n===10||n===11?[['atlas',l('论文有限族 · 已核编号','Verified paper index')]]:[]),
  ...(canUse('general',n)?[['general',l(n<12?'第 9 节分组 · M = 1':'第 8 节分组 · M = 1',n<12?'Section 9 blocks · M = 1':'Section 8 blocks · M = 1')]]:[]),
  ...(canUse('compact',n)?[['compact',l('奇数项简化分组','Odd blocks without swaps')]]:[]),
  ['simple',l('小整数模式','Small-input family')],
  ...['paired','shifted','opposites','R','S','block'].filter(k=>k===form||drafts.has(k)).map(k=>[k,kind(k===form?d:drafts.get(k).source)])
 ];
 const note=form==='raw'?l('原式取 M = 1，b = 0。初值仅用 0 和 ±1。','Initial values are 0 or ±1. Here M = 1 and b = 0.'):
  form==='opposites'?l('每个 t 产生一对相反数。奇数项会多一个零。','Each t produces an opposite pair. An odd size includes one zero.'):
  CubePair.accepts(form)?l('第 10 节的有限子族。每个原始量为 bᵢ + M uᵢ。初值 u 全为零也可能给出非零解。改变 u 即可生成新解。','Section 10 subfamily. Each raw input is bᵢ + M uᵢ. Zero u can give a nonzero solution. Edit u to obtain another.'):
  form==='atlas'?l('当前编号已按论文范围核验，可编辑全部 u 和倍率 g。编号常量固定。','The index passes the paper bounds. All u and g are editable. Index constants stay fixed.'):
  form==='general'&&n<12?l('第 9 节按第 25 页顺序配对，M = 1，b = 0。十一项预设将 A2、A′4 的外乘数置零，可修改。','Section 9 in the order on page 25, M = 1 and b = 0. The 11-term preset zeroes the A2 and A′4 scales, both editable.'):
  form==='general'?(n%2?l('包含全部置换门。预设与随机输入将 A3、A′4、V5 的外乘数 t 置 0。可逐一修改，若结果过大请用简化分组。','All swaps included. Presets and random inputs set t on A3, A′4 and V5 to zero. You can edit each. For very large results try the simplified blocks.'):l('使用第 8 节默认顺序，M = 1，b = 0。自由输入为 u 和倍率 g。','Section 8 in default order with M = 1, b = 0. Edit u and the scale g.')):
  form==='compact'?l('省略奇数组的置换门，演示便于计算的子族。','A smaller family omitting the odd-block swap gates.'):
  form==='simple'?l('此模式演示一族解。也可以输入目标直接验算。','This mode shows one family. You can also check a target directly.'):
  form==='block'||form==='fixed'?l('调节 g 可整体缩放。单个参数改变 1 就可能产生很长的整数。','Change g to rescale. Unit steps in other inputs can yield very long numbers.'):
  l('这组余类由目标反推得到。可编辑自由参数生成新解。','This class was recovered from a target. Vary inputs for new solutions.');
 const opt=(k,title)=>'<option value="'+h(k)+'">'+h(title)+'</option>';
 const step=(id,delta)=>'<button type="button" class="step" id="'+id+'" aria-label="g '+(delta>0?'+':'−')+' 1">'+(delta>0?'+':'−')+'</button>';
 const b=(id,t)=>'<button type="button" class="edBtn" id="'+id+'">'+t+'</button>';
 $('controls').innerHTML=
  '<div class="row cap"><h2>'+l('自由参数','Free inputs')+' <span class="count">'+pretty(N+1)+'</span></h2>'+
  '<div class="tools">'+b('undo',l('撤销','Undo'))+b('redo',l('重做','Redo'))+b('reset',l('恢复预设','Reset'))+'</div></div>'+
  '<label class="sr" for="method">'+l('构造方式','Formula')+'</label><select id="method">'+options.map(x=>opt(...x)).join('')+'</select>'+
  '<p class="hint introNote">'+note+'</p>'+
  '<div class="scale" id="gRow"><label for="scale">'+l('倍率','Scale')+' g <small>#'+(N+1)+'</small></label>'+
  step('minus',-1)+'<input id="scale" spellcheck="false" autocomplete="off" aria-label="'+l('倍率 g','Scale g')+'">'+step('plus',1)+
  '<button id="bigG" class="edBtn" aria-label="'+l('展开倍率','Expand scale')+'">↗</button></div>'+
  '<div id="sections" class="segments" role="group" aria-label="'+l('参数分组','Input groups')+'">'+
   groups.map((g,i)=>'<button id="sec'+i+'" title="#'+(g.start+1)+'–'+(g.start+g.count)+'">'+h(g.title)+'<span>'+pretty(g.count)+'</span></button>').join('')+
   '<button id="allGroups">'+l('全部','All')+'<span>'+pretty(N+1)+'</span></button></div>'+
  '<div class="edRow"><select id="filter" aria-label="'+l('筛选参数','Filter inputs')+'">'+
   opt('all',l('全部值','All values'))+opt('diff',l('已改动','Changed'))+opt('nonzero',l('非零','Nonzero'))+opt('error',l('输入有误','Invalid'))+'</select>'+
   '<div class="jump"><input id="locate" placeholder="'+(groups.length>1?'#37, K[1,2]':'#'+Math.min(N,10)+', '+h(labels[0]))+'" aria-label="'+l('参数序号或名称','Input number or name')+'" autocomplete="off" spellcheck="false">'+b('jump',l('定位','Go'))+'</div></div>'+
  '<div class="edRow view"><div><span id="scope"></span> <button class="text" id="edits"></button></div>'+
   '<div class="tools">'+b('bulk',l('批量编辑','Bulk edit'))+b('copySet',l('复制','Copy'))+'</div></div>'+
  '<div id="cells"></div><div id="pages" class="edRow pager">'+
   '<div class="tools">'+b('prev',l('上一页','Prev'))+'<span id="pageNo"></span>'+b('next',l('下一页','Next'))+'</div>'+
   '<select id="per" aria-label="'+l('每页显示数量','Inputs per page')+'">'+[8,16,32,64].map(a=>opt(a,a+l(' 个/页',' / page'))).join('')+(N<=500?opt(N+1,l('整组显示','Whole group')):'')+'</select></div>'+
  '<p class="error" role="alert" id="err"></p>'+
  '<div class="edActions"><div class="tools">'+b('random',l('随机参数','Randomize'))+'<label class="liveToggle"><input id="live" type="checkbox">'+l('自动计算','Live')+'</label></div>'+
  '<button class="primary" id="generate">'+l('计算整数解','Compute')+'</button></div>'+
  '<div id="edStatus" role="status"></div>'+labelText(d)+
  '<dialog id="editDialog" aria-labelledby="dlgTitle"><div class="row"><h2 id="dlgTitle"></h2><button id="closeDlg" aria-label="'+l('关闭','Close')+'">×</button></div>'+
   '<p id="dlgHint" class="hint"></p><textarea rows="8" id="pad" spellcheck="false" aria-labelledby="dlgTitle"></textarea>'+
   '<p id="dlgError" class="error" role="alert"></p><p id="padCount" class="hint"></p>'+
   '<div class="actions">'+b('padCopy',l('复制','Copy'))+b('padReset',l('填入初值','Initial values'))+'<button class="primary" id="applyPad">'+l('应用','Apply')+'</button></div></dialog>';
 $('method').value=form;$('scale').value=values[N];$('filter').value=E.filter;$('per').value=String(E.per);$('live').checked=E.live;
 const cell=i=>$('par'+i),input=i=>i===N?$('scale'):cell(i);
 let indices=[],display=[],pendingPad=[],typing=null;
 function visible(){
  const g=groups[E.section],start=g?g.start:0,end=g?g.start+g.count:N+1;
  if(E.filter==='diff'||E.filter==='error'){
   const set=E.filter==='diff'?changed:invalid;
   return [...set].filter(i=>i>=start&&i<end).sort((a,b)=>a-b);
  }
  const all=[];
  for(let i=start;i<end;i++)if(E.filter==='all'||(!invalid.has(i)&&!/^[-+]?0+$/.test(values[i])))all.push(i);
  return all;
 }
 function updateTools(){
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
  $('edits').textContent=l('已改 ','Changed ')+pretty(changed.size);
  $('edits').disabled=!changed.size;
  $('edits').title=l('查看全部已改参数','View all changes');
  $('copySet').title=l('复制筛选结果，包含所有分页','Copy all matches across pages');
  $('bulk').title=l('批量编辑筛选结果，包含所有分页','Edit all matches across pages');
  $('random').title=l('对所有组随机赋值，保留倍率 g','Randomize all groups and keep the scale g');
  $('gRow').classList.toggle('modified',changed.has(N));
  $('scale').setAttribute('aria-invalid',invalid.has(N));
  for(const i of display){
   $('field'+i)?.classList.toggle('modified',changed.has(i));
   cell(i)?.setAttribute('aria-invalid',invalid.has(i));
   if($('revert'+i))$('revert'+i).disabled=!changed.has(i);
  }
 }
 function paint(){
  typing=null;indices=visible();
  const pages=Math.ceil(indices.length/E.per);
  E.page=Math.max(0,Math.min(E.page,pages-1));
  const from=E.page*E.per;
  display=indices.slice(from,from+E.per);
  $('allGroups').setAttribute('aria-pressed',E.section<0);
  groups.forEach((_,i)=>$('sec'+i).setAttribute('aria-pressed',i===E.section));
  $('filter').value=E.filter;
  $('scope').textContent=(display.length?pretty(from+1)+'–'+pretty(from+display.length):'0')+' / '+pretty(indices.length);
  $('copySet').disabled=$('bulk').disabled=!indices.length;
  $('pages').hidden=indices.length<=8&&E.per===8;
  $('prev').disabled=E.page===0;$('next').disabled=E.page>=pages-1;
  $('pageNo').textContent=pretty(pages?E.page+1:0)+' / '+pretty(pages);
  const src=display.map(i=>{
   const name=h(labels[i]),tag= h(labels[i]+' · #'+(i+1)),stepper=(k,t)=>'<button id="'+k+i+'" aria-label="'+name+' '+t+' 1">'+t+'</button>';
   return '<div class="field" id="field'+i+'"><div class="fieldName">'+
   '<label title="'+tag+'" for="par'+i+'"><b>'+name+'</b><span>#'+(i+1)+'</span></label>'+
   '<button id="revert'+i+'" title="'+l('恢复初值 ','Restore ')+h(short(base[i]))+'" aria-label="'+l('还原 ','Restore ')+name+'">↶</button>'+
   '<button id="open'+i+'" title="'+l('展开编辑','Expand')+'" aria-label="'+l('展开编辑 ','Expand ')+name+'">↗</button></div>'+
   '<div class="stepper">'+stepper('dec','−')+'<input id="par'+i+'" aria-label="'+tag+'" autocomplete="off" spellcheck="false">'+stepper('inc','+')+'</div></div>';
  }).join('');
  $('cells').innerHTML=src||'<div class="none">'+l('当前分组没有匹配项。','No matching inputs here.')+' <button id="unfilter" class="text">'+l('显示全部值','Show all values')+'</button></div>';
  $('cells').scrollTop=0;
  if(!src)$('unfilter').onclick=()=>selectGroup(E.section,'all');
  for(const i of display){
   const el=cell(i);el.value=values[i];bind(el,i);
   $('dec'+i).onclick=()=>bump(i,-1n);$('inc'+i).onclick=()=>bump(i,1n);
   $('revert'+i).onclick=()=>commit([[i,base[i]]]);
   $('open'+i).onclick=()=>openPad([i]);
  }
  updateTools();
 }
 function selectGroup(g,f=E.filter){
  E.section=g;E.filter=f;E.page=0;paint();
 }
 function locate(i){
  E.filter='all';E.section=groups.findIndex(g=>i>=g.start&&i<g.start+g.count);
  E.page=Math.floor((i-(groups[E.section]?.start||0))/E.per);paint();
  const el=cell(i)||input(i);
  if(el){el.focus();el.select()}
 }
 function find(){
  const normalize=s=>s.toLowerCase().replaceAll('′',"'").replaceAll('，',',').replace(/[()（）\[\]\s_]/g,'');
  const t=normalize($('locate').value);
  const i=/^#?[0-9]+$/.test(t)?Number(t.replace('#',''))-1:labels.findIndex(x=>normalize(x)===t);
  if(i<0||i>N||!Number.isInteger(i)){msg(l('请输入 1 到 '+(N+1)+' 的编号，或参数名称。','Enter 1 to '+(N+1)+' or an input name.'));return}
  locate(i);
 }
 function bind(el,i){
  el.oninput=()=>commit([[i,el.value]],i,el);
  el.onblur=()=>{
   typing=null;
   if(!invalid.has(i))el.value=values[i];
   if(E.filter==='all')return;
   setTimeout(()=>{
    if(mode!=='make'||edit!==E||$('editDialog')?.open||$('cells')?.contains?.(document.activeElement))return;
    const shown=visible();
    if(shown.length!==indices.length||shown.some((i,j)=>i!==indices[j]))paint();
   },160);
  };
  el.onkeydown=e=>{
   if(e.key==='Enter'){e.preventDefault();compute(true)}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bump(i,e.key==='ArrowDown'?-1n:1n)}
  };
 }
 function limit(i){return Math.max(i===N?512:max,base[i].length)}
 function write(i,value,active=null){
  const s=String(value).trim().replaceAll('−','-');
  const valid=/^[+-]?[0-9]+$/.test(s)&&s.length<=limit(i);
  values[i]=valid?String(BigInt(s)):s;
  if(valid)invalid.delete(i);else invalid.add(i);
  if(values[i]!==base[i])changed.add(i);else changed.delete(i);
  if(i===N&&$('scale')!==active)$('scale').value=values[i];
  if(cell(i)&&cell(i)!==active)cell(i).value=values[i];
 }
 function stale(){
  dirty();E.applied=false;
  for(const id of ['take','save','copy'])if($(id))$(id).disabled=true;
  $('edStatus').textContent=l('已编辑，等待计算。','Edited. Results pending.');
 }
 function changedUI(active){
  clearTimeout(calcTimer);stale();
  if(!active&&E.filter!=='all')paint();else updateTools();
  if(invalid.size){
   const i=invalid.values().next().value;
   $('err').innerHTML='<button id="invalidLink" class="text">'+h(labels[i])+' #'+(i+1)+'</button> '+l('请输入十进制整数，最多 '+limit(i)+' 个字符。','Enter a decimal integer of at most '+limit(i)+' characters.');
   $('invalidLink').onclick=()=>locate(i);
   $('edStatus').textContent=l('有 '+invalid.size+' 项输入有误。',invalid.size+' invalid input(s).');
  }else if(E.live){
   if(active||N>5000)calcTimer=setTimeout(()=>compute(),N>5000?500:300);
   else compute();
  }
 }
 function commit(items,editAt=null,active=null){
  const delta=[];
  for(const [i,v]of items){
   const old=values[i];write(i,v,active);
   if(old!==values[i])delta.push([i,old,values[i]]);
  }
  if(!delta.length){updateTools();return;}
  if(editAt!==null&&typing===editAt&&past.length&&past.at(-1).length===1&&past.at(-1)[0][0]===editAt){
   const last=past.at(-1)[0];last[2]=values[editAt];if(last[1]===last[2])past.pop();
  }else{
   past.push(delta);
   while(past.length>1&&(past.length>80||past.reduce((n,a)=>n+a.length,0)>160000))past.shift();
  }
  typing=editAt;future.length=0;changedUI(active);
 }
 function travel(from,to,dir){
  if(!from.length)return;typing=null;
  const step=from.pop();to.push(step);
  for(const t of step)write(t[0],t[dir]);
  if(step.length===1&&step[0][0]!==N&&!display.includes(step[0][0]))locate(step[0][0]);
  changedUI(false);
 }
 function bump(i,delta){
  const x=invalid.has(i)?0n:BigInt(values[i]);const val=str(x+delta);
  if(val.length>limit(i)){msg(l('超出当前输入长度上限。','Input length limit exceeded.'));return}
  commit([[i,val]]);
 }
 function compute(explicit=false){
  clearTimeout(calcTimer);if(mode!=='make'||edit!==E)return;
  if(invalid.size){if(explicit)locate(invalid.values().next().value);return}
  try{
   const next={...d,g:BigInt(values[N]),u:values.slice(0,N).map(BigInt)};
   const result=math.run(next);
   $('err').textContent='';render(result,next,'',true);d=E.source=next;E.applied=true;
   $('edStatus').innerHTML='<a href="#result">'+l('已计算 · 查看结果 ↓','Updated · View result ↓')+'</a>';
   if(explicit&&window.innerWidth<=740)$('result').scrollIntoView({block:'start'});
  }catch(ex){
   stale();$('err').textContent=errorText(ex);
   $('edStatus').textContent=l('计算未完成，请调整输入。','Calculation stopped. Adjust the inputs.');
  }
 }


 function padCount(){
  const s=$('pad').value.trim();
  const count=s?s.split(/[\s,，;；、]+/).filter(Boolean).length:0;
  $('padCount').textContent=l('已输入 ','Entered ')+pretty(count)+' / '+pretty(pendingPad.length)+l(' 个整数',' integers')+(pendingPad.length===1?' · '+pretty(s.length)+l(' 字符',' characters'):'');
  $('dlgError').textContent='';
 }
 function openPad(ids){
  if(!ids.length)return;
  pendingPad=ids.slice();const count=ids.length;
  const idText=i=>labels[i]+' (#'+(i+1)+')';
  $('dlgTitle').textContent=count===1?idText(ids[0]):l('批量编辑','Bulk edit')+' · '+pretty(count);
  const summary=ids.length<=12?ids.map(idText).join('  '):idText(ids[0])+' … '+idText(ids.at(-1));
  $('dlgHint').textContent=count===1?l('初值 ','Initial ')+short(base[ids[0]],48):
   l('按当前筛选后的顺序，包含所有分页。用空格、换行或逗号分隔。','All filtered rows across pages, in order. Use spaces, line breaks or commas.')+' '+summary;
  $('pad').value=ids.map(i=>values[i]).join('\n');padCount();
  $('editDialog').showModal();$('pad').focus();$('pad').select();
 }
 $('closeDlg').onclick=()=>$('editDialog').close();
 $('pad').oninput=padCount;
 $('padCopy').onclick=()=>copy($('pad').value,l('已复制参数','Inputs copied'));
 $('padReset').onclick=()=>{$('pad').value=pendingPad.map(i=>base[i]).join('\n');padCount()};
 $('applyPad').onclick=()=>{
  try{
   const p=list($('pad').value,pendingPad.length,pendingPad.reduce((m,i)=>Math.max(m,limit(i)),0));
   const items=pendingPad.map((i,k)=>{
    const s=String(p[k]);if(s.length>limit(i))fail(labels[i]+l(' 超出输入长度限制。',' exceeds its length limit.'));
    return [i,s];
   });
   $('editDialog').close();commit(items);
  }catch(e){$('dlgError').textContent=errorText(e)}
 };
 $('bulk').onclick=()=>openPad(visible());
 $('copySet').onclick=()=>copy(visible().map(i=>values[i]).join('\n'),l('已复制当前筛选的参数','Filtered inputs copied'));
 $('bigG').onclick=()=>openPad([N]);
 $('method').onchange=()=>{
  const k=$('method').value;
  drafts.set(form,E);
  edit=drafts.get(k)||null;d=edit?edit.source:presetFor(k);current=null;
  if(edit&&!edit.applied)$('result').innerHTML='';
  make();
 };
 $('undo').onclick=()=>travel(past,future,1);$('redo').onclick=()=>travel(future,past,2);
 $('reset').onclick=()=>{
  commit([...changed].map(i=>[i,base[i]]));
  $('locate').value='';selectGroup(0,'all');
  if(!E.live&&!invalid.size)compute();
 };
 $('random').onclick=()=>{
  const random=()=>String(Math.floor(Math.random()*7)-3);
  const entries=range(N).map(i=>[i,((form==='general'||form==='atlas')&&n%2&&(n===11?/^((A2|A′4)·t)$/:/^((A3|A′4|V5)·t)$/).test(labels[i]))?'0':random()]);
  if(invalid.has(N)||values[N]==='0')entries.push([N,'1']);
  commit(entries);
  if(!E.live)compute();
 };
 $('generate').onclick=()=>compute(true);
 $('live').onchange=()=>{E.live=$('live').checked;clearTimeout(calcTimer);if(E.live&&!E.applied)compute()};
 $('minus').onclick=()=>bump(N,-1n);$('plus').onclick=()=>bump(N,1n);bind($('scale'),N);
 groups.forEach((_,j)=>$('sec'+j).onclick=()=>selectGroup(j));
 $('allGroups').onclick=()=>selectGroup(-1);
 $('filter').onchange=()=>selectGroup(E.section,$('filter').value);
 $('edits').onclick=()=>selectGroup(-1,'diff');
 $('per').onchange=()=>{E.per=Number($('per').value);E.page=0;paint()};
 $('prev').onclick=()=>{E.page--;paint()};
 $('next').onclick=()=>{E.page++;paint()};
 $('locate').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();find()}};
 $('jump').onclick=find;
 paint();if(invalid.size){$('result').innerHTML='';changedUI(null)}else compute();
}


let running=null,killTimer;
function haltDeep(){
 if(running){running.terminate();running=null}
 clearTimeout(killTimer);
 if($('deep'))$('deep').disabled=false;
 if($('halt'))$('halt').disabled=true;
 if($('deepInfo'))$('deepInfo').textContent='';
 if($('matchFactors'))$('matchFactors').textContent='';
}
function factorDetails(a){
 const box=$('matchFactors');
 if(!box||!Array.isArray(a)||a.length!==3)return;
 const rows=a.map(({s,values})=>{
  if(!s||!values.every(([p,e])=>p>1n&&e>0&&Number.isInteger(e)))return '';
  const prod=values.reduce((v,[p,e])=>v*(p**BigInt(e)),1n);
  if(prod!==math.abs(s))return '';
  return String(s)+' = '+(s<0n?'−':'')+(values.map(([p,e])=>String(p)+(e===1?'':'^'+e)).join(' × ')||'1');
 });
 if(rows.some(v=>!v))return;
 const add=(el,tag,text)=>{const v=document.createElement(tag);v.textContent=text;el.appendChild(v);return v};
 const t=add(box,'details','');
 add(t,'summary',l('查看命中方程的三个系数','Inspect the three coefficients used'));
 add(t,'p',l('求解 aX² + bY² + cZ² = 0 时用到的系数，按 a、b、c 排列。每行已乘回核对。','Coefficients a, b, c used in aX² + bY² + cZ² = 0. Each product was rechecked.'));
 rows.forEach(s=>add(t,'code',s));
 add(t,'p',l('这是辅助方程的分解。大因子仅做概率素性检验。原解另按顺序逐项用整数复算。','These are auxiliary coefficients. Large factors are tested for probable primality. The ordered answer is checked separately with exact integers.'));
}

function deepSearch(){guard(()=>{
 cancelScan();
 const y=list($('target').value,n,520);
 if(math.C(y)!==0n){render(y,null);return}
 const g=math.content(y)||1n;
 if(y.some(x=>math.abs(x/g)>1n<<440n))fail(l('深度搜索限本原坐标绝对值不超过 2⁴⁴⁰。','The primitive magnitude limit is 2⁴⁴⁰.'));
 if(typeof Worker!=='function'||typeof WebAssembly!=='object')fail(l('当前环境不支持后台 WebAssembly。仍可使用独立反推。','WebAssembly workers are unavailable. Independent recovery remains available.'));
 const seconds=Number($('deepBudget').value);
 if(!Number.isSafeInteger(seconds)||seconds<1||seconds>86400)fail(l('时限请填 1 到 86400 之间的整数秒。','Enter a whole number from 1 to 86400 seconds.'));
 const info=$('deepInfo'),start=Date.now();
 render(y,null,l('立方和已核对。搜索进度见输入区。','Sum verified. See the input panel for progress.'));
 const worker=new Worker('../solver/worker.js?v=20261215-w3');
 running=worker;
 $('deep').disabled=true;$('halt').disabled=false;
 info.textContent=l('正在载入本地计算模块…','Loading the computation module…');
 const done=t=>{if(running!==worker)return;haltDeep();info.textContent=t};
 const stopmsg=l('后台搜索已结束，未取得证书。','Background search ended without a certificate.');
 function abort(t){if(running!==worker)return;done(t);render(y,null,stopmsg)}
 killTimer=setTimeout(()=>abort(l('已达本次时限，未找到证书不代表无解。','Time limit reached. Not finding a certificate does not prove that no solution exists.')),seconds*1000);
 const failed=()=>abort(l('后台模块未完成。请尝试独立反推或离线包。','The worker could not finish. Try the regular search or offline bundle.'));
 worker.onerror=failed;
 worker.onmessage=event=>{
  if(worker!==running)return;
  if(Date.now()-start>=seconds*1000){abort(l('已达本次时限，未找到证书不代表无解。','Time limit reached. Not finding a certificate does not prove that no solution exists.'));return;}
  const {type,d,phase,stage,stats,bits}=event.data;
  if(type==='error'){failed();return}
  const elapsed=((Date.now()-start)/1000).toFixed(1);
  const line=l('已拆分 ','Splits ')+stats.splits+l(' 次 · 尝试 ',' · attempts ')+stats.candidates+' · '+elapsed+' s';
  if(type==='progress'){
   const alg={rho:'Pollard–Brent',ecm:'ECM',siqs:'SIQS'}[phase];
   info.textContent=(stage+1)+'/3 · '+alg+' · '+bits+' bit · '+line;return
  }
  if(type!=='answer'){failed();return}
  done(line+' · '+l('调用次数 ','Calls ')+'ρ '+stats.rho+' / ECM '+stats.ecm+' / SIQS '+stats.siqs);
  guard(()=>{
   if(!d){render(y,null,l('深度搜索未命中。有限的分解和分组尝试无法排除所有原像。','Deep search missed. The factorization and grouping budgets are finite.'));return}
   if(d.n!==n||!(d.kind==='atlas'||CubePair.accepts(d.kind))||String(math.run(d))!==String(y))fail('invalid');
   render(y,d,l('后台独立反推命中。主页面复算了编号和全部原始坐标。','Background recovery succeeded. The page rechecked the index and all original coordinates.'));
   if(n===6)pairChecks(y);
   factorDetails(stats.matched);
  });
 };
 worker.postMessage(y);
})}

let scanEpoch=0;
function cancelScan(){
 haltDeep();
 scanEpoch++;
 if($('sweep'))$('sweep').disabled=false;
 if($('stopSweep'))$('stopSweep').disabled=true;
 if($('scanProgress'))$('scanProgress').textContent='';
}
function runScan(){guard(()=>{
 cancelScan();
 const y=list($('target').value,n);
 if(math.C(y)!==0n){render(y,null);return}
 const f=math.content(y),z=y.map(v=>math.abs(v)/(f||1n));
 if(!f||z.includes(0n)||new Set(z).size!==n||z.some(v=>v>10n**80n)){
  fail(l('此检验要求无零项、绝对值两两不同，约去公因数后最大绝对值不超过 10⁸⁰。其他目标可选独立反推。','This test needs nonzero distinct magnitudes, at most 10⁸⁰ after dividing out the content. Try independent recovery for other targets.'));
 }
 const button=$('sweep'),progress=$('scanProgress'),epoch=scanEpoch;
 button.disabled=true;$('stopSweep').disabled=false;
 progress.textContent=l('检查配对与权重…','Checking pairs and weights…');
 const work=CubePair.sweep(y);
 const tick=()=>guard(()=>{
  if(scanEpoch!==epoch||$('sweep')!==button)return;
  const now=Date.now();let item;
  do{
   item=work.next();
   if(item.done){
    cancelScan();if(n<10)pairChecks(y);
    render(y,item.value,item.value?l('有界检验命中。已按原尺度还原每个坐标。','Bounded check succeeded. All coordinates recovered at the original scale.'):l('已排除全部直接配对切线。仍可尝试割线。','All direct paired tangents are excluded. A secant may still work.'));return;
   }
  }while(Date.now()-now<19);
  const {count,h,largest}=item.value;
  progress.textContent=l('已检查 ','Checked ')+count+l(' 组 · 当前权重 ',' tuples · current weight ')+h+l(' · 理论上界 ',' · bound ')+short(largest);
  setTimeout(tick,14);
 });
 tick();
})}
function dirty(){cancelScan();if($('pairReport'))$('pairReport').innerHTML='';if($('err'))$('err').textContent='';if($('old')){$('old').hidden=false;for(const id of ['take','save','send','copy'])if($(id))$(id).disabled=true}}
function guard(fn){
 if($('err'))$('err').textContent='';
 try{fn()}catch(ex){dirty();const m=errorText(ex);
 if($('err'))$('err').textContent=m;else msg(m);}
}
function pairChecks(y){
 const out=$('pairReport');if(!out)return;
 out.innerHTML='';
 if(math.C(y)!==0n){out.textContent=l('先输入立方和为零的向量。','Enter a zero sum first.');return}
 if(y.some(v=>String(v).length>4800)){out.textContent=l('配对检查限每项 4,800 位。','Pair audit supports up to 4,800 digits per coordinate.');return}
 const rows=CubePair.audit(y),k=rows.filter(x=>x.why).length;
 const desc=k===rows.length?l('当前目标的所有直接配对都失败。可继续试割线。','Every direct pairing fails for this target. A secant may still work.'):l('未排除的配对还需检查。','The remaining pairings are undecided by this test.');
 const fmt=x=>'<tr><td>'+x.order.map((a,i)=>i<2*(n>>1)?(i%2?'':(a+1)+'·'+(x.order[i+1]+1)):'['+(a+1)+']').filter(Boolean).join(' ')+'</td><td>'+x.s.map(z=>short(z,12)).join(', ')+'</td><td>'+(x.why==='R'?l('同号','Definite'):x.why?'p = '+x.why:'—')+'</td></tr>';
 out.innerHTML='<div class="proof"><b>'+l('已排除直接配对 ','Pairings excluded ')+k+' / '+rows.length+'</b><p>'+desc+'</p><details '+(n===6?'open':'')+'><summary>'+l('展开配对与阻塞素数','Show pairings and obstructing primes')+'</summary><p class="hint">'+l('位置从 1 起算，[ ] 为单项。表内对和已除去公因数。检查实数符号和 997 以内的奇素数。横线只表示未判定。','Slots start at 1. Brackets mark an unpaired slot. Pair sums use the primitive tuple. Signs and odd primes up to 997 are tested. A dash means undecided.')+'</p><div class="ledger"><table><thead><tr><th>'+l('配对','Pairs')+'</th><th>'+l('对和','Pair sums')+'</th><th>'+l('障碍','Place')+'</th></tr></thead><tbody>'+rows.map(fmt).join('')+'</tbody></table></div></details></div>';
}
// Theorem 19. This is a decision about a congruence class, separate from
// recovering a polynomial index for an exactly specified ordered vector.
function residueDecision(z,N){
 if(N<1n||z.length<6)fail(l('模数必须是正整数，项数至少为 6。','Use a positive modulus and at least six terms.'));
 let d=N;for(const x of z)d=math.gcd(d,x);
 const L=N/d,m=L*math.gcd(L,3n);
 const rem=(x,y)=>(x%y+y)%y;
 const r=z.reduce((a,x)=>{const y=(x/d)%m;return (a+y*y*y)%m},0n);
 const residue=rem(r,m);
 return {d,L,m,residue,raw:rem(((d*d)%N)*d*residue,N),ok:residue===0n};
}
// Table for six terms only. Keys use the modulus and six sorted residues.
// The decision above applies without the table.
function liftExample(z,N){
 const n=z.length;
 if(n===6&&N>=2n&&N<=10n&&globalThis.sixLifts){
  const entries=z.map((x,i)=>({i,r:Number((x%N+N)%N)})).sort((a,b)=>a.r-b.r);
  const row=globalThis.sixLifts[String(N)+':'+entries.map(t=>t.r).join('')];
  if(!row)return null;
  const y=Array(n).fill(0n);
  entries.forEach(({i},k)=>y[i]=BigInt(row[k]));
  if(math.C(y)||y.some((x,i)=>(x-z[i])%N))throw Error('invalid');
  return y;
 }
 const simple=[6n,-4n,-3n,-5n].concat(Array(n-4).fill(0n));
 if(simple.every((x,i)=>(x-z[i])%N===0n))return simple;
 return math.C(z)===0n?z:null;
}

function liftPanel(){
 const sample=(...a)=>a.concat(Array(n-a.length).fill(0));
 const brief=l('输入各位置的余数，判断能否同时来自一组立方和为零的整数。允许负数、零和重复项。','Can these residues occur together in an integer zero sum of cubes? Negative, zero and repeated entries are allowed.');
 const html='<h2>'+l('同余提升','Lifting residues')+'</h2><p class="hint">'+brief+'</p>'+
  '<label for="modN">'+l('模数 N','Modulus N')+'</label><input type="text" id="modN" inputmode="numeric" value="5" maxlength="4096" autocomplete="off">'+
  '<label for="modZ">'+l(n+' 个余数 z，空格或逗号分隔',n+' entries of z, separated by spaces or commas')+'</label><textarea id="modZ" spellcheck="false" rows="4"></textarea>'+
  '<div class="actions"><button class="primary" id="liftTest">'+l('判断能否提升','Check liftability')+'</button><button id="modCurrent">'+l('带入当前向量','Use current vector')+'</button></div>'+
  '<p class="hint">'+l('切换例子可对照两种容易判错的情况。','Compare the two obstructions with a class that lifts.')+'</p><div class="actions">'+
  '<button id="modYes">'+l('模 5 · 可提升','Mod 5 · lifts')+'</button><button id="modTwo">'+l('模 4 · 公因数','Mod 4 · content')+'</button><button id="modThree">'+l('模 3 · 缺一位','Mod 3 · extra digit')+'</button></div>'+
  '<p id="err" role="alert" class="error"></p><p class="hint">'+l('无需分解因数。模数和每项限 4,096 位。','No factoring. Up to 4,096 digits per input.')+'</p>';
 $('controls').innerHTML=html;
 const stale=()=>{
  fields.modN=$('modN').value;fields.modZ=$('modZ').value;
  $('err').textContent='';$('result').innerHTML='<p class="hint">'+l('输入已改变，点击“判断能否提升”重算。','The inputs changed. Check liftability again.')+'</p>';
 };
 const run=()=>{stale();guard(()=>{
  const N=number($('modN').value,4096),z=list($('modZ').value,n,4096);
  const {d,L,m,residue,raw,ok}=residueDecision(z,N);
  const heading=ok?l('存在同余的整数解','An integral lift exists'):l('不存在同余的整数解','No integral lift exists');
  const comment=raw!==0n?l('立方和在模 N 下已经非零。','The original cube sum is nonzero modulo N.'):
   residue%L!==0n?l('原立方和在模 N 下为零。除去公因数后，立方和未通过模 L 的检验。','The original congruence holds. After division by the common factor, the cube sum fails modulo L.'):
   !ok?l('通过了模 L 的检验。由于 3 整除 L，立方和还必须被 3L 整除。','The test modulo L passed. Since 3 divides L, divisibility by 3L is also required.'):
   l('至少有一组整数解逐项满足这些余数。这个结论允许坐标改变 N 的整数倍。','At least one zero sum has these residues. Each coordinate can change by an integer multiple of N.');
  const witness=ok?liftExample(z,N):null;
  const shown=witness&&witness.length<=120&&witness.every(x=>String(x).length<=500);
  const formula=shown&&n===6?witness.map(x=>'('+x+')³').join(' + ')+' = 0':'';
  const label=l('余数判定','Residue test');
  const line=(x,y)=>'<div><dt>'+x+'</dt><dd>'+y+'</dd></div>';
  $('result').innerHTML='<div class="row"><h2>'+label+'</h2><span class="state '+(ok?'pass':'bad')+'">'+heading+'</span></div>'+
   '<p class="hint">'+comment+'</p><dl class="liftSteps">'+
   line('C(z) mod N',raw)+line('d = gcd(N, z₁, …, zₙ)',d)+line('L = N / d',L)+line('m = L × gcd(L, 3)',m)+line('C(z / d) mod m',residue)+'</dl>'+
   (shown?'<div class="proof good"><b>'+l('一组已核验的整数解','One checked integral lift')+'</b><p><code>'+witness.join(', ')+'</code></p><p>'+formula+'</p><span>'+l('立方和为零，所有位置的余数逐项相符。','Exact zero sum. Every coordinate has the prescribed residue.')+'</span><div class="actions"><button id="liftUse">'+l('带入验算与反推','Use in recovery')+'</button></div></div>':'')+
   (n===6?'<p class="hint">'+l('模 2 至 10 的六项示例由独立搜索预先生成，按输入顺序还原。判定本身不使用查表。','For six terms and moduli 2 to 10, examples come from an independent search and are restored to input order. The test is independent of this table.')+'</p>':'')+
   '<p class="hint">'+l('C 表示立方和。最后一行余数为零时恰好可以提升。这里只判定存在性，不对指定整数向量反推参数。','C denotes the cube sum. A lift exists exactly when the last remainder is zero. This test does not recover parameters for a specified integer tuple.')+'</p>'+
   '<a target="_blank" rel="noopener" href="../multicubes-v1.27-en.pdf#page=30">'+l('论文第 30 页 · 定理 19','Page 30 · Theorem 19')+'</a>';
  if(shown)$('liftUse').onclick=()=>{current=witness;panel('check')};
 })};
 function loadExample(mod,z){$('modN').value=String(mod);$('modZ').value=z.join(' ');run()}
 $('modN').oninput=stale;$('modZ').oninput=stale;$('liftTest').onclick=run;
 $('modYes').onclick=()=>loadExample(5,sample(1,1,2));
 $('modTwo').onclick=()=>loadExample(4,sample(2));
 $('modThree').onclick=()=>loadExample(3,sample(1,1,1));
 $('modCurrent').onclick=()=>loadExample($('modN').value,current?.length===n?current:math.run(d));
 if('modZ' in fields){$('modZ').value=fields.modZ;$('modN').value=fields.modN;run()}else $('modYes').click();
}

function verify(){
 const p=current?.length===n?current:math.run(d);
 $('controls').innerHTML=`<div class="row"><h2>${l('输入目标','Target vector')}</h2>${n>=6&&n<=120?'<button id="challenge" class="text">'+l('挑战样例','Challenge')+'</button>':''}<button id="demo" class="text">${l('载入样例','Example')}</button></div>
 <label for="target">${l(n+' 个整数，空格、逗号或换行分隔',n+' integers, separated by spaces, commas or lines')}</label>
 <textarea spellcheck="false" id="target" rows="6"></textarea>
 ${n>=6&&n<=120?'<div class="actions"><button id="route119">'+(n>=8?l('自动选式与合并 · 第 12 节','Auto-select and merge · §12'):l('大权重反推 · 第 28 节','Large weights · §28'))+'</button></div>':''}
 <div class="actions"><button class="primary" id="verify">${l('验算立方和','Check sum')}</button><button id="back">${l('反推参数','Recover')}</button>${n>=6&&n<=120?'<button id="blind">'+l('独立反推 · 不用预设','Recover without presets')+'</button>':''}</div>
 ${n>=6&&n<=9?'<div class="actions"><button id="audit">'+l('检查全部直接配对','Audit direct pairings')+'</button>'+(n===6?'<button id="case6">'+l('六项障碍实例','Six-term obstruction')+'</button>':'')+'</div><div id="pairReport" aria-live="polite"></div>':''}
 ${n>=6&&n<=120?'<div class="deepbox"><div class="actions"><label for="deepBudget">' + l('时限（秒）','Time limit (seconds)') + '</label><input id="deepBudget" type="number" min="1" max="86400" step="1" inputmode="numeric" value="60" style="width:8rem"><button type="button" id="deepOne">' + l('1 分钟','1 minute') + '</button><button type="button" id="deepFive">' + l('5 分钟','5 minutes') + '</button></div><div class="actions"><button id="deep">'+l('深度反推 · Wasm','Deep recovery · Wasm')+'</button><button id="halt" disabled>'+l('停止深度反推','Stop deep search')+'</button>'+(n===6?'<button id="hard6">'+l('载入分解难例','Load factoring challenge')+'</button>':'')+'</div><p class="hint" id="deepInfo" role="status"></p><div id="matchFactors"></div><small>'+l('本机单线程后台运行，默认 60 秒；每次搜索均可调整或随时停止。仅在需要时分解系数。','One local worker. The default is 60 seconds; change the limit for each search or stop at any time. Factors coefficients as needed.')+' <a href="../solver/NOTICE.txt" target="_blank" rel="noopener">rusqsieve 0.5.0</a></small></div>':''}
 ${n>=6&&n<=120?'<details><summary>'+l('直接配对的有界检验 · 推论 18','Bounded direct-pair test · Corollary 18')+'</summary><p class="hint">'+l('限无零项、绝对值互异、本原高度 ≤ 10⁸⁰ 的解。六至九项检查全部配对，十项起选五对。按证明给出的有限界搜索，可能耗时极长，建议先试独立反推。可中止。','Requires nonzero distinct magnitudes and primitive height ≤ 10⁸⁰. Tests every pairing for 6–9 terms or selects five pairs from 10 on. The finite bound can be enormous. Try independent recovery first. You can stop this check.')+'</p><div class="actions"><button id="sweep">'+l('开始有界检验','Start bounded test')+'</button><button id="stopSweep" disabled>'+l('停止','Stop')+'</button></div><p id="scanProgress" class="hint" aria-live="polite"></p></details>':''}
 <p class="hint">${l('反推后可逐坐标比较、保存证书，或把参数送回生成页。','After recovery, compare coordinates, save the certificate or send the inputs to the generator.')}</p>
 ${n===12?`<details><summary>${l('指定中心与分组','Specify centers and layout')}</summary>
 <label for="centers">A · A′ · V &nbsp; ${l('共 36 个中心参数','36 center inputs')}</label>
 <textarea id="centers" spellcheck="false" rows="4">${raw12.b.slice(0,36).join(' ')}</textarea>
 <label for="layout">${l('三层分组，坐标从 0 开始','Three layouts, indexed from 0')}</label>
 <textarea id="layout" spellcheck="false" rows="5">${JSON.stringify(raw12.layout)}</textarea>
 <button id="strict">${l('仅用这些中心反推','Try only these centers')}</button></details>`:''}
 <p class="hint">${n>=6&&n<=9?l('先尝试直接配对，再试一次割线。仅覆盖第 10 节的部分编号。配对检查与参数搜索分别进行。','Try pairings and then one secant. Only a subset of Section 10 is searched. The pairing audit runs separately.'):n>=10&&n<=120?l('独立反推跳过样例和目标专用余类，搜索论文范围内的编号。挑战样例由小整数公式生成并自动独立反推，有限搜索未命中不排除其他参数。','Independent recovery skips presets and target-specific classes. Challenge generates a test from the small-input formula and immediately runs this search. It may miss valid inputs.'):l('本项数仅提供已知分支与快捷反推。','Only existing branches and shortcuts are available at this size.')}</p>
 <p class="error" id="err" role="alert"></p>`;
 if($('deep')){
  $('deep').onclick=deepSearch;
  $('deepOne').onclick=()=>{$('deepBudget').value='60'};
  $('deepFive').onclick=()=>{$('deepBudget').value='300'};
  $('halt').onclick=()=>{haltDeep();$('deepInfo').textContent=l('已停止。','Stopped.');render(list($('target').value,n,520),null,l('已停止后台搜索，未作判定。','Search stopped without a conclusion.'))};
  if($('hard6'))$('hard6').onclick=()=>{$('target').value='684244818657773 55697919205297 5102866216201347 -3009140063594811 17908962068645201 -18018402676481327';test()};
 }
 if($('sweep')){$('sweep').onclick=runScan;$('stopSweep').onclick=()=>{cancelScan();$('scanProgress').textContent=l('已停止，尚无判定。','Stopped without a conclusion.')}};
 $('target').value=p.join(' ');$('controls').oninput=dirty;
 if($('route119'))$('route119').onclick=()=>guard(()=>{
 const a=$('target').value.trim().split(/[\s,，;；、]+/);if(a.length!==n||a.some(x=>!/^[+-]?\d+$/.test(x)))fail(l('请核对项数和整数格式','Check the integer count and format'));
 if(math.C(a.map(BigInt)))fail(l('目标的立方和不为零','Nonzero cube sum'));
 sessionStorage.setItem('cubeCoords119',a.join(' '));
 location.href=(n>=8?'../secants/?':'../weights/?tab=weights&')+'lang='+(en?'en':'zh')+'#coordinates'
 });
 if($('audit'))$('audit').onclick=()=>guard(()=>pairChecks(list($('target').value,n)));
 if($('case6'))$('case6').onclick=()=>{$('target').value='2 7 55 -1 -21 -54';test(true,false,true)};
 if($('challenge'))$('challenge').onclick=()=>{
  const u=range(n).map(i=>(BigInt(i)+1n)**5n+222n*BigInt(i)**2n-23n);
  $('target').value=math.run({kind:'simple',n,u,g:1n}).join(' ');test(true,false,true);
 };
 $('demo').onclick=()=>{$('target').value=math.run(startPreset(n)).join(' ');if(n===12){$('centers').value=raw12.b.slice(0,36).join(' ');$('layout').value=JSON.stringify(raw12.layout)}test()};
 function test(recover=false,strict=false,blind=false){guard(()=>{
  cancelScan();const y=list($('target').value,n);
  if($('pairReport'))$('pairReport').innerHTML='';
  if(math.C(y)!==0n||!recover){render(y,null);return}
  if(n>=6&&n<=9){
   const hit=CubePair.search(y);
   if(n===6)pairChecks(y);
   if(hit||blind){
    render(y,hit,hit?kind(hit)+l(' · 已从目标独立反推，按原顺序逐项相等。',' · Independently recovered, with every coordinate in order.'):l('本次有限搜索未命中。仍可能有其他原像。','No hit in this limited search. Other preimages may exist.'));return
   }
  }
  if(blind){
   if(!math.content(y)){render(y,{...CubeGeneral.preset(n),g:0n},l('零解属于论文单列的零映射，附 g = 0 的重放参数。','The zero map is explicitly included. The replay uses g = 0.'));return}
   const d2=CubeGeneral.search(y)||CubePair.search(y);
   if(d2&&CubePair.accepts(d2.kind)){render(y,d2,kind(d2)+l(' · 第 10 节补充分支，原顺序逐项一致。',' · Supplementary Section 10 branch. All coordinates match.'));return}
   render(y,d2,d2?((d2.viaMixed?l('等绝对值分组','Equal-magnitude blocks'):d2.viaLattice?l('三对格约化','Three-pair lattice reduction'):l('小权重搜索','Small weights'))+l(' · 独立反推命中，原顺序逐坐标一致。',' · Independent recovery matched every coordinate in order.')):l('有限搜索未命中。仅完成验算，其他编号仍有可能。','Bounded search missed. Only the sum was verified. Other indices may work.'));return
  }
  if(n===12&&math.content(y)&&y.every(a=>String(a).length<=1000)){
   const w=math.twelveBack(y,JSON.parse($('layout').value),list($('centers').value,36,100));
   if(w){const reg=[...w.D,w.c,w.e];if(cert12(w.d,reg))w.d.reg=reg;
   render(y,w.d,l('指定中心命中，逐坐标相等。','Chosen centers recovered every coordinate.')+' D₁ = '+w.D[0]+', D₂ = '+w.D[1]+', e = '+w.e+', c = '+w.c);return}
  }
  if(strict){render(y,null,l('指定中心未命中或超出本页中心反推范围。此结果不排除其他中心。','The centers did not match or the target exceeds the center-search size limit. Other centers remain possible.'));return}
  for(const trial of [d,startPreset(n)]){
   const v=math.run({...trial,g:1n}),k=v.findIndex(x=>x!==0n);
   if(k>=0&&y[k]%v[k]===0n){
    const g=y[k]/v[k];
    if(v.every((x,i)=>x*g===y[i])){render(y,{...trial,g},l('已匹配该分支，所有坐标完全一致。','Known branch matched every coordinate.'));return}
   }
  }
  if(n>=10&&n<=120&&math.content(y)){
   const got=CubeGeneral.search(y);
   if(got){render(y,got,(got.viaLattice?l('三对格约化 · ','Lattice reduction · '):'')+l('自动搜索命中，逐坐标还原原值。','Search recovered every original coordinate.'));return}
  }
  const w=math.inverse(y);
  if(!w){render(y,null,l('立方和为零。当前快捷反推未命中，不能由此判断没有其他原像。','The sum is zero. This shortcut found no preimage. Other preimages may exist.'));return}
  render(y,w,w.kind==='simple'?l('全零目标以 g = 0 命中。','The zero target uses g = 0.'):l('本次使用目标专用余类。所有坐标完全一致，尚未核对它是否在统一有限表内。','Target-specific class. All coordinates match. Membership in a uniform finite list has not been checked.'));
 })}
 $('verify').onclick=()=>test();$('back').onclick=()=>test(true);
 if($('blind'))$('blind').onclick=()=>test(true,false,true);
 if($('strict'))$('strict').onclick=()=>test(true,true);test();
}

function blank(){ $('result').innerHTML='<div class="empty">'+l('选择 JSON 证书后，将在本地重算并逐项比较。','Load a JSON certificate to recompute and compare every entry locally.')+'</div>'}
function replay(){
 $('controls').innerHTML=`<h2>${l('重放证书','Replay a certificate')}</h2><p class="hint">${l('选择本页导出的 v1.1 至 v1.4 JSON 文件，或粘贴证书内容。只读取声明的数字字段，不执行导入代码。','Choose a v1.1 to v1.4 JSON export from this tool or paste its contents. No executable code is imported.')}</p>
 <input id="upload" type="file" accept=".json,application/json"><label for="json">JSON</label><textarea spellcheck="false" id="json" rows="8"></textarea>
 <div class="actions"><button class="primary" id="runfile">${l('重放并比较','Replay & compare')}</button><button id="example">${l('载入样例','Example')}</button></div><p class="error" role="alert" id="err"></p>`;
 $('controls').oninput=dirty;blank();
 const read=()=>guard(()=>{blank();
  const body=$('json').value;if(body.length>12000000)fail(l('文件过大。','File too large.'));
  const data=JSON.parse(body),o=data.inputs,k=o.n;
  if(!['multicubes-1.1','multicubes-1.2','multicubes-1.3','multicubes-1.4'].includes(data.format)||!Number.isInteger(k)||k<4||k>2000||only&&k!==12||!Array.isArray(o.u)||!Array.isArray(data.vector)||data.vector.length!==k||(groupedType(o.kind)?(!canUse(o.kind,k)||o.u.length!==CubeGeneral.groups(k,o.kind).reduce((sum,v)=>sum+v[1],0)):o.u.length>2200))fail(l('证书版本或项数不符。','Wrong certificate version or term count.'));
  const a=x=>{if(typeof x!=='string')fail('invalid');return number(x,600000)};
  if(groupedType(o.kind)&&(o.u.some(x=>typeof x!=='string'||x.length>256)||typeof o.g!=='string'||o.g.length>512))fail('invalid');
  const r={kind:o.kind,n:k,g:a(o.g),u:o.u.map(a)};
  if(CubePair.accepts(o.kind)){
   if(k<6||k>120||o.u.some(x=>x.length>12000)||o.g.length>150001)fail('invalid');
   r.order=o.order;
   if(o.kind!=='opposites'){
    if(!Array.isArray(o.reg)||o.reg.length!==2||!Array.isArray(o.b)||o.b.length!==o.u.length||o.b.some(x=>typeof x!=='string'||x.length>2600)||typeof o.M!=='string'||o.M.length>2600||o.reg.some(x=>typeof x!=='string'||x.length>435))fail('invalid');
    r.reg=o.reg.map(a);r.b=o.b.map(a);r.M=a(o.M);if(o.kind==='shifted')r.other=o.other;
   }
  }
  if(['R','S','block','atlas'].includes(o.kind)){
   if(o.kind==='atlas'&&(typeof o.M!=='string'||o.M.length>18000||!Array.isArray(o.b)||o.b.some(x=>typeof x!=='string'||x.length>18000)))fail('invalid');
   if(o.kind==='atlas'||o.kind==='block'&&o.reg){
    if(!Array.isArray(o.reg)||o.reg.length!==4||o.reg.some(x=>typeof x!=='string'||x.length>1100))fail('invalid');
    r.reg=o.reg.map(a);
   }
   if(!Array.isArray(o.b)||o.b.length!==o.u.length)fail('invalid');
   r.b=o.b.map(a);r.M=a(o.M);
   if(o.kind==='block')r.layout=o.layout;
   else r.order=o.order;
  }
  if(['block','fixed'].includes(o.kind)&&[...r.u,...(r.b||[]),r.g,r.M||1n].some(x=>String(x).length>5000))fail(l('编号或输入过长。','Label or inputs too long.'));
  if(r.kind==='block'&&r.reg&&!cert12(r,r.reg))fail('invalid');
  const v=math.run(r);
  if(String(v)!==String(data.vector.map(a))||math.C(v)!==0n)fail(l('重放不符。请检查参数与目标坐标。','Replay mismatch. Check parameters and coordinates.'));
  n=k;cache.delete(k);imported=true;d=r;edit=null;drafts.clear();if(!only){$('size').value=n;const path=new URL(location.href);path.searchParams.set('n',n);history.replaceState({},'',path);path.searchParams.set('lang',en?'zh':'en');$('lang').href=path.href}heading();
  render(v,r,l('证书重放成功。所有坐标一致。','Replay passed. All coordinates agree.'));
 });
 $('upload').onchange=async()=>{const f=$('upload').files[0];if(!f)return;if(f.size>12000000){msg(l('文件过大','File too large'));return}
 const t=await f.text();if(!$('json'))return;$('json').value=t;read()};
 $('runfile').onclick=read;$('example').onclick=()=>{const x=startPreset(n);$('json').value=certificate(x,math.run(x));read()};
}
function certificate(x,v){return json({format:'multicubes-1.4',inputs:x,vector:v})}
function save(filename,s){
 const link=document.createElement('a');link.download=filename;link.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
}
async function copy(s,note){
 try{await navigator.clipboard.writeText(s)}
 catch{const el=document.createElement('textarea');document.body.append(el);el.value=s;el.select();const ok=document.execCommand('copy');el.remove();if(!ok){msg(l('请手动复制。','Please copy manually.'));return}}
 msg(note||l('完整坐标已复制','All coordinates copied'));
}
function short(x,k=24){const a=str(x);return a.length<=k?a:a.slice(0,10)+'…'+a.slice(-7)+' ('+(x<0n?a.length-1:a.length)+l(' 位)', ' digits)')}
function cert12(x,reg){
 if(!CubeGeneral.inside(reg,x.M)||!x.b.every(v=>v>=-(x.M/2n)&&2n*v<x.M))return false;
 const [A,B,V]=x.layout;
 const same=(g,k)=>[...g].sort((a,b)=>a-b).join() === [...k].sort((a,b)=>a-b).join();
 return same(A[0],B[0].concat(B[1]))&&same(A[1],B[2])&&same(A[2],B[3])&&
 same(V[0],B[0])&&same(V[1],B[1])&&same(V[2].concat(V[3]),B[2])&&same(V[4],B[3]);
}
function status(x,ok){
 if(!ok)return '';
 const q=x?.kind;
 if(CubePair.accepts(q)){
  const tag=l('补充子族 · 本编号已核验','Supplement · index verified');
  if(q==='opposites')return '<div class="proof good"><b>'+tag+'</b><p>'+kind(x)+'</p></div>';
  const [D,c]=x.reg,raw=x.b.map((b,i)=>b+x.M*x.u[i]),m=Math.min(5,n>>1),k=q==='shifted'?m:0;
  function directions(ids,j){
   const out=Array(n).fill(0n);
   for(let i=0;i<m;i++){out[ids[2*i]]=raw[j+i];out[ids[2*i+1]]=-raw[j+i]}
   return out.map(x=>short(x,15)).join(', ');
  }
  return '<div class="proof good"><b>'+tag+'</b><div>'+kind(x)+'</div><p>'+l('尚未证明本子族全覆盖。','No full coverage claim for this subfamily.')+'</p><details '+(n===6?'open':'')+'><summary>'+l('中心与固定编号','Centers and fixed label')+'</summary><div>'+(k?'A = ('+directions(x.other,0)+')<br>':'')+'V = ('+directions(x.order,k)+')<br>'+(k?'D = '+D+' · ':'')+'c = '+c+'<br>M = '+x.M+'</div></details></div>';
 }
 const reg=(q==='atlas'||q==='block'&&x.reg)?x.reg:null;
 if(reg)return '<div class="proof good"><b>'+l('论文有限族 · 本编号已核验','Paper family · index verified')+'</b><div>D₁ = '+short(reg[0])+' · D₂ = '+short(reg[1])+' · e = '+short(reg[3])+' · c = '+short(reg[2])+'</div><small>'+l('仅核验本编号，通用反推待验收。','This index only. General recovery remains open in the app.')+'</small><details><summary>'+l('查看编号常量','Index constants')+'</summary><div>D₁ = '+reg[0]+'<br>D₂ = '+reg[1]+'<br>e = '+reg[3]+'<br>c = '+reg[2]+'<br>M = '+x.M+'</div></details></div>';
 const t=!x?l('仅验算立方和 · 尚无反推证书','Sum checked only · no recovered inputs'):
 q==='R'||q==='S'?l('目标专用余类 · 未核统一编号','Target-specific class · no uniform index check'):
 q==='block'&&x.M!==1n?l('给定分组 · 未核统一编号','Specified layout · uniform index unchecked'):
 q==='fixed'?l('预置编号 · 仅验证当前计算','Preset · this computation only'):l('生成分支 · 仅验证当前计算','Generator · this computation only');
 return '<div class="proof">'+t+'</div>';
}
function render(v,x,note='',computed=false){
 if(x&&!computed&&String(math.run(x))!==String(v))fail('invalid');
 current=v;
 const sum=math.C(v),ok=sum===0n,G=math.content(v),m=v.reduce((z,x)=>z>math.abs(x)?z:math.abs(x),0n);
 const p=v.filter(x=>x>0n).length,q=v.filter(x=>x<0n).length;
 const vp=ok&&G&&n>=8?v.map(y=>y/G):[];
 const info=vp.length?'<details><summary>'+l('本原类型','Primitive type')+' ('+vp.filter(y=>y%3n).length+', '+Math.abs(vp.reduce((a,y)=>a+Number(((y+1n)%3n+3n)%3n)-1,0))+') · '+l('奇数 ','Odd ')+vp.filter(y=>y%2n).length+'</summary><p>'+l('前两数分别为非 3 倍数的个数和两种非零余数的个数差的绝对值。类型不能唯一决定分支。','Nonzero count and absolute imbalance mod 3. Type does not determine a unique label.')+'</p></details>':'';
 const line=(a,i)=>'<div class="num"><small>x<sub>'+(i+1)+'</sub></small><code class="'+(a<0n?'negative':'')+'">'+short(a,18)+'</code></div>';
 const extra=x&&mode!=='make'?'<details class="witness" open><summary>'+l('反推 / 重放参数','Recovered or replayed inputs')+'</summary><p>'+kind(x)+' · g = '+x.g+(x.M?' · M = '+short(x.M):'')+'</p><p class="small">u = ('+x.u.slice(0,20).map(a=>short(a)).join(', ')+(x.u.length>20?' … '+l('共 '+pretty(x.u.length)+' 项，可带入生成页逐项编辑。',pretty(x.u.length)+' entries. Use in generator to edit.'):'')+')</p><button id="send">'+l('带入生成页','Use in generator')+' →</button></details>':'';
 const shown=v.slice(0,60);
 $('result').innerHTML=`
 <p id="old" hidden>${l('输入已改。下方仍为上次计算结果。','Inputs changed. The previous result is still shown.')}</p>
 <div class="row"><h2>${l('计算结果','Result')}</h2><span class="state ${ok?'pass':'bad'}">${ok?l('✓ 立方和为零','✓ Zero sum'):l('✕ 立方和非零','✕ Nonzero sum')}</span></div>
 <div class="eqsum ${ok?'':'bad'}" aria-live="polite">∑ xᵢ³ = ${short(sum,32)}</div>
 ${status(x,ok)}
 ${info}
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
  const data=certificate(x,v);$('data').value=data;
  if(data.length>12000000)$('save').insertAdjacentText('afterend',l('证书超过本页重放上限，可下载留存。','Certificate exceeds the replay limit. You can still save it.'));
  $('save').onclick=()=>save('multicubes-'+n+'-v1.4.json',data);
  if($('send'))$('send').onclick=()=>{if(edit)drafts.set(formulaFor(edit.source),edit);d=x;imported=true;edit=null;panel('make')};
 }
}
function heading(){
 $('formula').textContent='x₁³ + ⋯ + xₙ³ = 0  ·  n = '+n;
 document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.n)===n));
}
function panel(k){cancelScan();
 clearTimeout(calcTimer);
 if(mode==='make'&&$('generate')&&k!=='make'&&edit?.source===d&&!edit.applied){
  if(!edit.invalid.size)$('generate').click();
  if(edit&&!edit.applied){
    msg(l('仍有未完成的输入。下方使用上次有效结果。','Some edits are pending. Using the last valid result.'));
    if(!current||current.length!==n)current=math.run(startPreset(n));
  }
 }
 $('lift').hidden=n<6;
 if(k==='lift'&&n<6)k='make';
 if(mode==='lift'&&k!=='lift')$('result').innerHTML='';
 mode=k;heading();
 for(const t of ['make','check','lift','replay'])$(t).setAttribute('aria-pressed',t===mode);
 $('controls').oninput=null;
 if(mode==='make')make();else if(mode==='check')verify();else if(mode==='lift')liftPanel();else replay();
}
if(!only){
 $('apply').onclick=()=>setSize(Number($('size').value));$('size').onkeydown=e=>{if(e.key==='Enter')$('apply').click()};
 document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>setSize(Number(b.dataset.n)));
}
for(const t of ['make','check','lift','replay'])$(t).onclick=()=>panel(t);
$('lang').onclick=event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0)return;
 event.preventDefault();stash();
 const next=new URL($('lang').href||alt.href);
 if(!only)next.searchParams.set('n',n);
 history.replaceState({},'',next);
 cancelScan();const previous=mode;mode='unmounted';
 mount(cache,next.href,previous);
};
if(cache.has(n))restore();
mode=initialMode;panel(initialMode);restoreForm();
if(n>=6&&url.searchParams.get('example')==='lift'&&initialMode==='make'&&!cache.size)panel('lift');
if(n===6&&url.searchParams.get('example')==='factor'&&initialMode==='make'&&!cache.size){
 panel('check');$('hard6').click();
}
if(n===6&&url.searchParams.get('example')==='obstruction'&&initialMode==='make'&&!cache.size){
 panel('check');$('case6').click();
}
})();

