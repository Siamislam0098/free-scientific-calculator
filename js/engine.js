// ===== ENGINE =====
class CalcError extends Error{}
const fail=(m='Syntax ERROR')=>{throw new CalcError(m)};
const math=()=>fail('Math ERROR');
const CONSTS=[['mp','Proton mass',1.67262192369e-27],['mn','Neutron mass',1.67492749804e-27],['me','Electron mass',9.1093837015e-31],['mμ','Muon mass',1.883531627e-28],['a0','Bohr radius',5.29177210903e-11],['h','Planck constant',6.62607015e-34],['μN','Nuclear magneton',5.0507837461e-27],['μB','Bohr magneton',9.2740100783e-24],['ħ','Reduced Planck',1.054571817e-34],['α','Fine-structure',7.2973525693e-3],['re','Electron radius',2.8179403262e-15],['λc','Compton wavelength',2.42631023867e-12],['γp','Proton gyromag. ratio',2.6752218744e8],['λcp','Proton Compton λ',1.32140985539e-15],['λcn','Neutron Compton λ',1.31959090581e-15],['R∞','Rydberg constant',10973731.56816],['u','Atomic mass unit',1.6605390666e-27],['μp','Proton mag. moment',1.41060679736e-26],['μe','Electron mag. moment',-9.2847647043e-24],['μn','Neutron mag. moment',-9.6623651e-27],['μμ','Muon mag. moment',-4.4904483e-26],['F','Faraday constant',96485.33212],['e','Elementary charge',1.602176634e-19],['NA','Avogadro constant',6.02214076e23],['k','Boltzmann constant',1.380649e-23],['Vm','Molar volume (STP)',0.02271095464],['R','Gas constant',8.314462618],['c0','Speed of light',299792458],['c1','1st radiation const.',3.741771852e-16],['c2','2nd radiation const.',1.438776877e-2],['σ','Stefan–Boltzmann',5.670374419e-8],['ε0','Electric constant',8.8541878128e-12],['μ0','Magnetic constant',1.25663706212e-6],['φ0','Flux quantum',2.067833848e-15],['g','Standard gravity',9.80665],['G0','Conductance quantum',7.748091729e-5],['Z0','Vacuum impedance',376.730313668],['t','Celsius zero (K)',273.15],['G','Gravitation const.',6.6743e-11],['atm','Standard atmosphere',101325]];
const CONV=[];
[['in','cm',2.54],['ft','m',.3048],['yd','m',.9144],['mile','km',1.609344],['n mile','m',1852],['acre','m²',4046.8564224],['gal(US)','L',3.785411784],['gal(UK)','L',4.54609],['pc','km',3.0856775814913673e13],['km/h','m/s',1/3.6],['oz','g',28.349523125],['lb','kg',.45359237],['atm','Pa',101325],['mmHg','Pa',133.322387415],['hp','kW',.745699871582],['kgf/cm²','Pa',98066.5],['kgf·m','J',9.80665],['lbf/in²','kPa',6.894757293168]].forEach(([a,b,k])=>{CONV.push([a+'▶'+b,x=>x*k]);CONV.push([b+'▶'+a,x=>x/k])});
CONV.push(['°F▶°C',x=>(x-32)/1.8],['°C▶°F',x=>x*1.8+32],['J▶cal',x=>x/4.1858],['cal▶J',x=>x*4.1858]);

const isC=v=>v!==null&&typeof v==='object'&&'re' in v;
const isM=v=>v!==null&&typeof v==='object'&&'m' in v;
const C=(re,im=0)=>Math.abs(im)<1e-13*Math.max(1,Math.abs(re))?re:{re:Math.abs(re)<1e-13*Math.abs(im)?0:re,im};
const re=v=>isC(v)?v.re:v, im=v=>isC(v)?v.im:0;
const R=v=>typeof v==='number'?v:math();
const M=(m,vec=false)=>({m,vec});
const add=(a,b)=>{if(isM(a)||isM(b)){if(!(isM(a)&&isM(b))||a.vec!==b.vec||a.m.length!==b.m.length||a.m[0].length!==b.m[0].length)fail('Dimension ERROR');return M(a.m.map((r,i)=>r.map((x,j)=>x+b.m[i][j])),a.vec)}return C(re(a)+re(b),im(a)+im(b))};
const neg=a=>isM(a)?M(a.m.map(r=>r.map(x=>-x)),a.vec):C(-re(a),-im(a));
const sub=(a,b)=>add(a,neg(b));
const mul=(a,b)=>{
  if(isM(a)&&isM(b)){if(a.vec&&b.vec){if(a.m[0].length!==b.m[0].length)fail('Dimension ERROR');const x=a.m[0],y=b.m[0],p=[x[1]*(y[2]||0)-(x[2]||0)*y[1],(x[2]||0)*y[0]-x[0]*(y[2]||0),x[0]*y[1]-x[1]*y[0]];return M([p],true)}
    if(a.vec||b.vec||a.m[0].length!==b.m.length)fail('Dimension ERROR');return M(a.m.map(r=>b.m[0].map((_,j)=>r.reduce((s,x,k)=>s+x*b.m[k][j],0))))}
  if(isM(a)||isM(b)){const [m,s]=isM(a)?[a,b]:[b,a];R(s);return M(m.m.map(r=>r.map(x=>x*s)),m.vec)}
  return C(re(a)*re(b)-im(a)*im(b),re(a)*im(b)+im(a)*re(b))};
const div=(a,b)=>{if(isM(b))math();if(re(b)===0&&im(b)===0)math();if(isM(a))return mul(a,1/R(b));const d=re(b)**2+im(b)**2;return C((re(a)*re(b)+im(a)*im(b))/d,(im(a)*re(b)-re(a)*im(b))/d)};
const det=a=>{if(!isM(a)||a.vec||a.m.length!==a.m[0].length)fail('Dimension ERROR');const m=a.m;if(m.length===1)return m[0][0];if(m.length===2)return m[0][0]*m[1][1]-m[0][1]*m[1][0];return m[0].reduce((s,x,j)=>s+(j%2?-1:1)*x*det(M(m.slice(1).map(r=>r.filter((_,k)=>k!==j)))),0)};
const trn=a=>{if(!isM(a)||a.vec)math();return M(a.m[0].map((_,j)=>a.m.map(r=>r[j])))};
const inv=a=>{const d=det(a);if(Math.abs(d)<1e-14)math();const m=a.m,n=m.length;if(n===1)return M([[1/d]]);
  const cof=(i,j)=>((i+j)%2?-1:1)*det(M(m.filter((_,r)=>r!==i).map(r=>r.filter((_,c)=>c!==j))));
  return M(m.map((r,i)=>r.map((_,j)=>cof(j,i)/d)))};
const fact=n=>{n=R(n);if(!Number.isInteger(n)||n<0||n>170)math();let r=1;for(let k=2;k<=n;k++)r*=k;return r};

function toRat(x,maxq=10000,tol=1e-12){
  if(!isFinite(x))return null;let h0=0,h1=1,k0=1,k1=0,b=Math.abs(x);
  for(let n=0;n<40;n++){const a=Math.floor(b),h=a*h1+h0,k=a*k1+k0;if(k>maxq||h>1e10)break;h0=h1;h1=h;k0=k1;k1=k;
    if(Math.abs(Math.abs(x)-h/k)<=tol*Math.max(1e-3,Math.abs(x)))return [x<0?-h:h,k];b=1/(b-a)}
  return null}
function cpow(a,b){
  if(isM(a)){if(b===2)return mul(a,a);if(b===3)return mul(mul(a,a),a);if(b===-1)return inv(a);math()}
  if(isC(a)||isC(b)){
    if(Number.isInteger(b)&&Math.abs(b)<=100){let r=1;for(let i=0;i<Math.abs(b);i++)r=mul(r,a);return b<0?div(1,r):r}
    const lr=Math.log(Math.hypot(re(a),im(a))),th=Math.atan2(im(a),re(a)),x=re(b)*lr-im(b)*th,y=im(b)*lr+re(b)*th;return C(Math.exp(x)*Math.cos(y),Math.exp(x)*Math.sin(y))}
  if(a===0&&b<=0)math();
  if(a<0&&!Number.isInteger(b)){const f=toRat(b,1000);if(!f||f[1]%2===0)math();return (f[0]%2?-1:1)*Math.pow(-a,b)}
  return Math.pow(a,b)}

const toRad=(x,e)=>e.angle==='Deg'?x*Math.PI/180:e.angle==='Gra'?x*Math.PI/200:x;
const fromRad=(x,e)=>e.angle==='Deg'?x*180/Math.PI:e.angle==='Gra'?x*200/Math.PI:x;
const snap=x=>Math.abs(x)<1e-14?0:x;
const hasNode=t=>typeof t==='object';
const isDig=t=>typeof t==='string'&&/^[0-9.]$/.test(t);
const POST=['²','³','⁻¹','!','%','°','ʳ','ᵍ','x̂','x̂1','x̂2','ŷ','▶t'];
const ATOM=['π','e','i','Ans','Ran#','A','B','C','D','E','F','X','Y','M','MatA','MatB','MatC','MatAns','VctA','VctB','VctC','VctAns'];
const isFn=t=>typeof t==='string'&&t.length>1&&t.endsWith('(');
const starts=t=>t!==undefined&&(hasNode(t)?t.t!=='pow':isDig(t)||ATOM.includes(t)||isFn(t)||t==='('||t.startsWith('c:')||t.startsWith('s:'));

function rnd(x,e){const d=e.disp;if(d.mode==='Fix')return Number(x.toFixed(d.n));return Number(x.toPrecision(d.mode==='Sci'?(d.n||10):10))}

// numerical calculus (variable X)
function withX(seq,env,x){const old=env.vars.X;env.vars.X=x;try{return R(evaluate(seq,env))}finally{env.vars.X=old}}
function integrate(f,a,b,env){
  if(a===b)return 0;let count=0;const g=x=>{if(++count>200000)fail('Time Out');return withX(f,env,x)};
  const S=(a,b,fa,fm,fb)=>(b-a)/6*(fa+4*fm+fb);
  const rec=(a,b,fa,fm,fb,s,eps,d)=>{const m=(a+b)/2,fl=g((a+m)/2),fr=g((m+b)/2),l=S(a,m,fa,fl,fm),r=S(m,b,fm,fr,fb);
    if(d>=30||(d>3&&Math.abs(l+r-s)<=15*eps))return l+r+(l+r-s)/15;return rec(a,m,fa,fl,fm,l,eps/2,d+1)+rec(m,b,fm,fr,fb,r,eps/2,d+1)};
  const fa=g(a),fm=g((a+b)/2),fb=g(b);return rec(a,b,fa,fm,fb,S(a,b,fa,fm,fb),1e-11,0)}
function derivative(f,x,env){const h=1e-3*Math.max(1,Math.abs(x))*.1,D=h=>(withX(f,env,x+h)-withX(f,env,x-h))/(2*h);return Number(((4*D(h/2)-D(h))/3).toPrecision(10))}

function evaluate(tk,env){
  let i=0;
  const peek=()=>tk[i];
  const ev=s=>{if(!s.length)fail();return evaluate(s,env)};
  const evR=s=>R(ev(s));
  const cplx=()=>env.mode==='CMPLX';
  const sqrt=v=>{if(isC(v))return cpow(v,.5);R(v);if(v<0){if(!cplx())math();return C(0,Math.sqrt(-v))}return Math.sqrt(v)};
  const args=()=>{const a=[expr()];while(peek()===','){i++;a.push(expr())}if(peek()===')')i++;else if(i<tk.length&&peek()!==':')fail();return a};
  const one=a=>a.length===1?a[0]:fail();
  const F={
    'sin(':x=>snap(Math.sin(toRad(R(x),env))),'cos(':x=>snap(Math.cos(toRad(R(x),env))),
    'tan(':x=>{const r=toRad(R(x),env);if(Math.abs(Math.cos(r))<1e-13)math();return snap(Math.tan(r))},
    'sin⁻¹(':x=>fromRad(Math.asin(R(x)),env),'cos⁻¹(':x=>fromRad(Math.acos(R(x)),env),'tan⁻¹(':x=>fromRad(Math.atan(R(x)),env),
    'sinh(':x=>Math.sinh(R(x)),'cosh(':x=>Math.cosh(R(x)),'tanh(':x=>Math.tanh(R(x)),
    'sinh⁻¹(':x=>Math.asinh(R(x)),'cosh⁻¹(':x=>Math.acosh(R(x)),'tanh⁻¹(':x=>Math.atanh(R(x)),
    'log(':x=>Math.log10(R(x)),'ln(':x=>Math.log(R(x)),
    'arg(':x=>fromRad(Math.atan2(im(x),re(x)),env),'Conjg(':x=>C(re(x),-im(x)),
    'det(':det,'Trn(':trn,'Rnd(':x=>rnd(R(x),env)};
  function statement(){let v=expr();
    const s=peek();
    if(s==='▶r∠θ'||s==='▶a+bi'){i++;env.form=s==='▶r∠θ'?'polar':'rect'}
    return v}
  function expr(){let v=term();while(peek()==='+'||peek()==='−'){const o=tk[i++],r=term();v=o==='+'?add(v,r):sub(v,r)}return v}
  function term(){let v=comb();while(['×','÷','•'].includes(peek())){const o=tk[i++],r=comb();
      if(o==='•'){if(!(isM(v)&&v.vec&&isM(r)&&r.vec&&v.m[0].length===r.m[0].length))fail('Dimension ERROR');v=v.m[0].reduce((s,x,k)=>s+x*r.m[0][k],0)}
      else v=o==='×'?mul(v,r):div(v,r)}return v}
  function comb(){let v=implicit();while(['nPr','nCr','∠'].includes(peek())){const o=tk[i++],r=implicit();
      if(o==='∠'){if(!cplx())math();const t=toRad(R(r),env),m=R(v);v=C(m*Math.cos(t),m*Math.sin(t));continue}
      const n=R(v),k=R(r);if(!Number.isInteger(n)||!Number.isInteger(k)||k<0||k>n||n>=1e10)math();
      let x=1;for(let j=0;j<k;j++){x*=n-j;if(o==='nCr')x/=j+1;if(!isFinite(x))math()}v=o==='nCr'?Math.round(x):x}return v}
  function implicit(){let v=unary();while(starts(peek()))v=mul(v,power());return v}
  function unary(){if(peek()==='−'||peek()==='(−)'){i++;return neg(unary())}if(peek()==='+'){i++;return unary()}if(peek()==='∠'){i++;if(!cplx())math();const t=toRad(R(unary()),env);return C(Math.cos(t),Math.sin(t))}return power()}
  function power(){let v=primary();for(;;){const t=peek();
      if(t&&t.t==='pow'){i++;v=cpow(v,ev(t.s[0]))}
      else if(t==='²')v=cpow(v,2),i++;else if(t==='³')v=cpow(v,3),i++;else if(t==='⁻¹')v=isM(v)?inv(v):div(1,v),i++;
      else if(t==='!')v=fact(v),i++;else if(t==='%')v=div(v,100),i++;
      else if(t==='°'||t==='ʳ'||t==='ᵍ'){i++;const rad=toRad(R(v),{angle:t==='°'?'Deg':t==='ʳ'?'Rad':'Gra'});v=fromRad(rad,env)}
      else if(typeof t==='string'&&t.startsWith('v:')){i++;v=CONV[+t.slice(2)][1](R(v))}
      else if(t==='ŷ'||t==='▶t'||(t&&typeof t==='string'&&t.startsWith('x̂'))){i++;if(!env.stat)fail('Stat ERROR');v=env.stat.est(t,R(v))}
      else return v}}
  function number(){let s='';while(isDig(peek()))s+=tk[i++];
    if(peek()==='×10^'){i++;let sg='';if(peek()==='−'||peek()==='(−)'){sg='-';i++}let d='';while(isDig(peek()))d+=tk[i++];if(!/^\d+$/.test(d))fail();s=(s||'1')+'e'+sg+d}
    const n=Number(s);if(Number.isNaN(n))fail();
    if(peek()==='dms'){ // degrees, minutes, seconds
      i++;const part=()=>{let q='';while(isDig(peek()))q+=tk[i++];if(peek()==='dms'){i++;return Number(q)}if(q)fail();return null};
      const m=part(),sec=m===null?null:part();env.dms=true;return n+(m||0)/60+(sec||0)/3600}
    return n}
  function primary(){const t=peek();
    if(t===undefined)fail();
    if(isDig(t)||t==='×10^')return number();
    i++;
    if(hasNode(t)){const s=t.s;
      if(t.t==='frac')return div(ev(s[0]),ev(s[1]));
      if(t.t==='mixed'){const w=evR(s[0]),f=R(div(evR(s[1]),evR(s[2])));return w<0?w-f:w+f}
      if(t.t==='sqrt')return sqrt(ev(s[0]));
      if(t.t==='cbrt')return Math.cbrt(evR(s[0]));
      if(t.t==='root'){const n=evR(s[0]);if(n===0)math();return cpow(evR(s[1]),1/n)}
      if(t.t==='logb'){const b=evR(s[0]),x=evR(s[1]);if(b<=0||b===1||x<=0)math();return Math.log(x)/Math.log(b)}
      if(t.t==='abs'){const v=ev(s[0]);return isC(v)?Math.hypot(v.re,v.im):isM(v)?(v.vec?Math.hypot(...v.m[0]):M(v.m.map(r=>r.map(Math.abs)))):Math.abs(v)}
      if(t.t==='int')return integrate(s[0],evR(s[1]),evR(s[2]),env);
      if(t.t==='diff'){if(!s[0].length)fail();return derivative(s[0],evR(s[1]),env)}
      if(t.t==='sum'){const a=evR(s[1]),b=evR(s[2]);if(!Number.isInteger(a)||!Number.isInteger(b)||a>b)math();if(b-a>100000)fail('Time Out');let r=0;for(let x=a;x<=b;x++)r+=withX(s[0],env,x);return r}
      fail()}
    if(t==='π')return Math.PI;if(t==='e')return Math.E;
    if(t==='i'){if(!cplx())math();return {re:0,im:1}}
    if(t==='Ans')return env.ans;if(t==='Ran#')return Math.floor(Math.random()*1000)/1000;
    if(t in env.vars)return env.vars[t];
    if(t==='MatAns'){return env.matAns||fail('Dimension ERROR')}
    if(t==='VctAns'){return env.vctAns||fail('Dimension ERROR')}
    if(/^Mat[ABC]$/.test(t))return env.mat[t[3]]?M(env.mat[t[3]]):fail('Dimension ERROR');
    if(/^Vct[ABC]$/.test(t))return env.vct[t[3]]?M([env.vct[t[3]]],true):fail('Dimension ERROR');
    if(t.startsWith('c:'))return CONSTS[+t.slice(2)][2];
    if(t.startsWith('s:')){if(!env.stat)fail('Stat ERROR');const v=env.stat.get(t.slice(2));if(v===undefined||!isFinite(v))math();return v}
    if(t==='P('||t==='Q('||t==='R('){const x=R(one(args()));const p=ncdf(x);return t==='P('?p:t==='Q('?Math.abs(p-.5):1-p}
    if(t==='('){return one(args())}
    if(t==='Pol('||t==='Rec('){const a=args();if(a.length!==2)fail();const x=R(a[0]),y=R(a[1]);let p,q;
      if(t==='Pol('){p=Math.hypot(x,y);q=fromRad(Math.atan2(y,x),env)}else{p=snap(x*Math.cos(toRad(y,env)));q=snap(x*Math.sin(toRad(y,env)))}
      env.vars.X=p;env.vars.Y=q;env.pair=t==='Pol('?[['r',p],['θ',q]]:[['X',p],['Y',q]];return p}
    if(t==='RanInt#('){const a=args();if(a.length!==2)fail();const x=R(a[0]),y=R(a[1]);if(!Number.isInteger(x)||!Number.isInteger(y)||x>y)math();return x+Math.floor(Math.random()*(y-x+1))}
    if(F[t])return F[t](one(args()));
    fail()}
  if(!tk.length)return 0;
  const v=statement();if(i<tk.length)fail();
  const ok=x=>{if(Number.isNaN(x)||!isFinite(x)||Math.abs(x)>=1e100)math()};
  if(isM(v))v.m.flat().forEach(ok);else{ok(re(v));ok(im(v))}
  return v}
function ncdf(x){if(Math.abs(x)>8)return x>0?1:0;let s=x,t=x;for(let n=1;n<200;n++){t*=x*x/(2*n+1);s+=t}return .5+s*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)}

function solve(tree,env){
  const k=tree.indexOf('=');const L=k<0?tree:tree.slice(0,k),Rt=k<0?['0']:tree.slice(k+1);
  const f=x=>{try{const old=env.vars.X;env.vars.X=x;try{return R(evaluate(L,env))-R(evaluate(Rt,env))}finally{env.vars.X=old}}catch(e){if(e.message==='Syntax ERROR')throw e;return NaN}};
  const newton=x=>{for(let n=0;n<80;n++){const y=f(x);if(y===0)return x;const h=1e-6*Math.max(1,Math.abs(x)),d=(f(x+h)-f(x-h))/(2*h);if(!isFinite(d)||d===0)break;const nx=x-y/d;if(!isFinite(nx))break;if(Math.abs(nx-x)<1e-13*Math.max(1,Math.abs(nx))){x=nx;break}x=nx}
    return Math.abs(f(x))<1e-8?x:null};
  let x=newton(env.vars.X);
  if(x===null)for(const s of [0,1,-1,2,-2,5,-5,10,-10,50,-50,100,-100,1000,-1000]){x=newton(s);if(x!==null)break}
  if(x===null)fail("Can't Solve");
  const r=Number(x.toPrecision(12));return {x:r,lr:snap(Number(f(r).toPrecision(6)))}}

// ----- statistics -----
function statModel(type,rows){
  const n=rows.reduce((s,r)=>s+r[2],0);if(!rows.length||n<=0)return null;
  const sum=g=>rows.reduce((s,r)=>s+r[2]*g(r[0],r[1]),0);
  const xb=sum(x=>x)/n,yb=sum((x,y)=>y)/n;
  const v={n,'x̄':xb,'Σx':sum(x=>x),'Σx²':sum(x=>x*x),'σx':Math.sqrt(sum(x=>(x-xb)**2)/n),'sx':Math.sqrt(sum(x=>(x-xb)**2)/(n-1)),
    minX:Math.min(...rows.map(r=>r[0])),maxX:Math.max(...rows.map(r=>r[0]))};
  if(type!=='1-VAR')Object.assign(v,{'ȳ':yb,'Σy':sum((x,y)=>y),'Σy²':sum((x,y)=>y*y),'Σxy':sum((x,y)=>x*y),'Σx³':sum(x=>x**3),'Σx²y':sum((x,y)=>x*x*y),'Σx⁴':sum(x=>x**4),
    'σy':Math.sqrt(sum((x,y)=>(y-yb)**2)/n),'sy':Math.sqrt(sum((x,y)=>(y-yb)**2)/(n-1)),minY:Math.min(...rows.map(r=>r[1])),maxY:Math.max(...rows.map(r=>r[1]))});
  const lin=(gx,gy)=>{const P=rows.map(r=>[gx(r[0]),gy(r[1]),r[2]]);if(P.some(p=>!isFinite(p[0])||!isFinite(p[1])))math();
    const s=g=>P.reduce((a,p)=>a+p[2]*g(p[0],p[1]),0),mx=s(x=>x)/n,my=s((x,y)=>y)/n,sxx=s(x=>(x-mx)**2),syy=s((x,y)=>(y-my)**2),sxy=s((x,y)=>(x-mx)*(y-my));
    return {a:my-sxy/sxx*mx,b:sxy/sxx,r:sxy/Math.sqrt(sxx*syy)}};
  let yhat,xhat1,xhat2,id=x=>x;
  if(type==='A+BX'){const {a,b,r}=lin(id,id);Object.assign(v,{A:a,B:b,r});yhat=x=>a+b*x;xhat1=y=>(y-a)/b}
  if(type==='ln X'){const {a,b,r}=lin(Math.log,id);Object.assign(v,{A:a,B:b,r});yhat=x=>a+b*Math.log(x);xhat1=y=>Math.exp((y-a)/b)}
  if(type==='e^X'){const {a,b,r}=lin(id,Math.log);const A=Math.exp(a);Object.assign(v,{A,B:b,r});yhat=x=>A*Math.exp(b*x);xhat1=y=>Math.log(y/A)/b}
  if(type==='A·B^X'){const {a,b,r}=lin(id,Math.log);const A=Math.exp(a),B=Math.exp(b);Object.assign(v,{A,B,r});yhat=x=>A*B**x;xhat1=y=>Math.log(y/A)/b}
  if(type==='A·X^B'){const {a,b,r}=lin(Math.log,Math.log);const A=Math.exp(a);Object.assign(v,{A,B:b,r});yhat=x=>A*x**b;xhat1=y=>(y/A)**(1/b)}
  if(type==='1/X'){const {a,b,r}=lin(x=>1/x,id);Object.assign(v,{A:a,B:b,r});yhat=x=>a+b/x;xhat1=y=>b/(y-a)}
  if(type==='_+CX²'){const S=k=>sum(x=>x**k);const [A,B,C_]=linsolve([[n,S(1),S(2),sum((x,y)=>y)],[S(1),S(2),S(3),sum((x,y)=>x*y)],[S(2),S(3),S(4),sum((x,y)=>x*x*y)]]);
    Object.assign(v,{A,B,C:C_});yhat=x=>A+B*x+C_*x*x;const q=s=>y=>(-B+s*Math.sqrt(B*B-4*C_*(A-y)))/(2*C_);xhat1=q(1);xhat2=q(-1)}
  return {vars:v,get:k=>v[k],est:(t,x)=>{if(t==='▶t')return (x-v['x̄'])/v['σx'];const f=t==='ŷ'?yhat:t==='x̂2'?xhat2:xhat1;if(!f)fail('Stat ERROR');const r=f(x);if(!isFinite(r))math();return r}}}
function linsolve(a){const n=a.length;a=a.map(r=>r.slice());for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;if(Math.abs(a[p][c])<1e-12)math();[a[c],a[p]]=[a[p],a[c]];
    for(let r=0;r<n;r++)if(r!==c){const f=a[r][c]/a[c][c];for(let k=c;k<=n;k++)a[r][k]-=f*a[c][k]}}
  return a.map((r,i)=>snap(r[n]/r[i]))}
function polyroots(co){ // highest power first
  if(co[0]===0)math();const a=co.map(c=>c/co[0]),n=a.length-1;
  if(n===2){const [,b,c]=a,d=b*b-4*c;if(d>=0){const s=Math.sqrt(d);return [(-b+s)/2,(-b-s)/2]}const s=Math.sqrt(-d)/2;return [{re:-b/2,im:s},{re:-b/2,im:-s}]}
  const f=x=>((x+a[1])*x+a[2])*x+a[3];let lo=-1,hi=1;while(f(lo)>0)lo*=2;while(f(hi)<0)hi*=2;for(let k=0;k<200;k++){const m=(lo+hi)/2;f(m)<0?lo=m:hi=m}
  let r=(lo+hi)/2;const q=toRat(r,1000,1e-9);if(q&&Math.abs(f(q[0]/q[1]))<1e-9)r=q[0]/q[1];
  const b=a[1]+r,c=a[2]+b*r;return [r,...polyroots([1,b,c])]}

// ----- base-N (32-bit two's complement) -----
const RADIX={DEC:10,HEX:16,BIN:2,OCT:8};
function evalBase(tk,base,ansv,vars){
  let i=0;const rx=RADIX[base];
  const chk=v=>{const lim=base==='BIN'?32768:2147483648;if(v>=lim||v<-lim)math();return v};
  const or=()=>{let v=and();while(['or','xor','xnor'].includes(tk[i])){const o=tk[i++],r=and();v=o==='or'?v|r:o==='xor'?v^r:~(v^r)}return v};
  const and=()=>{let v=sum();while(tk[i]==='and'){i++;v&=sum()}return v};
  const sum=()=>{let v=prod();while(tk[i]==='+'||tk[i]==='−'){const o=tk[i++],r=prod();v=chk(o==='+'?v+r:v-r)}return v};
  const prod=()=>{let v=un();while(tk[i]==='×'||tk[i]==='÷'){const o=tk[i++],r=un();if(o==='÷'&&r===0)math();v=chk(Math.trunc(o==='×'?v*r:v/r))}return v};
  const un=()=>{if(tk[i]==='−'||tk[i]==='(−)'){i++;return chk(-un())}return prim()};
  const prim=()=>{let t=tk[i];
    if(t==='Not('||t==='Neg('||t==='('){i++;const v=or();if(tk[i]===')')i++;return t==='('?v:t==='Not('?~v:chk(-v)}
    if(t==='Ans'){i++;return chk(ansv)}
    let r=rx,p;if(p={'d#':10,'h#':16,'b#':2,'o#':8}[t]){r=p;i++}
    let s='';while(typeof tk[i]==='string'&&/^[0-9A-F]$/.test(tk[i]))s+=tk[i++];
    if(!s||[...s].some(c=>parseInt(c,16)>=r))fail();let n=parseInt(s,r);if(r!==10&&n<=0xffffffff){if(r===16||r===8)n=n|0;else if(n>=32768&&n<65536)n-=65536}return chk(n)};
  if(!tk.length)return 0;const v=or();if(i<tk.length)fail();return v|0}
function baseFormat(v,base){if(base==='DEC')return String(v);if(base==='BIN')return (v&0xffff).toString(2).padStart(16,'0');return (v>>>0).toString(RADIX[base]).toUpperCase().padStart(base==='HEX'?8:11,'0')}

// ----- formatting -----
const DEF_DISP={mode:'Norm',n:1};
function fmtNum(x,disp=DEF_DISP){
  if(x===0)return disp.mode==='Fix'?(0).toFixed(disp.n):disp.mode==='Sci'?(0).toFixed((disp.n||10)-1)+'×10^0':'0';
  const a=Math.abs(x),sci=s=>{const [m,e]=s.split('e');return m+'×10^'+Number(e)};
  let s;
  if(disp.mode==='Sci')s=sci(x.toExponential((disp.n||10)-1));
  else if(disp.mode==='Fix'&&a<1e10)s=x.toFixed(disp.n);
  else if(a>=1e10||a<(disp.mode==='Norm'&&disp.n===2?1e-9:1e-2)){const [m,e]=x.toExponential(9).split('e');s=Number(m)+'×10^'+Number(e)}
  else s=String(Number(x.toPrecision(10)));
  return s.replace(/-/g,'−')}
function engFmt(x,shift){if(x===0)return '0';let e=Math.floor(Math.log10(Math.abs(x))/3)*3+shift*3;return String(Number((x/10**e).toPrecision(10))).replace(/-/g,'−')+'×10^'+String(e).replace('-','−')}
function dmsFmt(x){const s=x<0?'−':'';let t=Math.round(Math.abs(x)*360000)/100;const d=Math.floor(t/3600);t-=d*3600;const m=Math.floor(t/60);return s+d+'°'+m+'′'+Number((t-m*60).toFixed(2))+'″'}
// exact forms: fraction, multiple of π, a√b/c
function exactForm(x){
  if(Number.isInteger(x)||Math.abs(x)<1e-6||Math.abs(x)>1e7)return null;
  const f=toRat(x);if(f&&String(Math.abs(f[0])).length+String(f[1]).length<=9)return {k:'frac',p:f[0],q:f[1]};
  const pi=toRat(x/Math.PI,360);if(pi&&pi[0]!==0&&Math.abs(pi[0])<10000)return {k:'pi',p:pi[0],q:pi[1]};
  const sq=toRat(x*x,1000,1e-12);if(sq&&sq[0]>0&&sq[0]*sq[1]<=1e6){let b=sq[0]*sq[1],a=1,c=sq[1];for(let d=2;d*d<=b;d++)while(b%(d*d)===0){b/=d*d;a*=d}
    const g=gcd(a,c);a/=g;c/=g;if(b>1&&c<=100)return {k:'surd',a:x<0?-a:a,b,c}}
  return null}
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function primeFactors(n){const out=[];for(let p=2;p*p<=n;p++){let k=0;while(n%p===0){n/=p;k++}if(k)out.push([p,k])}if(n>1)out.push([n,1]);return out}
