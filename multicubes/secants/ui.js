(function(){
'use strict';
const workerSrc=URL.createObjectURL(new Blob([document.getElementById('core').textContent,'\n',document.getElementById('background').textContent],{type:'text/javascript'}));
const $=i=>document.getElementById(i),url=new URL(location.href),en=url.searchParams.get('lang')==='en',L=(a,b)=>en?b:a;
const list=n=>Array.from({length:n},(_,i)=>i),samples={8:'1 12 -2 -11 5 8 -3 -10',9:'4 14 -3 -15 6 8 -1 -2 -5'};
const title=L('割线消因子计算器','Secant cancellation');
const captions={
 title,back:L('统一计算器','Main calculator'),lang:L('English','中文'),desc:L('从有序整数解反推公式编号和自由参数。正向计算采用整系数多项式，d 取零也能计算。','Recover the index and free inputs from an ordered integral solution. The integer polynomial works even at d = 0.'),
 targetHeading:L('输入目标','Target'),s8:L('八项例子','8 terms'),s9:L('九项例子','9 terms'),a8:L('八项 · 固定配对障碍','8 · obstructed pairs'),a9:L('九项 · 固定配对障碍','9 · obstructed pairs'),go:L('反推参数','Recover'),busy:L('停止','Stop'),upload:L('导入证书重放','Replay file'),use:L('把结果作为目标','Use output as target'),output:L('按原顺序复算','Ordered result'),save:L('导出证书','Save JSON'),copy:L('复制结果','Copy'),raw:L('转到原始多项式','Use raw polynomial'),editHeading:L('自由整数参数','Free integer inputs'),run:L('按参数计算','Evaluate'),reset:L('还原参数','Reset'),undo:L('撤销','Undo'),bulkHead:L('按顺序批量编辑全部参数，最后一个是 g','Bulk edit all inputs, with g last'),fill:L('读出当前值','Load values'),paste:L('应用并计算','Apply & run'),labelHead:L('查看固定编号和原始输入','Index and raw inputs'),freshHead:L('自选项数与割线次数','Set term and secant counts'),freshInfo:L('创建 M = 1 的空白公式。8 ≤ n ≤ 120，0 ≤ k ≤ 5⌊n/2⌋ + 19。k 增大时参数和中间整数增长很快，可能超出设备资源。','Open a blank M = 1 formula. 8 ≤ n ≤ 120 and 0 ≤ k ≤ 5⌊n/2⌋ + 19. Long chains may exhaust device resources.'),
 blank:L('打开空白公式','Open blank formula'),paper:L('论文 §12 · 定理 20','Paper §12 · Theorem 20'),py:L('下载 Python 验证器','Python verifier'),article:L('论文导读','Article'),
 scope:L('全部运算在本机完成。M、余类 b、坐标顺序与 k 固定。自由输入 u 对应原始输入 b + Mu，g 控制整体倍数。转到原始多项式会把 M 改成 1、b 改成 0，输出会改变。程序用首一多项式消去各步的 d³，无需分解大整数。论文证明尚待独立复核。','Local computation. The index fixes M, residues b, order and k. Raw inputs are b + Mu and g sets the scale. Raw mode uses M = 1 and b = 0, changing the output. Monic division cancels each d³ without factoring. The proof awaits independent review.')
};
for(const [i,x] of Object.entries(captions))$(i).textContent=x;
document.title=title+' · Mandolin Maths Base';document.documentElement.lang=en?'en':'zh-CN';
const alt=new URL(url);alt.searchParams.set('lang',en?'zh':'en');$('lang').href=alt.href;
$('article').href=en?'../index.html':'../../zh/multicubes/';$('back').href='../calculator/?n=8&lang='+(en?'en':'zh');
$('target').ariaLabel=captions.targetHeading;$('filter').placeholder=L('按名称或编号查找','Name or #index');$('filter').ariaLabel=$('filter').placeholder;
$('mode').ariaLabel=L('反推方式','Method');$('group').ariaLabel=L('参数分组','Parameter group');$('bulk').ariaLabel=captions.bulkHead;
const modes={any:L('自动 · 短公式优先','Auto · short first'),zero:L('仅直接切线','Direct only'),one:L('一次割线','One secant'),two:L('两次割线','Two secants'),locked:L('固定配对 · 一次割线','Fixed pairs · one secant'),long:L('自动后逐层枚举','Auto then exhaustive')};
for(let [v,t] of Object.entries(modes))$('mode').add(new Option(t,v));
let worker=null,last=null,current=null,base=null,undo=[],fields=[],dirty=false;
const say=(t,bad=false)=>{$('msg').textContent=t;$('msg').className=bad?'error':''};
const clean=s=>{if(!/^[+-]?\d+$/.test(s.trim()))throw Error();return String(BigInt(s))};
const integers=s=>s.trim().split(/[\s,，;；]+/).filter(Boolean).map(clean);
const raw=d=>d.u.map((x,i)=>String(BigInt(x)*BigInt(d.M)+BigInt(d.b[i])));
function hint(){
 $('hint').textContent=$('mode').value==='locked'?L('固定前四对，用中心 (−18, −36, 18, 36, 0, …) 与绝对值不超过 32 的权重，优先选择 |d| ≥ 3。','Keep four adjacent pairs and use (−18, −36, 18, 36, 0, …), weights up to 32, preferring |d| ≥ 3.'):$('mode').value==='long'?L('若快速反推未命中，会从小到大枚举中心和四个权重。可能长时间无法完成，可以停止。','Exhaustive search follows a quick miss. It may be impractical. Stop at any time.'):L('每项用空格或逗号隔开。只读取坐标。有限搜索未命中不会排除其他公式。','Use spaces or commas. Recovery reads only the coordinates. A quick miss does not exclude other formulas.');
}
$('mode').onchange=hint;hint();
function stop(){if(worker)worker.terminate();worker=null;document.body.classList.remove('working')}
function state(){
 const valid=last&&current&&!dirty;
 for(const id of ['save','raw','use','copy'])$(id).disabled=!valid;
 $('undo').disabled=!undo.length;
 if(!valid){$('status').textContent=L('待复算','Pending');$('status').className='tag bad';$('terms').replaceChildren();$('readout').textContent='';return}
 const input=(()=>{try{return integers($('target').value)}catch{return []}})();
 const match=input.length===last.vector.length&&input.every((v,i)=>v===last.vector[i]);
 $('status').className='tag';$('status').textContent=match?L('逐项相等 · 立方和 0','Exact match · cube sum 0'):L('立方和 0 · 与目标不同','Cube sum 0 · different target');
 $('terms').replaceChildren(...last.vector.map((x,i)=>{
  const e=document.createElement('div'),idx=document.createElement('span'),v=document.createElement('code');
  idx.textContent='x'+(i+1);v.textContent=x;v.title=x;e.append(idx,v);return e
 }));
 $('readout').textContent='n = '+last.n+'　 k = '+last.k+'　 '+L('自由整数 ','Inputs ')+(last.u.length+1)+'　 '+L('M 位数 ','Digits in M ')+last.M.length;
}
function makeFields(n,k){
 const out=[],add=(name,group)=>out.push({name,group,index:out.length});
 const shared=L('割线与倍数','Secants & scale');
 for(let j=0;j<k;j++)add('d'+(j+1),shared);
 for(let j=0;j<k;j++){
  const g=L('中心 ','Center ')+(j+1);
  const a=n=>add('t'+(j+1)+' · '+n,g);
  for(let i=1;i<=4;i++)a('w'+i);
  for(let i=1;i<=4;i++)for(let b=i+1;b<=4;b++)a('K'+i+b);
  for(let i=1;i<=4;i++)a('X'+(2*i-1));
  for(let i=9;i<=n;i++)a('X'+i);
  for(let i=0;i<j;i++)add('z'+(j+1)+','+(i+1),g);
 }
 for(let i=1;i<=4;i++)add('v⁰ · '+i,L('末端权重','Terminal weights'));
 for(let i=1;i<=n;i++)add('R⁰ · '+i,L('末端向量','Terminal vector'));
 for(let i=1;i<=n;i++)add('l · '+i,L('投影','Projection'));
 for(let j=1;j<=k;j++){add('ξ'+j,L('同余系数','Congruences'));add('η'+j,L('同余系数','Congruences'))}
 add('g',shared);return out
}
function values(v=current){return [...v.u,v.g]}
function remember(){undo.push(values());if(undo.length>20)undo.shift()}
function modify(){stop();dirty=true;state();$('label').textContent=L('计算后更新','Recalculate to refresh');say(L('参数已改变，点击“按参数计算”。','Inputs changed. Select Evaluate.'))}
function setValues(v){
 if(!current||v.length!==fields.length)throw Error();
 current.u=v.slice(0,-1);current.g=v.at(-1);modify();draw()
}
function draw(){
 if(!current)return;
 const f=$('filter').value.trim().toLowerCase(),g=$('group').value,a=values(),b=values(base),frag=document.createDocumentFragment();
 const rows=fields.filter(({name,group,index})=>(!g||group===g)&&(!f||name.toLowerCase().includes(f)||String(index+1)===f.replace('#','')));
 $('count').textContent=rows.length+' / '+fields.length;
 for(const {name,index:i} of rows){
  let label=document.createElement('label'),v=document.createElement('input');label.textContent='#'+(i+1)+'　'+name;v.value=a[i];v.id='p'+i;v.spellcheck=false;v.autocomplete='off';v.classList.toggle('changed',a[i]!==b[i]);
  let tracked=false;v.onfocus=()=>tracked=false;
  v.oninput=()=>{if(!tracked){remember();tracked=true}if(i===current.u.length)current.g=v.value;else current.u[i]=v.value;v.classList.toggle('changed',v.value!==b[i]);modify()};
  v.onkeydown=e=>{if(e.key==='Enter')$('run').click()};
  label.append(v);frag.append(label)
 }
 $('params').replaceChildren(frag);$('undo').disabled=!undo.length
}
function render(d,fresh){
 if(fresh){
  base=structuredClone(d);undo=[];fields=makeFields(d.n,d.k);
  $('group').replaceChildren(new Option(L('全部分组','All groups'),''));
  for(let g of new Set(fields.map(f=>f.group)))$('group').add(new Option(g,g));
  $('filter').value='';$('n').value=d.n;$('k').value=d.k;
 }
 current=structuredClone(d);last=d;dirty=false;state();draw();
 const a=raw(d);
 $('meta').textContent=(d.M==='1'?L('原始多项式 · M = 1','Raw polynomial · M = 1'):L('固定编号 · 编辑 u 和 g','Fixed index · edit u and g'))+(d.k?'　d = '+a.slice(0,d.k).join(', '):'');
 $('label').textContent=JSON.stringify({n:d.n,k:d.k,order:d.order,M:d.M,b:d.b,raw:a},null,2);
}
function launch(data){
 stop();const op=data.op;
 if(op==='recover'||op==='load'){last=null;current=null;base=null;undo=[];fields=[];$('params').replaceChildren();$('label').textContent='';$('meta').textContent='';$('count').textContent='';dirty=true;state()}
 const light=op==='recover' ? data.mode!=='long'&&data.vector.length<=120&&data.vector.every(x=>x.length<=24) :
    data.d && data.d.k<=1 && Array.isArray(data.d.b) && Array.isArray(data.d.u) && data.d.u.length<640 && data.d.b.length<640 && [...data.d.u,...data.d.b,data.d.M,data.d.g].every(x=>typeof x==='string'&&x.length<=80);
 const w=worker=light?{terminate(){}}:new Worker(workerSrc);document.body.classList.add('working');
 say(light?L('正在本机复算。','Evaluating locally.'):L('本机正在计算，可以随时停止。','Computing locally. You can stop at any time.'));
 w.onerror=()=>{stop();say(L('计算线程无法运行或设备资源不足。','Worker unavailable or resources exhausted.'),true)};
 w.onmessage=e=>{
  if(w!==worker)return;
  const {error,progress,item}=e.data;
  if(progress){say(L('逐层枚举中','Enumerating')+'　H = '+progress.height+'　k = '+progress.step+'　'+progress.tried);return}
  stop();
  if(error){say(error==='cube'?L('输入的立方和不为零。','Input cube sum is nonzero.'):L('数据、编号或逐项复核不通过。','Invalid data, index or replay.'),true);return}
  if(!item){say(L('当前搜索没有命中。可更换次数或选择逐层枚举。','No hit in this search. Try a different length or exhaustive recovery.'),true);return}
  if(op==='load')$('target').value=item.vector.join(' ');
  render(item,op!=='edit'||data.fresh);
  if(op==='recover'&&data.mode==='locked'&&test8($('target').value))return say(L('原顺序的四对和去除 4 的幂后，模 8 不存在含奇权重的零点。这一固定配对的直接切线失败。一次割线已按原顺序精确还原。','After removing powers of four, the original form has no zero with an odd weight modulo 8. This fixed direct pairing fails. One secant recovers every coordinate.'));
  say(op==='recover'?L('仅用输入坐标恢复了参数，已验证整式并逐项比对。','Recovered from coordinates only. Verified the polynomial and every coordinate.'):op==='load'?L('已重新计算导入证书并逐项比对。','Recomputed the imported certificate and verified all terms.'):L('已按当前参数复算。','Evaluated the current inputs.'))
 }
 if(!light){w.postMessage(data);return}
 setTimeout(()=>{
   if(worker!==w)return;
   try{
    let item;
    if(op==='recover')item=Secants.quick(data.vector.map(Secants.read),data.mode);
    else item={...data.d,vector:Secants.evaluate(data.d,op==='load')};
    w.onmessage({data:{done:true,item}});
   }catch(ex){if(worker===w)w.onmessage({data:{error:ex.message}});else throw ex}
 },8);
}
const safe=f=>()=>{try{f()}catch{say(L('请检查整数格式、数量和项数。','Check the integer format and counts.'),true)}};
$('go').onclick=safe(()=>{const vector=integers($('target').value);if(vector.length<8||vector.length>120)throw Error();launch({op:'recover',vector,mode:$('mode').value})});
$('busy').onclick=()=>{stop();say(L('已停止，未作排除。','Stopped. No exclusion inferred.'))};
$('run').onclick=safe(()=>launch({op:'edit',d:{...current,u:current.u.map(clean),g:clean(current.g)}}));
$('reset').onclick=safe(()=>{remember();setValues(values(base));$('run').click()});
$('undo').onclick=safe(()=>{if(undo.length)setValues(undo.pop())});
$('group').onchange=draw;$('filter').oninput=draw;
$('fill').onclick=safe(()=>$('bulk').value=values().join(' '));
$('paste').onclick=safe(()=>{const v=integers($('bulk').value);if(v.length!==fields.length)throw Error();remember();setValues(v);$('run').click()});
$('file').onchange=async()=>{try{const file=$('file').files[0];if(!file)return;const d=JSON.parse(await file.text());$('file').value='';launch({op:'load',d})}catch{say(L('无法读取证书。','Cannot read certificate.'),true)}};
$('use').onclick=()=>{$('target').value=last.vector.join(' ');state();say(L('已填入坐标。反推只读取目标框。','Coordinates copied. Recovery uses the target box alone.'))};
$('target').oninput=()=>{stop();state();say(L('目标已改变，重新反推后可核对。','Target changed. Select Recover to recalculate.'))};
$('raw').onclick=()=>launch({op:'edit',fresh:true,d:{...last,M:'1',u:raw(last),b:last.b.map(()=>'0')}});
$('save').onclick=()=>{const x=document.createElement('a');x.href=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'}));x.download='Secants-n'+last.n+'-k'+last.k+'.json';x.click();setTimeout(()=>URL.revokeObjectURL(x.href),2000)};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(last.vector.join(' '));say(L('已复制全部坐标。','Copied all terms.'))}catch{$('target').value=last.vector.join(' ');$('target').select();state();say(L('已选中结果，可手动复制。','Output selected. Copy it now.'))}};
$('blank').onclick=safe(()=>{
 const n=Number($('n').value),k=Number($('k').value);
 if(!Number.isInteger(n)||n<8||n>120||!Number.isInteger(k)||k<0||k>5*Math.floor(n/2)+19)throw Error();
 const size=k*(n+9)+k*(k-1)/2+2*n+4;
 const d={format:'multicubes-1.5',n,k,order:list(n),b:Array(size).fill('0'),u:Array(size).fill('0'),g:'1',M:'1',vector:Array(n).fill('0')};
 stop();render(d,true);say(L('已打开全零原始输入。','All raw inputs set to zero.'))
});
function test8(s){
 const v=integers(s).map(BigInt);if(v.length<8)return false;
 const t=[0,2,4,6].map(j=>v[j]+v[j+1]);if(t.some(x=>!x))return false;
 for(let i=0;i<t.length;i++)while(t[i]%4n===0n)t[i]/=4n;
 for(let i=0;i<81;i++){
  let a=i,b=0n,odd=false;
  for(const h of t){const w=a%3;odd=odd||w===1;b+=h*[0n,1n,4n][w];a=Math.floor(a/3)}
  if(odd&&b%8n===0n)return false
 }
 return true
}
function hard(n){$('target').value=n===8?'-8 -3 5 -12 7 -6 -9 14':'14 -1 -5 -10 -3 4 12 -15 -2';$('mode').value='locked';hint();$('go').click()}
$('a8').onclick=()=>hard(8);$('a9').onclick=()=>hard(9);
function sample(n,mode='one'){$('target').value=samples[n];$('mode').value=mode;hint();$('go').click()}
$('s8').onclick=()=>sample(8);$('s9').onclick=()=>sample(9);
if(url.searchParams.get('demo')==='local')hard(url.searchParams.get('n')==='9'?9:8);else sample(url.searchParams.get('n')==='9'?9:8,url.searchParams.get('k')==='2'?'two':'one')
})();
