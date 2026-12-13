// ===== UI =====
const $=id=>document.getElementById(id);
const env={angle:'Deg',mode:'COMP',ans:0,vars:{A:0,B:0,C:0,D:0,E:0,F:0,X:0,Y:0,M:0},mat:{},vct:{},matAns:null,vctAns:null,stat:null,disp:{mode:'Norm',n:1},form:'rect'};
const S={tree:[],path:[],pos:0,done:false,res:null,err:'',shift:false,alpha:false,hyp:false,pending:null,off:false,ins:true,math:true,frac:'d/c',comma:false,statType:'1-VAR',rows:[],freq:false,base:'DEC',hist:[],hi:-1,msg:'',contrast:100};
const clone=x=>JSON.parse(JSON.stringify(x));
const seq=()=>S.path.reduce((s,[i,k])=>s[i].s[k],S.tree);
const parent=()=>{if(!S.path.length)return null;const p=S.path.slice(0,-1).reduce((s,[i,k])=>s[i].s[k],S.tree),[i,k]=S.path[S.path.length-1];return {list:p,i,k,node:p[i]}};
const resetInput=()=>{S.tree=[];S.path=[];S.pos=0;S.done=false;S.res=null;S.err='';S.hi=-1;S.msg=''};

// ----- editing -----
const CONTINUE=['+','−','×','÷','²','³','⁻¹','!','%','nCr','nPr','∠','•','°','ʳ','ᵍ','x̂','x̂1','x̂2','ŷ','▶t','▶r∠θ','▶a+bi','and','or','xor','xnor'];
function startFresh(t){
  if(S.done||S.err){const cont=S.done&&!S.err&&(CONTINUE.includes(t)||t==='pow'||(typeof t==='string'&&t.startsWith('v:')));
    if(S.err&&CONTINUE.includes(t)){S.err='';return}
    resetInput();if(cont){S.tree=['Ans'];S.pos=1}}
  S.msg=''}
function ins(...toks){startFresh(toks[0]);for(const t of toks){const s=seq();if(!S.ins&&typeof s[S.pos]==='string')s.splice(S.pos,1,t);else s.splice(S.pos,0,t);S.pos++}}
function tpl(t,n,preset){
  startFresh(t);const s=seq(),node={t,s:Array.from({length:n},()=>[])};let slot=0;
  if(t==='frac'){let a=S.pos;while(a>0&&(isDig(s[a-1])||['π','e','X','Ans'].includes(s[a-1])))a--;if(a<S.pos){node.s[0]=s.splice(a,S.pos-a);S.pos=a;slot=1}}
  if(preset)preset.forEach((v,k)=>{if(v)node.s[k]=v.slice()});
  s.splice(S.pos,0,node);S.path.push([S.pos,slot]);S.pos=0}
function left(){const s=seq();if(S.pos>0){const t=s[S.pos-1];if(typeof t==='object'){const k=t.s.length-1;S.path.push([S.pos-1,k]);S.pos=t.s[k].length}else S.pos--}
  else if(S.path.length){const p=parent();S.path.pop();if(p.k>0){S.path.push([p.i,p.k-1]);S.pos=p.node.s[p.k-1].length}else S.pos=p.i}
  else S.pos=s.length}
function right(){const s=seq();if(S.pos<s.length){const t=s[S.pos];if(typeof t==='object'){S.path.push([S.pos,0]);S.pos=0}else S.pos++}
  else if(S.path.length){const p=parent();S.path.pop();if(p.k<p.node.s.length-1){S.path.push([p.i,p.k+1]);S.pos=0}else S.pos=p.i+1}
  else S.pos=0}
function vertical(d){const p=parent();if(!p)return;const t=p.node.t,map={frac:{up:0,down:1},mixed:{up:1,down:2},logb:{up:1,down:0},root:{up:0,down:1},int:{up:2,down:1},sum:{up:2,down:1}}[t];
  if(!map)return;const k=map[d];S.path[S.path.length-1][1]=k;S.pos=p.node.s[k].length}
function del(){
  if(S.done||S.err){S.done=false;S.err='';S.res=null;S.pos=seq().length;return}
  const s=seq();
  if(S.pos>0){const t=s[S.pos-1];if(typeof t==='object'){if(t.s.every(a=>!a.length)){s.splice(S.pos-1,1);S.pos--}else left()}else{s.splice(S.pos-1,1);S.pos--}return}
  const p=parent();if(!p)return;
  if(p.node.s.every(a=>!a.length)){p.list.splice(p.i,1);S.path.pop();S.pos=p.i}
  else if(p.k>0)left();
  else{const flat=p.node.s.flat();p.list.splice(p.i,1,...flat);S.path.pop();S.pos=p.i}}

// ----- rendering -----
const LABEL={'(−)':'<sup>−</sup>','dms':'°','×10^':'<small>×10</small>ᴇ','nCr':'<b>C</b>','nPr':'<b>P</b>','²':'<sup>2</sup>','³':'<sup>3</sup>','⁻¹':'<sup>−1</sup>','Pol(':'Pol(','d#':'d','h#':'h','b#':'b','o#':'o','and':' and ','or':' or ','xor':' xor ','xnor':' xnor '};
const label=t=>{if(LABEL[t])return LABEL[t];if(t.startsWith('c:'))return `<i>${CONSTS[+t.slice(2)][0]}</i>`;if(t.startsWith('v:'))return CONV[+t.slice(2)][0];if(t.startsWith('s:'))return t.slice(2);return t};
function rseq(list,path,cur){
  let h='';const here=cur&&!path.length;
  for(let i=0;i<=list.length;i++){
    if(here&&S.pos===i)h+=`<span class="cur${S.ins?'':' ov'}"></span>`;
    if(i===list.length)break;
    const t=list[i];
    if(typeof t==='string'){h+=`<span>${label(t)}</span>`;continue}
    const a=t.s.map((x,k)=>{const inside=cur&&path.length&&path[0][0]===i&&path[0][1]===k;const r=rseq(x,inside?path.slice(1):[],inside);return x.length||inside?r:'<span class="box"></span>'});
    h+=S.math?mathNode(t.t,a):lineNode(t.t,a)}
  if(cur===null)return h;return h}
const fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
function mathNode(t,a){switch(t){
  case 'frac':return fr(a[0],a[1]);
  case 'mixed':return `<span class="row">${a[0]}${fr(a[1],a[2])}</span>`;
  case 'sqrt':return `<span class="rad">√<span>${a[0]}</span></span>`;
  case 'cbrt':return `<span class="rad"><sup>3</sup>√<span>${a[0]}</span></span>`;
  case 'root':return `<span class="rad"><sup>${a[0]}</sup>√<span>${a[1]}</span></span>`;
  case 'pow':return `<span class="pw">${a[0]}</span>`;
  case 'logb':return `<span class="row">log<sub>${a[0]}</sub>(${a[1]})</span>`;
  case 'abs':return `<span class="abs">${a[0]}</span>`;
  case 'int':return `<span class="row"><span class="big">∫</span><span class="lim"><span>${a[2]}</span><span>${a[1]}</span></span>${a[0]}<span>dX</span></span>`;
  case 'sum':return `<span class="row"><span class="sg"><small>${a[2]}</small><span class="big">Σ</span><small>X=${a[1]}</small></span>(${a[0]})</span>`;
  case 'diff':return `<span class="row">${fr('d','dX')}(${a[0]})<sub>x=${a[1]}</sub></span>`}}
function lineNode(t,a){const n={sqrt:'√',cbrt:'∛',abs:'Abs',int:'∫',sum:'Σ',diff:'d/dx',logb:'log',root:'ˣ√'};
  if(t==='frac')return `${a[0]}⌟${a[1]}`;if(t==='mixed')return `${a[0]}⌟${a[1]}⌟${a[2]}`;if(t==='pow')return `^(${a[0]})`;return `${n[t]}(${a.join(',')})`}

const neg$=s=>s.replace(/-/g,'−');
function exactHTML(e){
  if(e.k==='surd'){const top=(Math.abs(e.a)===1?'':Math.abs(e.a))+`<span class="rad">√<span>${e.b}</span></span>`;return (e.a<0?'−':'')+(e.c===1?top:fr(top,e.c))}
  const sign=e.p<0?'−':'',p=Math.abs(e.p);
  if(e.k==='pi'){const top=(p===1?'':p)+'π';return sign+(e.q===1?top:fr(top,e.q))}
  if(S.frac==='ab/c'&&p>e.q)return sign+Math.floor(p/e.q)+fr(p%e.q,e.q);
  return sign+fr(p,e.q)}
function numHTML(x,r){
  let out;
  if(r.dms)out=dmsFmt(x);
  else if(r.eng!==null&&r.eng!==undefined)out=engFmt(x,r.eng);
  else{const e=!r.dec&&S.math&&env.disp.mode==='Norm'?exactForm(x):null;out=e?exactHTML(e):(r.dec===false&&!S.math&&toRat(x)&&!Number.isInteger(x)?toRat(x).join('⌟'):fmtNum(x,env.disp))}
  return S.comma&&!out.includes('<')?out.replace('.',','):out}
function valHTML(v,r){
  if(env.mode==='BASE')return baseFormat(v,S.base);
  if(isM(v))return `<span class="mx" style="grid-template-columns:repeat(${v.m[0].length},auto)">${v.m.flat().map(x=>`<span>${fmtNum(x,env.disp)}</span>`).join('')}</span>`;
  if(isC(v)){if(r.form==='polar')return numHTML(Math.hypot(v.re,v.im),r)+'∠'+numHTML(fromRad(Math.atan2(v.im,v.re),env),r);
    const i=Math.abs(v.im)===1?'':numHTML(Math.abs(v.im),r);return (v.re?numHTML(v.re,r)+(v.im<0?'−':'+'):(v.im<0?'−':''))+i+'<i>i</i>'}
  return numHTML(v,r)}
function draw(){
  $('calc').classList.toggle('off',S.off);$('calc').classList.toggle('s',S.shift);$('calc').classList.toggle('a',S.alpha);
  $('bshift').setAttribute('aria-pressed',S.shift);$('balpha').setAttribute('aria-pressed',S.alpha);
  const fl=[S.shift&&'SHIFT',S.alpha&&'ALPHA',S.hyp&&'hyp',S.pending&&S.pending.toUpperCase(),env.vars.M!==0&&'M',env.mode==='BASE'?S.base:env.mode!=='COMP'&&env.mode,env.angle,env.disp.mode!=='Norm'&&env.disp.mode+env.disp.n,S.math&&'Math',!S.ins&&'OVR',S.hist.length&&'▲▼'];
  $('flags').textContent=fl.filter(Boolean).join('  ');
  const ex=$('expr');ex.innerHTML=rseq(S.tree,S.path,!S.done&&!S.err);
  const c=ex.querySelector('.cur');if(c)ex.scrollLeft=Math.max(0,c.offsetLeft-ex.clientWidth+30);else ex.scrollLeft=0;
  const o=$('res');o.classList.toggle('err',!!S.err);
  if(S.err)o.innerHTML=S.err+'<small>◀ ▶ edit · AC clear</small>';
  else if(S.msg)o.innerHTML=S.msg;
  else if(S.done&&S.res){const r=S.res;o.innerHTML=r.pair?r.pair.map(([n,v])=>n+'='+numHTML(v,{dec:true})).join('<br>'):valHTML(r.v,r)}
  else o.innerHTML=S.tree.length?'':'0';
  $('lcd').style.filter=`contrast(${S.contrast}%)`}

// ----- running -----
function show(v,extra={}){
  S.done=true;S.err='';S.msg='';
  S.res={v,dec:!S.math,eng:null,dms:false,form:env.form,...extra}}
function compute(){
  env.pair=null;env.dms=false;const f=env.form;
  if(env.mode==='BASE')return evalBase(S.tree,S.base,env.ans||0,env.vars);
  // multi-statement: a:b evaluates each part
  let part=[],v=0;for(const t of [...S.tree,':']){if(t===':'){if(part.length){v=evaluate(part,env);if(!isM(v))env.ans=v}part=[]}else part.push(t)}
  return v}
function run(store=true){
  try{env.form='rect';const v=compute();
    if(isM(v)){if(v.vec)env.vctAns=v;else env.matAns=v}else env.ans=v;
    show(v,{pair:env.pair,dms:env.dms,dec:!S.math||hasDecimal(S.tree)&&false});
    if(store&&S.tree.length){S.hist.push({tree:clone(S.tree),res:S.res});if(S.hist.length>30)S.hist.shift()}S.hi=-1;return true}
  catch(e){S.err=e instanceof CalcError?e.message:e instanceof RangeError?'Stack ERROR':'Syntax ERROR';S.done=false;S.res=null;return false}}
const hasDecimal=t=>t.includes('.');
const current=()=>{if(!S.done&&!run(false))return null;const v=S.res.v;return v};
const guard=f=>{try{f()}catch(e){S.err=e instanceof CalcError?e.message:'Math ERROR';S.done=false}};

// ----- menus and panels -----
function closePanel(){$('panel').hidden=true;$('panel').innerHTML='';S.menu=null}
function openPanel(title){const p=$('panel');p.hidden=false;p.innerHTML=`<div class="ph"><b>${title}</b><button type="button" class="x">Close</button></div>`;p.querySelector('.x').onclick=()=>{closePanel();draw()};S.menu=null;return p}
function menu(title,items){const p=openPanel(title),g=document.createElement('div');g.className='menu';
  items.forEach(([name,fn],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<em>${i+1}</em> ${name}`;b.onclick=()=>{closePanel();fn();draw()};g.appendChild(b)});p.appendChild(g);S.menu=g}
const pick=(title,list,fn)=>menu(title,list.map(x=>[x,()=>fn(x)]));
// text typed into panel fields -> calculator tokens
function fromText(str){
  const m=str.replace(/\s/g,'').replace(/,/g,'.').match(/sqrt\(|a?sin\(|a?cos\(|a?tan\(|log\(|ln\(|pi|\d*\.?\d+[eE][-+]?\d+|./g)||[];let i=0;
  const map={'-':'−','*':'×','/':'÷',pi:'π','asin(':'sin⁻¹(','acos(':'cos⁻¹(','atan(':'tan⁻¹('};
  const group=()=>{const out=[];while(i<m.length){const t=m[i++];if(t===')')return out;one(t,out)}return out};
  const one=(t,out)=>{if(t==='sqrt(')out.push({t:'sqrt',s:[group()]});
    else if(t==='^'){const n=[];if(m[i]==='('){i++;n.push(...group())}else{if(m[i]==='-'){i++;n.push('−')}while(/^[\d.]+$|^pi$/.test(m[i]||''))n.push(...(m[i]==='pi'?['π']:[...m[i]])),i++}out.push({t:'pow',s:[n]})}
    else if(t.endsWith('(')&&t.length>1)out.push(map[t]||t,...group(),')');
    else if(t==='(')out.push('(',...group(),')');
    else if(/[eE]/.test(t)&&t.length>1){const [a,b]=t.split(/[eE]/);out.push(...a,'×10^',...b.replace('+','').replace('-','−'))}
    else if(/^[\d.]+$/.test(t))out.push(...t);else out.push(map[t]||t)};
  const out=[];while(i<m.length)one(m[i++],out);return out}
const val=s=>{if(!s.trim())return 0;return R(evaluate(fromText(s),env))};
function form(title,groups,onOk,okText='Calculate'){
  const p=openPanel(title),f=document.createElement('form');f.autocomplete='off';
  groups.forEach(g=>{const row=document.createElement('div');row.className='fg';if(g.title)row.innerHTML=`<span>${g.title}</span>`;
    g.fields.forEach(([name,value])=>{const l=document.createElement('label');l.innerHTML=`<small>${name}</small><input id="f_${(g.title||'')+name}" inputmode="text">`;l.querySelector('input').value=value;row.appendChild(l)});f.appendChild(row)});
  const out=document.createElement('div');out.className='out';
  const ok=document.createElement('button');ok.className='ok';ok.textContent=okText;f.append(ok,out);
  f.onsubmit=e=>{e.preventDefault();try{out.innerHTML='';onOk([...f.querySelectorAll('input')].map(x=>x.value),out,f)}catch(err){out.textContent=err instanceof CalcError?err.message:'Syntax ERROR'}draw()};
  p.appendChild(f);f.querySelector('input').focus({preventScroll:true});return f}

// ----- modes -----
function setMode(m){env.mode=m;env.matAns=env.vctAns=null;env.ans=0;S.hist=[];resetInput();if(m!=='STAT'){env.stat=null}}
const STAT_TYPES=['1-VAR','A+BX','_+CX²','ln X','e^X','A·B^X','A·X^B','1/X'];
function statData(){
  const two=S.statType!=='1-VAR',names=['x',...(two?['y']:[]),...(S.freq?['freq']:[])];
  const p=openPanel('STAT data · '+S.statType),f=document.createElement('form');f.autocomplete='off';
  const body=document.createElement('div');body.className='data';body.style.setProperty('--c',names.length);
  let n=0;const addRow=(v=[])=>{n++;names.forEach((c,k)=>{const i=document.createElement('input');i.id=`d${n}_${k}`;i.placeholder=c;i.setAttribute('aria-label',c+' row '+n);i.value=v[k]??'';body.appendChild(i)})};
  S.rows.forEach(r=>addRow(names.map(c=>c==='x'?r[0]:c==='y'?r[1]:r[2])));for(let k=S.rows.length;k<4;k++)addRow();
  const more=document.createElement('button');more.type='button';more.textContent='Add row';more.onclick=()=>addRow();
  const ok=document.createElement('button');ok.className='ok';ok.textContent='Save data';
  const out=document.createElement('div');out.className='out';f.append(body,more,ok,out);
  f.onsubmit=e=>{e.preventDefault();try{const all=[...body.querySelectorAll('input')].map(x=>x.value.trim()),rows=[];
      for(let k=0;k<all.length;k+=names.length){const c=all.slice(k,k+names.length);if(!c[0])continue;rows.push([val(c[0]),two?val(c[1]):0,S.freq&&c[names.length-1]?val(c[names.length-1]):1])}
      env.stat=statModel(S.statType,rows);S.rows=rows;closePanel()}catch(err){out.textContent=err.message}draw()};
  p.appendChild(f)}
function statMenu(){
  const insv=k=>ins('s:'+k),vars=(t,l)=>[t,()=>pick(t,l,insv)];const two=S.statType!=='1-VAR',quad=S.statType==='_+CX²';
  menu('STAT · '+S.statType,[['Type',()=>pick('Type',STAT_TYPES,t=>{S.statType=t;S.rows=[];env.stat=null;statData()})],['Data',statData],
    vars('Sum',two?['Σx²','Σx','Σy²','Σy','Σxy','Σx³','Σx²y','Σx⁴']:['Σx²','Σx']),vars('Var',two?['n','x̄','σx','sx','ȳ','σy','sy']:['n','x̄','σx','sx']),vars('MinMax',two?['minX','maxX','minY','maxY']:['minX','maxX']),
    two?['Reg',()=>menu('Reg',[...(quad?['A','B','C']:['A','B','r']).map(k=>[k,()=>insv(k)]),...(quad?['x̂1','x̂2','ŷ']:['x̂','ŷ']).map(k=>[k,()=>ins(k)])])]:['Distr',()=>pick('Distr',['P(','Q(','R(','▶t'],k=>ins(k))]])}
function arrayData(kind,name){
  const isMat=kind==='mat',cur=env[kind][name];
  menu(`${isMat?'Mat':'Vct'}${name} size`,(isMat?[[3,3],[3,2],[3,1],[2,3],[2,2],[2,1],[1,3],[1,2],[1,1]]:[[1,3],[1,2]]).map(([r,c])=>[isMat?`${r} × ${c}`:`${c} values`,()=>{
    form(`${isMat?'Mat':'Vct'}${name}`,Array.from({length:r},(_,i)=>({fields:Array.from({length:c},(_,j)=>[isMat?`${i+1},${j+1}`:['x','y','z'][j],(isMat?cur?.[i]?.[j]:cur?.[j])??''])})),v=>{
      const nums=v.map(val);env[kind][name]=isMat?Array.from({length:r},(_,i)=>nums.slice(i*c,(i+1)*c)):nums;closePanel()},'Save')}]))}
const arrayMenu=kind=>{const P=kind==='mat'?'Mat':'Vct',want=kind==='mat'?'MATRIX':'VECTOR';if(env.mode!==want)setMode(want);
  menu(want,[['Dim / Data',()=>pick('Which one',['A','B','C'],n=>arrayData(kind,n))],...['A','B','C','Ans'].map(n=>[P+n,()=>ins(P+n)]),...(kind==='mat'?[['det(',()=>ins('det(')],['Trn(',()=>ins('Trn(')]]:[['Dot •',()=>ins('•')]])])};
function solutions(names,vals){return vals.map((v,i)=>`<div>${names[i]} = ${valHTML(v,{dec:false,form:'rect'})} <small>${isC(v)?'':fmtNum(v)}</small></div>`).join('')}
function eqn(type){
  setMode('EQN');const spec={'aX+bY=c':[2,'abc'],'aX+bY+cZ=d':[3,'abcd'],'aX²+bX+c=0':[0,'abc'],'aX³+bX²+cX+d=0':[0,'abcd']}[type];
  const rows=spec[0]||1;
  form(type,Array.from({length:rows},(_,i)=>({title:spec[0]?'Eq '+(i+1):'',fields:[...spec[1]].map(n=>[n,''])})),(v,out)=>{
    const n=v.map(val),w=spec[1].length;
    if(spec[0]){const a=Array.from({length:rows},(_,i)=>n.slice(i*w,(i+1)*w));out.innerHTML=solutions(['X','Y','Z'],linsolve(a))}
    else out.innerHTML=solutions(['X₁','X₂','X₃'],polyroots(n))})}
function table(){
  const f=clone(S.tree);if(!f.length)return;
  form('TABLE  f(X)',[{fields:[['Start','1'],['End','5'],['Step','1']]}],(v,out)=>{
    const [a,b,s]=v.map(val);if(!s||(b-a)/s<0)fail('Math ERROR');const n=Math.floor((b-a)/s+1e-9)+1;if(n>100)fail('Too many rows (max 100)');
    let h='<table><tr><th>X</th><th>f(X)</th></tr>';for(let k=0;k<n;k++){const x=Number((a+k*s).toPrecision(12));let y;try{y=fmtNum(withX(f,env,x),env.disp)}catch(e){y='ERROR'}h+=`<tr><td>${fmtNum(x)}</td><td>${y}</td></tr>`}out.innerHTML=h+'</table>'},'Make table')}
function modeMenu(){menu('MODE',[['COMP',()=>setMode('COMP')],['CMPLX',()=>setMode('CMPLX')],
  ['STAT',()=>pick('STAT type',STAT_TYPES,t=>{setMode('STAT');S.statType=t;S.rows=[];env.stat=null;statData()})],
  ['BASE-N',()=>{setMode('BASE');S.base='DEC'}],['EQN',()=>pick('Equation',['aX+bY=c','aX+bY+cZ=d','aX²+bX+c=0','aX³+bX²+cX+d=0'],eqn)],
  ['MATRIX',()=>{setMode('MATRIX');pick('Matrix',['A','B','C'],n=>arrayData('mat',n))}],['TABLE',()=>setMode('TABLE')],
  ['VECTOR',()=>{setMode('VECTOR');pick('Vector',['A','B','C'],n=>arrayData('vct',n))}]])}
function setupMenu(){const io=m=>{S.math=m;resetInput()},ang=a=>env.angle=a,digits=(mode,list)=>pick(mode,list,n=>env.disp={mode,n});
  menu('SETUP',[['MthIO',()=>io(true)],['LineIO',()=>io(false)],['Deg',()=>ang('Deg')],['Rad',()=>ang('Rad')],['Gra',()=>ang('Gra')],
  ['Fix',()=>digits('Fix',[0,1,2,3,4,5,6,7,8,9])],['Sci',()=>digits('Sci',[1,2,3,4,5,6,7,8,9,10])],['Norm',()=>digits('Norm',[1,2])],
  ['ab/c',()=>S.frac='ab/c'],['d/c',()=>S.frac='d/c'],['STAT frequency',()=>pick('Frequency',['ON','OFF'],x=>{S.freq=x==='ON';S.rows=[];env.stat=null})],
  ['Decimal mark',()=>pick('Decimal mark',['Dot','Comma'],x=>S.comma=x==='Comma')],['Contrast',()=>pick('Contrast',['Low','Normal','High'],x=>S.contrast={Low:70,Normal:100,High:140}[x])]])}
function clearMenu(){menu('Clear?',[['Setup',()=>{env.angle='Deg';env.disp={mode:'Norm',n:1};S.math=true;S.frac='d/c';S.comma=false;setMode('COMP')}],
  ['Memory',()=>{for(const k in env.vars)env.vars[k]=0;env.ans=0;env.mat={};env.vct={};S.hist=[];resetInput()}],
  ['All',()=>{for(const k in env.vars)env.vars[k]=0;env.mat={};env.vct={};env.angle='Deg';env.disp={mode:'Norm',n:1};S.math=true;S.frac='d/c';S.comma=false;setMode('COMP')}]])}
function usedVars(list,set=new Set()){for(const t of list){if(typeof t==='object')t.s.forEach(x=>usedVars(x,set));else if(t in env.vars)set.add(t)}return set}
function calcKey(){
  const names=[...usedVars(S.tree)];if(!names.length){run();return}
  form('CALC',[{fields:names.map(n=>[n,fmtNum(env.vars[n]).replace(/−/g,'-').replace('×10^','e')])}],v=>{names.forEach((n,i)=>env.vars[n]=val(v[i]));closePanel();run()})}
function solveKey(){
  const names=[...usedVars(S.tree)];if(!names.includes('X')){S.err='Variable ERROR';return}
  form('SOLVE for X',[{fields:names.map(n=>[n==='X'?'X':n,String(env.vars[n])])}],v=>{names.forEach((n,i)=>env.vars[n]=val(v[i]));closePanel();
    guard(()=>{const r=solve(S.tree,env);env.vars.X=r.x;env.ans=r.x;show(r.x,{dec:true});S.done=false;S.msg=`X= ${fmtNum(r.x)}<small>L−R= ${fmtNum(r.lr)}</small>`})},'Solve')}

// ----- keys -----
const VARKEY={neg:'A',dms:'B',hyp:'C',sin:'D',cos:'E',tan:'F',rp:'X',sd:'Y',mplus:'M'};
const DIGITS='0123456789';
function press(id){
  if(S.off){if(id==='on'){S.off=false;resetInput();draw()}return}
  if(id==='shift'){S.shift=!S.shift;S.alpha=false;draw();return}
  if(id==='alpha'){S.alpha=!S.alpha;S.shift=false;draw();return}
  const sh=S.shift,al=S.alpha;S.shift=S.alpha=false;
  if(!$('panel').hidden){
    if(S.menu&&DIGITS.includes(id)){S.menu.children[(+id||10)-1]?.click();return}
    closePanel();if(id==='ac'){draw();return}}
  if(S.pending){const v=VARKEY[id],p=S.pending;S.pending=null;
    if(v){if(p==='sto'){const x=current();if(x!==null&&typeof x==='number'){env.vars[v]=x;S.msg=fmtNum(x)+' → '+v}}
          else{resetInput();S.tree=[v];S.pos=1;run()}}
    draw();return}
  guard(()=>handle(id,sh,al));draw()}
function handle(id,sh,al){
  const base=env.mode==='BASE',v=VARKEY[id];
  if(base){ if(v&&'ABCDEF'.includes(v)&&!sh)return ins(v);
    const b={sq:'DEC',pow:'HEX',log:'BIN',ln:'OCT'}[id];if(b){const x=S.done?S.res.v:null;S.base=b;if(x!==null)show(x);return}
    const ok=[...DIGITS,'add','sub','mul','div','neg','lp','rp','ans','eq','ac','del','left','right','up','down','mode','on','3','9','rcl'];
    if(!ok.includes(id))return}
  if(al&&v&&id!=='hyp'||al&&id==='hyp')return ins(v);
  if(al){const a={calc:'=',int:':',exp:'e',dot:'ran'}[id];
    if(a==='ran')return ins('RanInt#(');if(a)return ins(a);if(id==='eng'){if(env.mode!=='CMPLX')fail();return ins('i')}}
  if(S.hyp&&['sin','cos','tan'].includes(id)){S.hyp=false;return ins(id+'h'+(sh?'⁻¹':'')+'(')}
  S.hyp=false;
  if(DIGITS.includes(id)){
    if(!sh)return ins(id);
    switch(id){
      case '7':return menu('CONST',CONSTS.map((c,i)=>[`<i>${c[0]}</i> ${c[1]}`,()=>ins('c:'+i)]));
      case '8':return menu('CONV',CONV.map((c,i)=>[c[0],()=>ins('v:'+i)]));
      case '9':return clearMenu();
      case '4':return arrayMenu('mat');
      case '5':return arrayMenu('vct');
      case '1':if(env.mode!=='STAT'){setMode('STAT');return statData()}return statMenu();
      case '2':if(env.mode!=='CMPLX')setMode('CMPLX');return menu('CMPLX',['arg(','Conjg(','▶r∠θ','▶a+bi','∠'].map(k=>[k,()=>ins(k)]));
      case '3':if(env.mode!=='BASE'){setMode('BASE');S.base='DEC';return}return menu('BASE',['and','or','xor','xnor','Not(','Neg(','d#','h#','b#','o#'].map(k=>[label(k),()=>ins(k)]));
      case '0':return ins('Rnd(');
      default:return}}
  switch(id){
    case 'on':resetInput();break;
    case 'mode':sh?setupMenu():modeMenu();break;
    case 'ac':if(sh)S.off=true;else{resetInput();S.ins=true}break;
    case 'del':if(sh)S.ins=!S.ins;else del();break;
    case 'left':case 'right':if(S.done||S.err){const wasErr=S.err;S.done=false;S.err='';S.res=null;S.msg='';S.path=[];S.pos=id==='left'||wasErr?S.tree.length:0}else id==='left'?left():right();break;
    case 'up':case 'down':if((S.done||!S.tree.length)&&S.hist.length){S.hi=S.hi<0?S.hist.length-(S.done?2:1):S.hi+(id==='up'?-1:1);S.hi=Math.max(0,Math.min(S.hist.length-1,S.hi));const h=S.hist[S.hi];S.tree=clone(h.tree);S.path=[];S.pos=S.tree.length;S.res=h.res;S.done=true;S.err=''}else vertical(id);break;
    case 'eq':if(env.mode==='TABLE'){table();break}if(sh&&0)break;run();break;
    case 'calc':if(sh)solveKey();else calcKey();break;
    case 'int':sh?tpl('diff',2):tpl('int',3);break;
    case 'inv':ins(sh?'!':'⁻¹');break;
    case 'logb':sh?tpl('sum',3):tpl('logb',2);break;
    case 'frac':sh?tpl('mixed',3):tpl('frac',2);break;
    case 'sqrt':sh?tpl('cbrt',1):tpl('sqrt',1);break;
    case 'sq':ins(sh?'³':'²');break;
    case 'pow':sh?tpl('root',2):tpl('pow',1);break;
    case 'log':if(sh){ins('1','0');tpl('pow',1)}else ins('log(');break;
    case 'ln':if(sh){ins('e');tpl('pow',1)}else ins('ln(');break;
    case 'neg':ins(sh?'∠':'(−)');break;
    case 'dms':if(S.done&&!S.err){if(typeof S.res.v==='number')S.res.dms=sh?false:!S.res.dms}else if(!sh)ins('dms');break;
    case 'hyp':if(sh)tpl('abs',1);else S.hyp=true;break;
    case 'sin':case 'cos':case 'tan':ins(id+(sh?'⁻¹':'')+'(');break;
    case 'rcl':S.pending=sh?'sto':'rcl';break;
    case 'eng':if(env.mode==='CMPLX'&&!sh&&!S.done){ins('i');break}if(current()!==null&&typeof S.res.v==='number')S.res.eng=S.res.eng===null?0:S.res.eng+(sh?1:-1);break;
    case 'lp':ins(sh?'%':'(');break;
    case 'rp':ins(sh?',':')');break;
    case 'sd':if(S.done&&!S.err){if(sh){S.frac=S.frac==='d/c'?'ab/c':'d/c';S.res.dec=false}else{S.res.dec=!S.res.dec;S.res.eng=null;S.res.dms=false}}break;
    case 'mplus':{const x=current();if(x!==null){env.vars.M+=(sh?-1:1)*R(x)}}break;
    case 'mul':ins(sh?'nPr':'×');break;
    case 'div':ins(sh?'nCr':'÷');break;
    case 'add':ins(sh?'Pol(':'+');break;
    case 'sub':ins(sh?'Rec(':'−');break;
    case 'dot':ins(sh?'Ran#':'.');break;
    case 'exp':ins(sh?'π':'×10^');break;
    case 'ans':if(sh)menu('DRG▶',[['° degrees',()=>ins('°')],['r radians',()=>ins('ʳ')],['g grads',()=>ins('ᵍ')]]);else ins('Ans');break;
  }}

// ----- keypad: id | label | shift label | alpha label | class -----
const F=fr('<i class="box"></i>','<i class="box"></i>'),B='<i class="box"></i>';
const ROWS=[
 ['r6',[['calc','CALC','SOLVE','='],['int','∫'+B,'d/dx',':'],null,null,['inv','x<sup>−1</sup>','x!'],['logb','log<sub>■</sub>□','Σ']]],
 ['r6',[['frac',F,'■'+F],['sqrt','√□','∛□'],['sq','x²','x³','DEC'],['pow','x<sup>□</sup>','ˣ√□','HEX'],['log','log','10<sup>□</sup>','BIN'],['ln','ln','e<sup>□</sup>','OCT']]],
 ['r6',[['neg','(−)','∠','A'],['dms','°′″','←','B'],['hyp','hyp','Abs','C'],['sin','sin','sin⁻¹','D'],['cos','cos','cos⁻¹','E'],['tan','tan','tan⁻¹','F']]],
 ['r6',[['rcl','RCL','STO'],['eng','ENG','←','i'],['lp','(','%'],['rp',')',',','X'],['sd','S⇔D','a b/c','Y'],['mplus','M+','M−','M']]],
 ['r5 n',[['7','7','CONST'],['8','8','CONV'],['9','9','CLR'],['del','DEL','INS','','g'],['ac','AC','OFF','','g']]],
 ['r5 n',[['4','4','MATRIX'],['5','5','VECTOR'],['6','6'],['mul','×','nPr'],['div','÷','nCr']]],
 ['r5 n',[['1','1','STAT'],['2','2','CMPLX'],['3','3','BASE'],['add','+','Pol'],['sub','−','Rec']]],
 ['r5 n',[['0','0','Rnd'],['dot','.','Ran#','RanInt'],['exp','×10<sup>x</sup>','π','e'],['ans','Ans','DRG▶'],['eq','=']]]];
function key(id,lab,s='',a='',cls=''){const d=document.createElement('div');d.className='k';
  d.innerHTML=`<span class="lab"><span class="sl">${s}</span><span class="al">${a}</span></span><button type="button" id="b${id}" class="${cls}">${lab}</button>`;
  d.querySelector('button').onclick=()=>press(id);return d}
function build(){
  const top=$('top');top.append(key('shift','','SHIFT','','round'),key('alpha','','','ALPHA','round'));
  const pad=document.createElement('div');pad.className='pad';
  [['up','▲'],['left','◀'],['right','▶'],['down','▼']].forEach(([id,l])=>{const b=document.createElement('button');b.type='button';b.id='b'+id;b.textContent=l;b.setAttribute('aria-label',id);b.onclick=()=>press(id);pad.appendChild(b)});
  top.append(pad,key('mode','','MODE/SETUP','','round'),key('on','','ON','','round'));
  for(const [cls,keys] of ROWS){const r=document.createElement('div');r.className='row '+cls;keys.forEach(k=>r.appendChild(k?key(...k):document.createElement('div')));$('keys').appendChild(r)}}
const KB={'+':'add','-':'sub','*':'mul','/':'div','(':'lp',')':'rp','.':'dot',Enter:'eq','=':'eq',Backspace:'del',Escape:'ac',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input:not([type=range])')||(e.target.id==='zoom'&&e.key.startsWith('Arrow')))return;
  if(e.key==='Enter'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
  const extra={'^':()=>handle('pow'),'!':()=>ins('!'),'%':()=>ins('%'),',':()=>ins(',')}[e.key];
  if(extra&&!S.off){e.preventDefault();extra();draw();return}
  const id=/^[0-9]$/.test(e.key)?e.key:KB[e.key];if(id){e.preventDefault();S.shift=S.alpha=false;press(id)}});
build();draw();

// ----- zoom: 100% = whole calculator fits the window -----
let zoom=100;try{zoom=Number(localStorage.getItem('zoom'))||100}catch(e){}
function layout(){const st=$('stage'),c=$('calc'),W=c.offsetWidth,H=c.offsetHeight;if(!st.clientHeight)return;
  const pad=8,base=Math.min((st.getBoundingClientRect().width-pad*2)/W,(st.getBoundingClientRect().height-pad*2-4)/H),s=base*zoom/100;
  c.style.transform=`translate(${pad}px,${pad}px) scale(${s})`;$('fit').style.width=W*s+pad*2+'px';$('fit').style.height=H*s+pad*2+4+'px';
  st.style.overflow=zoom>100?'auto':'hidden'}
function setZoom(z){zoom=Math.min(200,Math.max(50,Math.round(z)));$('zoom').value=zoom;$('zoomv').textContent=zoom+'%';try{localStorage.setItem('zoom',zoom)}catch(e){}layout()}
$('zoom').oninput=e=>setZoom(+e.target.value);
$('zoomfit').onclick=()=>setZoom(100);
let altZoomed=false;
addEventListener('wheel',e=>{if(!e.altKey)return;e.preventDefault();altZoomed=true;const d=e.deltaY||e.deltaX;if(d)setZoom(zoom-Math.sign(d)*Math.min(8,Math.max(2,Math.abs(d)/12)))},{passive:false});
addEventListener('keyup',e=>{if(e.key==='Alt'&&altZoomed){e.preventDefault();altZoomed=false}});
new ResizeObserver(layout).observe($('stage'));new ResizeObserver(layout).observe($('calc'));
setZoom(zoom);
// no drag-select or copy outside input fields
for(const ev of ['copy','cut','dragstart','selectstart','contextmenu'])
  document.addEventListener(ev,e=>{if(!(e.target instanceof Element&&e.target.matches('input')))e.preventDefault()});
