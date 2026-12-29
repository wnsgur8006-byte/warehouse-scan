// 흐리게 찍힌 텍 바코드(Code128)를 읽는다. zxing이 못 읽을 때 쓴다.
// zxing은 막대의 경계를 재는데, 화면에서 가는 막대가 2픽셀쯤이면 흐려져서 경계가 사라진다.
// 여기서는 막대 높이만큼 평균을 낸 한 줄에, 106가지 무늬를 흐리게 그린 것을 맞대어 가장 비슷한 것을 고르고 검사 숫자로 확인한다.
window.readBlurred=(()=>{
const P="212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232".split(" ");
const bits=p=>[...p].flatMap((c,i)=>Array(+c).fill(i%2?0:1)),PAT=P.map(bits),STOP=bits("2331112");
const W=640,A=30,B=610; // 바코드를 늘 같은 크기로 펴 놓는다

/* 1. 바코드가 있는 곳: 가로로는 자주 바뀌고 위아래로는 같은 띠 */
function locate(g,w,h){
 const S=Math.max(4,Math.round(h/90)),rows=[],box=Math.round(w*.02);
 for(let y=0;y+S<=h;y+=S){const p=new Float32Array(w),d=new Float32Array(w+1);
  for(let k=0;k<S;k++)for(let x=0,o=(y+k)*w;x<w;x++)p[x]+=g[o+x]/S;
  for(let x=1;x<w;x++)d[x+1]=d[x]+Math.abs(p[x]-p[x-1]);
  const a=x=>(d[Math.min(w,x+box)]-d[Math.max(0,x-box)])/(2*box);let m=0;for(let x=0;x<w;x+=4)m=Math.max(m,a(x));
  let best=null,s=-1;for(let x=0;x<=w;x+=2){const on=x<w&&a(x)>m*.3;if(on&&s<0)s=x;if(!on&&s>=0){if(!best||x-s>best[1]-best[0])best=[s,x];s=-1}}
  rows.push(best&&best[1]-best[0]>w*.2&&m>3?[y,...best,(d[best[1]]-d[best[0]])]:null)}
 const out=[];let c=null;
 for(const r of [...rows,null]){
  if(r&&c&&Math.abs(r[1]-c.l)<w*.05&&Math.abs(r[2]-c.r)<w*.05){c.y1=r[0]+S;c.l=r[1];c.r=r[2];c.e+=r[3];c.L.push(r[1]);c.R.push(r[2])}
  else{if(c&&c.y1-c.y0>=S*4)out.push(c);c=r&&{y0:r[0],y1:r[0]+S,l:r[1],r:r[2],e:r[3],L:[r[1]],R:[r[2]]}}}
 const mid=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
 return out.map(c=>({y0:c.y0,y1:c.y1,l:mid(c.L),r:mid(c.R),e:c.e})).sort((a,b)=>b.e-a.e).slice(0,2)}

/* 2. 기울기를 맞춰 한 줄로 평균 내고, 밝기를 0(흰)~1(검정)로 고른다 */
function profile(g,w,b){
 const pad=Math.round((b.r-b.l)*.08),l=Math.max(0,b.l-pad),r=Math.min(w,b.r+pad),n=r-l,H=b.y1-b.y0,y0=b.y0+Math.round(H*.15),y1=b.y1-Math.round(H*.15),yc=(y0+y1)/2;
 const line=(sh,st)=>{const p=new Float32Array(n);let c=0;for(let y=y0;y<y1;y+=st,c++){const o=y*w,s=sh*(y-yc);for(let i=0;i<n;i++){const x=Math.min(w-1.01,Math.max(0,l+i+s)),k=x|0,f=x-k;p[i]+=g[o+k]*(1-f)+g[o+k+1]*f}}for(let i=0;i<n;i++)p[i]/=c;return p};
 const rough=p=>{let v=0;for(let i=1;i<n;i++)v+=(p[i]-p[i-1])**2;return v},st=Math.max(1,(y1-y0)/16|0);
 let sh=0,m=-1;for(let s=-.24;s<=.241;s+=.02){const v=rough(line(s,st));if(v>m){m=v;sh=s}}
 for(let s=sh-.015;s<=sh+.016;s+=.005){const v=rough(line(s,st));if(v>m){m=v;sh=s}}
 const p=line(sh,1),win=Math.max(6,Math.round(n*.06)),d=new Float32Array(n);
 for(let i=0;i<n;i++){let hi=0,lo=255;for(let k=Math.max(0,i-win);k<=Math.min(n-1,i+win);k++){hi=Math.max(hi,p[k]);lo=Math.min(lo,p[k])}d[i]=hi-lo<18?0:(hi-p[i])/(hi-lo)}
 return d}
// 가운데에서 바깥으로 나가며, 흰 여백이 나오면 거기가 바코드의 끝이다
function ends(d){const n=d.length,gap=Math.max(4,Math.round(n*.022)),c=n>>1;let R=c,L=c;
 for(let i=c,z=0;i<n&&z<gap;i++)if(d[i]>.45){R=i;z=0}else z++;for(let i=c,z=0;i>=0&&z<gap;i--)if(d[i]>.45){L=i;z=0}else z++;return[L,R+1]}
function spread(d,L,R){const o=new Float32Array(W),k=(R-L)/(B-A);for(let i=0;i<W;i++){const a=L+(i-A)*k,b=a+k;let s=0,c=0;
  if(k<1){const x=(a+b)/2-.5,j=Math.floor(x),f=x-j;s=(d[j]??0)*(1-f)+(d[j+1]??0)*f;c=1}else for(let x=Math.floor(a);x<b;x++){s+=d[x]??0;c++}o[i]=s/c}return o}

/* 3. 무늬 맞대기 */
const erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y};
function solve(d,N,a,b,s){
 const T=11*N+13,m=(b-a)/T,q=Math.SQRT1_2/s,edge=new Float32Array((T+1)*W),R=Math.ceil(m*11+6*s)+2;
 for(let t=0;t<=T;t++)for(let x=0;x<W;x++){const z=(x+.5-a-t*m)*q;edge[t*W+x]=z>3?1:z<-3?0:(1+erf(z))/2}
 // 기호 i가 무늬 j일 때의 모양
 const from=[],G=[];const draw=(t0,pat,x0,len)=>{const o=new Float32Array(len);pat.forEach((v,k)=>{if(v)for(let x=0;x<len;x++){const X=x0+x;if(X>=0&&X<W)o[x]+=edge[(t0+k)*W+X]-edge[(t0+k+1)*W+X]}});return o};
 for(let i=0;i<N;i++){const x0=Math.floor(a+i*11*m-3*s)-1;from.push(x0);G.push(PAT.map((p,j)=>(i?j<103:j>102)?draw(i*11,p,x0,R):null))}
 const res=Float32Array.from(d),stop=draw(N*11,STOP,0,W);for(let x=0;x<W;x++)res[x]-=stop[x];
 const sel=Array(N).fill(-1);
 for(let it=0;it<5;it++){let ch=0;for(let i=0;i<N;i++){const x0=from[i],old=sel[i]<0?null:G[i][sel[i]];let bj=-1,bv=1e9;
   if(old)for(let x=0;x<R;x++)if(x0+x<W)res[x0+x]+=old[x];
   for(let j=0;j<106;j++){const u=G[i][j];if(!u)continue;let v=0;for(let x=0;x<R&&v<bv;x++){const e=(res[x0+x]??0)-u[x];v+=e*e}if(v<bv){bv=v;bj=j}}
   const u=G[i][bj];for(let x=0;x<R;x++)if(x0+x<W)res[x0+x]-=u[x];if(bj!==sel[i]){sel[i]=bj;ch=1}}if(!ch)break}
 let e=0;for(let x=A-8;x<B+8;x++)e+=res[x]**2;return[e/(B-A+16),sel]}
function text(sel){if((sel[0]+sel.slice(1,-1).reduce((t,v,i)=>t+v*(i+1),0))%103!==sel.at(-1))return"";
 let c=sel[0]===105,o="";for(const v of sel.slice(1,-1)){if(c){if(v<100)o+=String(v).padStart(2,"0");else if(v===100)c=false;else return""}else if(v===99)c=true;else if(v<64)o+=String.fromCharCode(v+32);else return""}return o}

return(img,ok)=>{const{data,width:w,height:h}=img,g=new Uint8Array(w*h);for(let i=0;i<g.length;i++)g[i]=(data[i*4]*77+data[i*4+1]*150+data[i*4+2]*29)>>8;
 const spots=locate(g,w,h);
 for(const b of spots){const d=profile(g,w,b),[L,R]=ends(d);if(R-L<w*.15)continue;const z=spread(d,L,R),c=[];
  for(let N=14;N<=20;N++){const m=(B-A)/(11*N+13);c.push([solve(z,N,A,B,m*.5)[0],N,m])}
  c.sort((x,y)=>x[0]-y[0]);
  for(const[,N,m]of c.slice(0,3).filter(x=>x[0]<.12))for(const s of[.5,.35,.7])for(const[da,db]of[[0,0],[1,-1],[-1,1],[1,0],[0,-1]]){
   const[e,sel]=solve(z,N,A+da,B+db,m*s);if(e>.06)continue;const t=text(sel);if(t&&ok(t))return{text:t,seen:true}}}
 return{text:"",seen:spots.length>0}}
})();
