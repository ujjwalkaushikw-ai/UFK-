// The green motorcycle, built from real 3D parts and shaded in flat steps. No logos.
// Units are roughly centimetres: +x forward, +y up, +z towards the camera side.
// drawBike(az) paints it from camera angle az and returns [picture, outline of the headlamp glass].
// One angle takes about a second to paint, so render.js paints them once and keeps them (see SPRITES).

const PAINT={green:['#0d3b34','#17614a','#2c8f5e','#c9f5c0','#22794f'],red:['#4a0d14','#8f1a20','#d8342b','#ffc2a0','#b3242a'],dark:['#17151c','#2c2833','#4d4756','#b0a8bd','#3a3542']};
function drawBike(az,paint=PAINT.green){
 const [c,x]=mk(1360,1000),INK='#120d18';x.scale(2,2);x.translate(-400,-530);
 const h=30,d=255,F=775,look=[4,49,0],o=[750,797], // camera height, distance, zoom, target, centre on the page
  sub=(a,b)=>a.map((q,i)=>q-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a)||1;return a.map(q=>q/l)};
 const C=[look[0]+d*Math.sin(az),h,d*Math.cos(az)],fw=nm(sub(look,C)),rt=nm(cr(fw,[0,1,0])),up=cr(rt,fw);
 const pj=p=>{const q=sub(p,C),z=dot(q,fw),s=F/z;return[o[0]+dot(q,rt)*s,o[1]-dot(q,up)*s,z,s]};
 const L=nm([0,1,2].map(i=>-.62*rt[i]+.72*up[i]-.42*fw[i]));
 const poly=(ps,col,w)=>{x.beginPath();ps.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=x.strokeStyle=col;x.lineWidth=w;x.fill();x.stroke()};
 const toon=c4=>({f:n=>dot(n,L),th:[-.05,.42,.93],c:c4});
 const chrome={f:n=>dot(n,up)*.9-dot(n,rt)*.35,th:[-.5,-.12,.16,.38,.72],c:['#c9b088','#8ba3b5','#35455c','#eef7fa','#b9d6e2','#ffffff']};
 const flat=(m,n)=>m.c[m.th.filter(t=>m.f(n)>t).length];
 const GREEN=toon(paint.slice(0,4)),RUB=toon(['#0d0c14','#1b1a26','#343446','#565a70']),LEA=toon(['#3a1719','#6d3022','#a8552f','#eaa467']),ALU=toon(['#3d4358','#747e95','#b6bfcc','#f4f7fa']),BLK=toon(['#0c0b13','#191825','#2f3044','#6d7590']);
 // grid of 3D points -> toon-shaded quads, with a hull outline
 const above=(ps,t)=>{const o=[];ps.forEach((a,i)=>{const b=ps[(i+1)%ps.length];if(a[2]>t)o.push(a);if((a[2]>t)!=(b[2]>t)){const u=(t-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,t+1e-9])}});return o};
 const mesh=(g,mat,w=2.6)=>{const q=[],I=g.length-1,J=g[0].length-1,loop=Math.hypot(...sub(g[0][0],g[0][J]))<.01,V=g.map(r=>r.map(pj));
  const N=g.map((r,i)=>r.map((_,j)=>nm(cr(sub(g[Math.min(I,i+1)][j],g[Math.max(0,i-1)][j]),sub(r[loop&&j==J?1:Math.min(J,j+1)],r[loop&&j==0?J-1:Math.max(0,j-1)])))));
  for(let i=1;i<=I;i++)for(let j=1;j<=J;j++){const id=[[i-1,j-1],[i-1,j],[i,j],[i,j-1]],[a,b,e,k]=id.map(([m,n])=>g[m][n]);let n=nm(cr(sub(e,a),sub(k,b)));if(dot(n,sub(C,a))<0)n=n.map(v=>-v);
   const ps=id.map(([m,l])=>{let v=N[m][l],d=dot(v,n);if(Math.abs(d)<.3)v=n;else if(d<0)v=v.map(t=>-t);const p=V[m][l];return[p[0],p[1],mat.f(v),p[2]]});q.push([ps,ps.reduce((s,p)=>s+p[3],0)])}
  q.sort((a,b)=>b[1]-a[1]);if(w)q.forEach(t=>poly(t[0],'#14211f',w*.7));
  q.forEach(([ps])=>{poly(ps,mat.c[mat.th.filter(t=>ps.every(p=>p[2]>t)).length],.7);mat.th.forEach((t,i)=>{if(ps.some(p=>p[2]>t)&&!ps.every(p=>p[2]>t)){const o=above(ps,t);if(o.length>2)poly(o,mat.c[i+1],.7)}})})};
 const R=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)),TAU=Math.PI*2;
 const ell=(t,p)=>Math.sign(t)*Math.pow(Math.abs(t),p);
 // smooth curve through 3D points
 const curve=(p,n=40)=>R(n,t=>{const u=t*(p.length-1),i=Math.min(p.length-2,Math.floor(u)),k=u-i,g=q=>p[Math.max(0,Math.min(p.length-1,q))];return p[0].map((_,a)=>{const A=g(i-1)[a],B=g(i)[a],D=g(i+1)[a],E=g(i+2)[a];return .5*(2*B+(D-A)*k+(2*A-5*B+4*D-E)*k*k+(3*B-A-3*D+E)*k*k*k)})});
 const tube=(p,rad,mat,w=2.4,n=40)=>{const c3=curve(p,n);mesh(c3.map((q,i)=>{const a=c3[Math.max(0,i-1)],b=c3[Math.min(n,i+1)],t=nm(sub(b,a)),u=nm(cr(t,Math.abs(t[2])>.9?[0,1,0]:[0,0,1])),v=cr(t,u),k=typeof rad=='function'?rad(i/n):rad;return R(22,s=>q.map((m,z)=>m+k*(u[z]*Math.cos(s*TAU)+v[z]*Math.sin(s*TAU))))}),mat,w)};
 const line=(ps,w,col=INK)=>{const q=ps.map(pj);x.strokeStyle=col;x.lineWidth=w;x.beginPath();q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()};
 const ring=(cx,cy,rr,z,n=60)=>R(n,t=>[cx+rr*Math.cos(t*TAU),cy+rr*Math.sin(t*TAU),z]);
 const disc=(cx,cy,rr,z,col,w=2)=>poly2(ring(cx,cy,rr,z),col,w);
 const poly2=(ps,col,w=2)=>{poly(ps.map(pj),col,.5);if(w)line([...ps,ps[0]],w)};
 const puck=(cx,cy,r0,z0,z1,mat,w=2.4)=>{mesh([z0,z1].map(z=>ring(cx,cy,r0,z)),mat,w)};
 const wheel=(cx,near)=>{const cy=31;
  // far half of the tyre first, then spokes, then the near sidewall
  const tor=(a,b,R0,rr,wz)=>R(9,i=>{const p=a+(b-a)*i;return R(72,t=>{const q=R0+rr*Math.cos(p);return[cx+q*Math.cos(t*TAU),cy+q*Math.sin(t*TAU),wz*Math.sin(p)]})});
  mesh(tor(Math.PI,-Math.PI/2,26.5,4.9,5.2),RUB,3);
  mesh(R(6,i=>ring(cx,cy,22.4-.9*Math.sin(i*Math.PI),-3.4+6.8*i,72)),chrome,1.5);
  for(let i=0;i<36;i++){const a=i/36*TAU,s=i%2?1:-1,k=a+(i%4<2?.42:-.42);const p=[[cx+5*Math.cos(k),cy+5*Math.sin(k),s*4.5],[cx+22*Math.cos(a),cy+22*Math.sin(a),0]];line(p,2.6,INK);line(p,1.2,'#e8f1f4')}
  puck(cx,cy,near?8.6:7.6,-5,5.5,ALU);disc(cx,cy,near?8.6:7.6,5.5,'#98a4b6');disc(cx,cy,near?6.3:5.4,5.7,'#cdd6df',1.6);disc(cx,cy,2.2,6.4,'#4a5268',1.6);
  mesh(tor(Math.PI/2+.0,Math.PI,26.5,4.9,5.2),RUB,0);mesh(tor(0,Math.PI/2,26.5,4.9,5.2),RUB,0);
  mesh(R(2,i=>ring(cx,cy,22+1.6*i,3.6+.5*i,72)),chrome,1.2);
  line([...ring(cx,cy,28.6,4.9,72)],1.3,'#6a6e86');
  for(let i=0;i<60;i++){const a=i/60*TAU;line([[cx+31.2*Math.cos(a),cy+31.2*Math.sin(a),-1.8],[cx+31*Math.cos(a+.05),cy+31*Math.sin(a+.05),2.6]],1.5,INK)}};
 const fender=(cx,a0,a1)=>{mesh(R(40,t=>{const a=a0+(a1-a0)*t;return R(12,s=>{const p=(s-.5)*2,q=35.5+2.6*Math.sqrt(Math.max(0,1-p*p))-(Math.abs(p)>.95?2:0);return[cx+q*Math.cos(a),31+q*Math.sin(a),8*p]})}),GREEN,2.8);
  line(R(40,t=>{const a=a0+(a1-a0)*t;return[cx+36*Math.cos(a),31+36*Math.sin(a),7.7]}),1.8,'#f3cf6b')};
 // ---------- rear half
 tube([[-22,16,-14],[-60,18,-15],[-96,22,-15]],2,BLK,2);
 wheel(-68,false);
 tube([[-66,32,-9],[-56,66,-9]],2,BLK);
 fender(-68,.55,3.3);
 tube([[-18,30,9],[-68,31,9]],1.8,BLK);tube([[-22,72,8],[-50,68,9],[-78,64,9]],1.5,BLK);
 tube([[-67,33,10],[-62,50,10]],2.6,chrome);tube([[-62,50,10],[-57,67,10]],2.5,BLK);for(let i=0;i<7;i++){const t=i/7;line([[-68.5+9*t,36+30*t,12],[-63+9*t,35+30*t,12]],1.6,'#8c94a8')}
 mesh(R(14,t=>{const a=t*Math.PI;return R(10,s=>[-101-3*Math.sin(s*Math.PI)*Math.sin(a),50+4*Math.cos(a),(s-.5)*8])}),toon(['#5a0f1a','#a01d28','#e23a35','#ffc0a0']),2);
 // seat
 mesh(R(24,t=>{const X=-72+54*t,top=80+2.6*Math.cos(t*5.2)+(t<.12?-4*(1-t/.12):0),wd=(11.5-3.6*t)*Math.sqrt(Math.min(1,t*9+.1));return R(24,s=>{const a=s*TAU;return[X,(top+70)/2+(top-70)/2*ell(Math.sin(a),.6),wd*ell(Math.cos(a),.6)]})}),LEA,2.8);
 line(R(20,t=>[-60+38*t,74,11.2-2.6*t]),1.5,'#f1bd84');
 // ---------- frame and engine
 tube([[37,85,0],[8,80,0],[-22,72,0]],2,BLK);tube([[-22,72,0],[-21,26,0]],2,BLK);tube([[39,76,0],[33,52,0],[25,24,0]],2.1,BLK);tube([[25,22,6],[0,13,7],[-24,18,7]],1.7,BLK);
 // toolbox
 const box=(x0,y0,x1,y1,z,q)=>R(48,t=>{const a=t*TAU;return[(x0+x1)/2+(x1-x0)/2*ell(Math.cos(a),q),(y0+y1)/2+(y1-y0)/2*ell(Math.sin(a),q),z]});
 mesh([box(-46,40,-23,63,3,.5),box(-46,40,-23,63,11,.5)],GREEN,2.6);poly2(box(-46,40,-23,63,11,.5),paint[4],1.6);poly2(box(-43,43,-26,60,11.3,.55),paint[2],1.6);line(R(12,t=>[-42+13*t,58.6,11.6]),2,paint[3]);disc(-34.5,51,2,11.7,'#e8f1f4',1.4);
 // gearbox + crankcase
 mesh([-8,-3,3,9].map(z=>box(-26,18,-2,41,z,.62)),ALU,2.6);poly2(box(-26,18,-2,41,9,.62),'#8e99ac',2);
 mesh([-9,-3,4,11].map(z=>ring(6,29,15,z)),ALU,2.8);disc(6,29,15,11,'#a3aebe',2);
 // timing cover: teardrop with screws
 const cov=(k,z)=>R(60,t=>{const a=t*TAU,ca=Math.cos(a),sa=Math.sin(a);return[5+k*(ca*13+(ca<0?ca*7:0)),30+k*(sa*(ca<0?9:11)),z]});
 mesh([cov(1,11),cov(.96,13.5),cov(.8,15)],ALU,2.2);poly2(cov(.8,15),'#d5dce4',1.6);poly(cov(.72,15.1).map(pj),'#e9eef2',.4);poly(cov(.7,15.1).map(p=>pj([p[0]+1,p[1]-1.6,p[2]])),'#bcc6d2',.4);
 for(let i=0;i<8;i++){const p=cov(.89,14.6)[Math.round(i*7.5)];disc(p[0],p[1],1,14.8,'#5b6479',1)}disc(9,31,4.4,15.5,'#eef3f6',1.5);disc(9,31,2.2,15.8,'#8e99ac',1.2);
 // barrel, fins, head
 const slab=(y0,y1,a,b,cx,mat,w)=>{const l=y=>R(40,t=>{const q=t*TAU;return[cx+a*ell(Math.cos(q),.45),y,b*ell(Math.sin(q),.45)]});mesh([l(y0),l(y1)],mat,w);poly2(l(y1).map(p=>p),flat(mat,[0,1,0]),0)};
 slab(43,68,8.5,8,5,BLK,2);
 for(let i=0;i<8;i++)slab(44.5+i*2.5,45.7+i*2.5,12.5,11.5,5,i<8?ALU:BLK,1.5);
 for(let i=0;i<4;i++)slab(65+i*2.3,66.3+i*2.3,13.5-i*.6,12.5-i*.6,5,ALU,1.6);
 slab(74,77.5,9,7.5,4,ALU,2);
 tube([[-3,43,10.5],[-3,66,10.5]],.9,chrome,1.5);tube([[1.5,43,11.5],[2.5,66,11.5]],.9,chrome,1.5); // pushrod tubes
 tube([[-7,66,5],[-13,66,6],[-19,64,6]],2.6,ALU,2);tube([[-13,60,6],[-13,70,6]],2.6,ALU,2);
 line([[17,69,7],[23,74,5],[20,80,2]],2.4);
 // kick lever, foot peg
 tube([[-20,34,11],[-20,40,18],[-13,49,20]],1.1,chrome,1.8);tube([[-15,19,10],[-14,19,24]],1.7,BLK,2);
 // exhaust: header sweeps out, down and back into a long tapered silencer
 tube([[16,65,6],[25,64,9],[29,52,12],[26,32,14],[14,17,15],[-8,14,16],[-28,15,17]],2.25,chrome,2.6,110);
 tube([[-26,15,17],[-60,17.5,18],[-104,22,19]],t=>2.4+3.1*Math.sin(Math.min(1,t*3.2)*1.57)-(t>.8?(t-.8)*13:0),chrome,2.8,50);
 // ---------- tank
 const tk=t=>{const X=-21+59*t,s=Math.pow(Math.sin(Math.PI*Math.min(1,.1+t*.62)),.7),e=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(t-.82)/.18),2)));return[X,76+3*t,(8+13.5*s)*(.35+.65*e),(6+9*s)*(.35+.65*e)]};
 mesh(R(50,t=>{const[X,b,ht,wd]=tk(t);return R(48,s=>{const a=s*TAU,sa=Math.sin(a);return[X,b+ht*(sa<0?.22*sa:sa),wd*ell(Math.cos(a),.75)]})}),GREEN,3);
 const side=(t,v)=>{const[X,b,ht,wd]=tk(t);return[X,b+ht*v,wd*Math.pow(Math.sqrt(1-v*v),.75)+.25]};
 const kp=[...R(16,t=>side(.1+.3*t,.62-.08*t)),...R(6,t=>side(.4+.03*Math.sin(t*3.14),.54-.42*t)),...R(16,t=>side(.4-.3*t,.12))];poly2(kp,'#1b1a26',1.8);for(let i=1;i<5;i++)line(R(8,t=>side(.13+.26*t,.12+i*.09)),1.2,'#565a70');
 const st=[...R(24,t=>side(.47+.42*t,.7-.18*t)),...R(24,t=>side(.89-.42*t,.2+.02*t))];line([...st,st[0]],2.2,'#f3cf6b');
 puck2([4,97.6,0]);function puck2(p){mesh([0,1.6].map(y=>R(24,t=>[p[0]+4*Math.cos(t*TAU),p[1]+y,4*Math.sin(t*TAU)])),chrome,1.8);poly2(R(24,t=>[p[0]+4*Math.cos(t*TAU),p[1]+1.6,4*Math.sin(t*TAU)]),'#fff',1.4)}
 // ---------- front end
 const fork=z=>{tube([[36,95,z],[53,61,z]],2,chrome,2.4);tube([[51,65,z],[69,31,z]],2.8,ALU,2.6);tube([[37,93,z],[47,73,z]],3.1,GREEN,2.4)};
 const fz=9.5;
 fork(-fz);tube([[38,93,-6],[37,101,-10],[35,107,-17],[30,109,-28],[20,106,-37]],1.3,chrome,2);tube([[27,108.6,-30],[14,103.5,-42]],2.1,BLK,2);
 wheel(69,true);fender(69,.42,2.75);
 for(const a of[.62,2.45])tube([[69,31,8.8],[69+35*Math.cos(a),31+35*Math.sin(a),8.4]],.7,chrome,1.5);
 fork(fz);disc(69,31,3,13,'#eef3f6',2);
 // yokes and lamp
 mesh([92,95].map(y=>R(30,t=>[38+5*Math.cos(t*TAU),y,13*Math.sin(t*TAU)])),ALU,2.2);
 mesh(R(22,t=>{const X=36+23*t,q=11.5*Math.pow(Math.sin(Math.min(1,.12+t*1.05)*1.57),.75);return R(40,s=>[X,88-t*1.2+q*Math.sin(s*TAU),q*Math.cos(s*TAU)])}),GREEN,3);
 mesh([59,61.5].map(X=>R(40,s=>[X,86.8+12.2*Math.sin(s*TAU),12.2*Math.cos(s*TAU)])),chrome,2.6);
 const lens=(k,X)=>R(40,s=>[X,86.8+k*Math.sin(s*TAU),k*Math.cos(s*TAU)]);poly2(lens(12.2,61.5),'#dfeef2',1.8);poly2(lens(10.2,61.8),'#a3966c',1.8);poly(lens(6.5,62).map(pj),'#b9ad85',.5);
 for(let i=-3;i<4;i++)line([[62,86.8-Math.sqrt(100-i*i*7.5),i*2.7],[62,86.8+Math.sqrt(100-i*i*7.5),i*2.7]],1,'rgba(190,120,40,.6)');
 tube([[38,93,6],[37,101,10],[35,107,17],[30,109,28],[20,106,37]],1.3,chrome,2.2);tube([[27,108.6,30],[14,103.5,42]],2.1,BLK,2.2);tube([[31,108,26],[34,106,34],[25,103,42]],.6,chrome,1.4);
 tube([[33,106,18],[44,100,16],[50,90,7],[44,72,3]],.6,BLK,1);
 const glass=lens(10.2,61.9).map(pj).map(p=>[(p[0]-400)*2,(p[1]-530)*2]);
 edge(c,x,2,4,2.4,YEL,4);edge(c,x,2,-3.4,2,LAV,8);
 return[c,glass];
}
const BIKE_ANGLES=64;
const MORE=[[.7,PAINT.red],[.16,PAINT.green],[.16,PAINT.dark]]; // red for the wedding, and two seen side-on
const SPRITES={bike:{n:BIKE_ANGLES,draw:i=>drawBike(.98-.40*i/(BIKE_ANGLES-1))},more:{n:MORE.length,draw:i=>drawBike(...MORE[i])}};
