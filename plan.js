// 평면도와 자리 이름 풀기. '창고 찾기'(구글용/index.html)의 평면도 부분을 그대로 가져온 것이다.
// 창고 찾기에서 평면도가 바뀌면 "평면도" 주석부터 "자료" 주석 앞까지를 여기에 다시 옮긴다.
window.Plan=(()=>{
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k.filter(x=>x!=null));return e};
const NS="http://www.w3.org/2000/svg",sv=(p,t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;p.append(e);return e};
const pad=n=>String(n).padStart(2,"0"),ask=()=>{};

/* 평면도. 세로는 실제 간격대로, 가로는 숫자가 보이게 넓힘. K=1m */
const K=26.3,CH=30,CW=34,CELL={},HEADS=[];
const put=(c,x,y,w=CW,h=CH)=>CELL[c]={c,x,y,w,h,m:c[0]==="1"?1:2};
const col=(p,ns,x,y0)=>ns.forEach((n,i)=>{if(n)put(p+pad(n),x,y0+i*CH)});
const head=(m,t,x,y)=>HEADS.push({m,t,x,y});
{ // 1창고
 const CY=146,BY1=CY+2*CH;
 col("1A",[4,5,6,7,8,9,10,11,12],9,24);col("1A",[1,2,3],71,24);
 col("1B",[1,2,3,0,4,5],71,BY1);col("1B",[10,9,8,0,7,6],105,BY1);
 col("1C",[8,7,6,5,0,4,3,2,1],159,CY);col("1C",[9,10,11,12,0,13,14,15,16],193,CY);
 col("1D",[1,2,3,4,0,5,6,7,8,9],265,CY);
 [12,11,10].forEach((n,i)=>put("1D"+n,105+i*50,466,50,CH));
 head(1,"A",26,13);head(1,"A",88,13);head(1,"B",105,BY1-12);head(1,"C",193,CY-12);head(1,"D",282,CY-12);
}
{ // 2창고
 const Y=250,g=[0,4*CH+K,8*CH+2*K],put3=(p,gs,x)=>gs.forEach((ns,i)=>col(p,ns,x,Y+g[i]));
 const F=[[1,2,3,4],[5,6,7,8],[9,10,11]],B=[[22,21,20,19],[18,17,16,15],[14,13,12]];
 col("2A",[1,2,3,4,5,6],9,Y+4*CH+K/2);col("2A",[7,8],9,Y+11*CH+2*K-2*CH);
 put3("2B",F,69);put3("2B",B,103);put3("2C",F,163);put3("2C",B,197);put3("2D",F,257);
 for(let n=1;n<13;n++)put("2M"+pad(n),317,Y+(n-1)*CH);
 [1,2,3].forEach((n,i)=>put("3S0"+n,94+i*85.6,9,85.6,44));
 [[6,9,94],[5,138,222],[4,307]].forEach(([n,...xs])=>{put("3S0"+n,xs[0],68,44,130);CELL["3S0"+n].xs=xs});CELL["3S06"].mid=73.5;CELL["3S05"].mid=202; // 06과 05는 두 줄 가운데에 크게 한 번만, 상자에 겹치게 적는다
  // 상자를 세워 쌓은 줄. 06과 05는 통로 양옆 두 줄, 04는 오른쪽 벽 한 줄
put("2창후방",9,654,342,156);
 head(2,"A",26,Y+4*CH+2);head(2,"B",103,Y-11);head(2,"C",197,Y-11);head(2,"D",274,Y-11);head(2,"M",334,Y-11);
}
const H={1:500,2:820},WD={1:308,2:360};
function map(m,{on=[],label,cls,name,tap=c=>ask(c),kind="",crop}={}){
 const s=document.createElementNS(NS,"svg");const t0=on.find(c=>CELL[c]?.m===m),ch=crop&&t0?230:H[m],y0=crop&&t0?Math.max(0,Math.min(H[m]-ch,CELL[t0].y+CELL[t0].h/2-ch/2)):0;s.setAttribute("viewBox",`${(WD[m]-360)/2} ${y0} 360 ${ch}`);s.setAttribute("class","map"+(on.length?" dim":"")+kind);s.setAttribute("role","group");s.setAttribute("aria-label",m+"창고 평면도");
 sv(s,"rect",{class:"fr",x:1,y:1,width:WD[m]-2,height:H[m]-2,rx:4});
const top=[];
 const door=(x,y,w,h,t,tx,ty)=>{sv(s,"rect",{x,y,width:w,height:h,fill:"var(--bg)"});sv(s,"text",{class:"sm",x:tx,y:ty},t)};
 if(m===1){for(const[t,x,w]of[["탕비실",113,92],["사무실",205,101]]){sv(s,"rect",{class:"room",x,y:2,width:w,height:112});sv(s,"text",{class:"sm",x:x+w/2,y:58},t)}sv(s,"rect",{class:"pil",x:71,y:296,width:68,height:CH});door(35,H[1]-4,44,4,"문",57,H[1]-16)}
 else{door(0,206,4,44,"문",18,228)}
 for(const h of HEADS)if(h.m===m)sv(s,"text",{class:"lt",x:h.x,y:h.y},h.t);
 for(const c of Object.values(CELL)){if(c.m!==m)continue;
  const hit=on.includes(c.c),g=sv(s,"g",{class:"k "+(hit?"on":cls?.(c.c)||""),tabindex:0,role:"button","aria-label":name?.(c.c)||c.c});
  const t=label?label(c.c):c.c.slice(c.c[0]==="3"?1:2).replace("창후방","후방");
  for(const x of c.xs||[c.x]){sv(g,"rect",{class:"r",x,y:c.y,width:c.w,height:c.h});if(c.xs)sv(g,"path",{class:"ln",d:[1,2,3,4].map(i=>`M${x} ${c.y+i*c.h/5}h${c.w}`).join("")});
   if(!c.mid)sv(g,"text",{class:c.c[0]==="3"?"s3":"",x:x+c.w/2,y:c.y+c.h/2+1},t)}
  if(c.mid)sv(g,"text",{class:"mid",x:c.mid,y:c.y+c.h/2+1},t);
  g.onclick=()=>tap(c.c,g);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tap(c.c,g)}};
  if(hit)top.push(g)}
 s.append(...top);
 return el("section","",el("h2","",m+"창고"),s)}

const REAR=/^2창고?후방/,codesOf=bin=>{if(REAR.test((bin||"").replace(/\s/g,"")))return["2창후방"];const out=[],s=(bin||"").toUpperCase().replace(/(\d[A-Z])O(\d)/g,"$10$2"),re=/([123])\s*([A-Z])\s*(\d{1,2})(?:\s*[~\-,]\s*(?:[123]\s*[A-Z])?\s*(\d{1,2})(?!\s*[A-Z]))?/g;let m;
 while(m=re.exec(s)){const a=+m[3],b=m[4]?+m[4]:a;for(let n=Math.min(a,b);n<=Math.max(a,b)&&n<Math.min(a,b)+6;n++)out.push(m[1]+m[2]+pad(n))}return[...new Set(out)]};
const ORDER=["1A","1B","1C","1D","3S","2A","2B","2C","2D","2M","2창"],where=c=>c==="2창후방"?"2창고 후방":c[0]==="3"?"2창고 S":c[0]+"창고 "+c[1];
const key=bin=>{const c=codesOf(bin)[0];return c?ORDER.indexOf(c.slice(0,2)):bin?90:99};
const binSort=(a,b)=>key(a)-key(b)||((codesOf(a)[0]||a)<(codesOf(b)[0]||b)?-1:1);
/* 여기부터는 창고 찾기에 없는 것. 멀리서 본 창고 하나: 칸 숫자는 빼고 줄 이름만 크게, 찾은 칸은 검게 칠하고 이름표를 단다 */
function far(m,on){const s=map(m,{on,label:c=>c[0]==="3"?c.slice(1):c==="2창후방"?"후방":""}).querySelector("svg"),by={};s.setAttribute("class",s.getAttribute("class")+" far");s.setAttribute("aria-label",`${m}창고 전체에서 ${on.join(", ")}`);
 for(const g of s.querySelectorAll(".k")){g.onclick=g.onkeydown=null;for(const a of["tabindex","role","aria-label"])g.removeAttribute(a)}
 for(const c of on)if(CELL[c]?.m===m&&/^[12][A-Z]\d/.test(c))(by[c.slice(0,2)]??=[]).push(c);
 for(const l of Object.values(by)){const c=CELL[l[0]],t=l[0].slice(1)+(l.length>1?"~"+l.at(-1).slice(2):""),w=t.length*18+22,h=44,cx=c.x+c.w/2,up=c.y>h+16,y=up?c.y-h-13:CELL[l.at(-1)].y+c.h+13,x=Math.max(5,Math.min(WD[m]-w-5,cx-w/2)),g=sv(s,"g",{class:"pin"}),e=up?y+h-1:y+1,k=up?1:-1;
  sv(g,"path",{d:`M${cx-11} ${e}L${cx} ${e+13*k}L${cx+11} ${e}z`});sv(g,"rect",{x,y,width:w,height:h,rx:3});sv(g,"text",{x:x+w/2,y:y+h/2+1},t)}
 return s}
return{map,far,CELL,codesOf,binSort,el,pad}})();
