// People any episode can use: a pair of live eyes, and invented side characters seen from the side.
// The long number lists are the drawing itself. Head units: eyes at y = 0, y points down.

// Live eyes for a painted face. E = the face's own eye shape, drawn for one eye from nose to temple: up / lo = the two
// eyelid lines (same number of points), iris = [x, y, size]. look = how far the iris moves, blink = 0 open .. 1 shut.
function eyes(x, E, look = [0, 0], blink = 0) {
  const r = rng(3), n = E.up.length - 1, [ix, iy, R] = E.iris;
  for (const m of [-1, 1]) {
    const q = a => a.map(([u, v]) => [m * u, v]), curve = a => spline(q(a), false);
    const lid = E.up.map((a, i) => [lerp(a[0], E.lo[i][0], blink), lerp(a[1], E.lo[i][1] + 3, blink)]);
    const inside = path([...curve(E.up), ...curve(E.lo).reverse()]), cx = m * ix + look[0], cy = iy + look[1];
    x.fillStyle = m < 0 ? '#e0d3c1' : '#bfad9d';
    x.fill(inside);
    x.save();
    x.clip(inside);
    const disc = (col, a, b, size, from = 0, to = 7) => { x.fillStyle = col; x.beginPath(); x.arc(cx + a * R, cy + b * R, size * R, from, to); x.fill(); };
    disc('#1a0d0a', 0, 0, 1);
    disc('#5f331a', 0.09, 0.18, 0.82, 0.1, 3);
    disc('#8d5526', 0.18, 0.24, 0.62, 0.5, 2.4);
    for (let i = 0; i < 16; i++) {
      const a = 0.3 + (i / 16) * 2.5, c = Math.cos(a), s = Math.sin(a);
      stroke(x, [[cx + 0.5 * R * c, cy + 0.5 * R * s], [cx + 0.85 * R * c, cy + 0.85 * R * s]], 2.4, i % 2 ? '#c98a3e' : '#3a1c10', 0.75, 3);
    }
    disc('#090505', 0, 0, 0.47);
    x.fillStyle = 'rgba(40,18,14,.5)'; // shadow of the lid
    x.fill(path([...curve(E.up.map(([u, v]) => [u, v - 20])), ...curve(E.up.map(([u, v]) => [u, v + 9])).reverse()]));
    x.fillStyle = '#fff';
    x.beginPath(); x.ellipse(cx - 0.32 * R, cy - 0.3 * R, 0.27 * R, 0.24 * R, 0, 0, 7); x.fill();
    x.globalAlpha = 0.6; x.beginPath(); x.arc(cx + 0.41 * R, cy + 0.38 * R, 0.12 * R, 0, 7); x.fill();
    x.restore();
    const [a, b] = E.up[0]; // pink inner corner
    x.fillStyle = '#b5654e';
    x.fill(path(spline(q([[a, b], [a + 12, b - 9], [a + 22, b + 1], [a + 14, b + 7]]), true)));
    if (blink > 0.02) { x.fillStyle = m < 0 ? S[3] : S[2]; x.fill(path([...curve(E.up), ...curve(lid).reverse()])); }
    stroke(x, q(lid), 13, '#170b09');
    stroke(x, q(E.lo.slice(1, n).map(([u, v]) => [u, v + 1])), 6, S[0], 0.8);
    stroke(x, q(E.up.map(([u, v], i) => [u + 6, v - (i == 0 || i == n ? 10 : 17)])), 6, S[0], 0.65); // crease
    const [c, d] = E.up[n];
    stroke(x, q([[c - 4, d + 2], [c + 26, d + 12], [c + 46, d + 28]]), 5, S[1], 0.7);
  }
}

const SKIN=[['#4b2a1c','#7a4a30','#a86d43','#cd9159','#e6b47c','#f7dcb0'],['#3a2017','#643a26','#8d5735','#b27746','#d19a61','#efcb98'],['#54301f','#8a5636','#bb7f50','#dfa771','#f0c795','#fde8c8']];
// a board member in profile, facing right. Eyes at y=0. Head about 640 wide, 960 tall. Invented people, nobody real.
function member(x,v,seed=3){const r=rng(seed*97+5),K=SKIN[v.skin],p=(a,c,o)=>plane(x,r,a,c,o),B=v.suit;
 // chair back, suit and shirt
 p([[-800,470],[-700,420],[-520,430],[-470,1000],[-470,1700],[-840,1700]],'#5a3130',{dir:1.5});p([[-800,470],[-745,440],[-770,1700],[-840,1700]],'#a5623f',{dir:1.5});
 p([[-190,300],[-330,520],[-520,690],[-640,960],[-700,1700],[420,1700],[380,1000],[250,700],[130,520],[60,420]],B[1],{dir:1.3});p([[-330,560],[-520,690],[-640,960],[-700,1700],[-420,1700],[-380,1050],[-250,760]],B[0]);p([[-120,640],[40,760],[140,1000],[170,1700],[-60,1700],[-120,1100]],B[2],{a:.75});p([[-330,540],[-210,470],[-150,640],[-300,740],[-430,760]],B[2]);
 p([[-150,380],[-190,520],[-40,640],[110,830],[190,1150],[270,1150],[262,760],[150,540],[90,420]],'#f3eee2',{amt:5});p([[60,470],[150,540],[262,760],[270,1150],[230,1150],[190,820],[80,600]],'#c5bddb',{amt:5});
 p([[96,560],[150,600],[214,780],[262,1180],[210,1200],[166,860]],v.tie,{amt:8});
 p([[-190,470],[-60,600],[70,740],[150,1000],[190,1360],[90,1200],[-20,1000],[-90,900],[-60,840],[-170,700]],B[0],{dir:1});
 // neck, skull
 p([[-190,180],[-200,520],[-60,640],[120,560],[150,420],[60,330]],K[2]);p([[-60,330],[60,400],[190,420],[130,560],[20,560],[-60,470]],K[0],{a:.9});
 const F=[[40,-520],[160,-440],[206,-300],[212,-170],[226,-96],[208,-34],[246,50],[290,122],[282,158],[232,176],[236,204],[262,232],[252,258],[236,266],[254,290],[242,322],[228,346],[246,390],[226,440],[160,470],[60,446],[-60,372],[-120,260],[-190,120],[-250,-60],[-240,-300],[-120,-480]];
 const P=path(spline(F,true,10,.8));x.save();x.fillStyle=K[3];x.fill(P);x.clip(P);p(F,K[3],{dir:1.5});
 p([[70,-420],[170,-400],[204,-260],[196,-150],[90,-140],[40,-260]],K[4]);p([[120,-380],[178,-360],[196,-250],[150,-200],[116,-290]],K[5],{amt:4});
 p([[-20,-120],[120,-130],[214,-96],[196,-40],[150,60],[40,70],[-30,20]],K[2]);p([[90,-96],[212,-92],[198,-30],[150,20],[100,-20]],K[1]);
 p([[180,-40],[214,-30],[252,60],[292,124],[270,150],[214,150],[196,60]],K[4]);p([[206,-10],[236,50],[276,118],[258,126],[222,70]],K[5],{amt:3});p([[196,150],[284,150],[250,180],[200,182]],K[1]);p([[164,96],[206,100],[212,160],[172,166]],K[2]);
 p([[-20,90],[100,80],[156,120],[130,220],[30,250],[-50,190]],K[4]);p([[20,110],[96,100],[120,150],[60,200],[14,170]],K[5],{amt:4,a:.8});
 p([[150,170],[176,190],[150,280],[166,350],[136,330],[126,250]],K[1]);p([[-250,-60],[-100,180],[-20,300],[80,400],[230,440],[160,490],[-60,420],[-200,240]],K[1]);p([[-60,300],[60,390],[200,440],[80,470],[-60,400]],K[0],{a:.7});
 p([[170,220],[236,206],[264,232],[214,246],[176,240]],'#8c4a35',{amt:0});p([[180,250],[250,262],[256,290],[214,300],[178,276]],'#b06a4d',{amt:0});stroke(x,[[262,240],[214,248],[166,250],[150,262]],10,'#2c120d');p([[190,306],[240,306],[232,344],[196,340]],K[2]);
 stroke(x,[[60,-250],[130,-262],[196,-250]],5,K[1],.6);stroke(x,[[70,-214],[140,-224],[200,-212]],5,K[1],.6);x.restore();
 // eye
 x.fillStyle='#e2d5c2';x.fill(path(spline([[108,6],[150,-24],[196,-20],[190,14],[150,22]],true)));x.fillStyle='#160c0a';x.beginPath();x.ellipse(178,-3,15,20,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(172,-11,5,0,7);x.fill();
 stroke(x,[[92,14],[126,-18],[170,-32],[206,-20]],15,'#1a0d0a');stroke(x,[[100,16],[150,30],[196,18]],7,K[0],.8);stroke(x,[[84,44],[130,62],[180,46]],7,K[1],.8);stroke(x,[[70,-8],[40,-14],[16,-30]],5,K[1],.7);stroke(x,[[72,8],[42,12],[20,26]],5,K[1],.7);
 for(let i=0;i<46;i++){const t=r(),u=74+t*140,w=-66-20*Math.sin(t*2.6)+(r()-.5)*30+t*14;stroke(x,[[u,w+8],[u+18,w-4],[u+40,w+2]],7,i%5?v.brow:'#e9e4da',.9,4)}
 // ear
 p([[-128,-30],[-80,-62],[-34,-30],[-40,60],[-66,150],[-104,140],[-130,60]],K[3],{T:1});p([[-112,-10],[-80,-36],[-54,-14],[-60,60],[-92,90]],K[1]);p([[-98,20],[-74,6],[-70,60],[-88,76]],K[0]);p([[-96,100],[-68,96],[-70,140],[-92,136]],K[4]);
 // hair
 const H=v.hair,hs=(a,n,w)=>{for(let i=0;i<n;i++){const[u,q,du,dv]=a(r);stroke(x,[[u,q],[u+du*.5,q+dv*.35],[u+du,q+dv]],w*(.6+r()*.8),H[r()*H.length|0],.95,5)}};
 if(v.style=='bald'){hs(r=>{const t=r();return[-250+t*150+r()*20,-150+r()*230-t*20,18+r()*20,60+r()*40]},170,9);stroke(x,[[-120,-470],[0,-510],[90,-470]],16,K[5],.8)}
 else{const top=v.style=='bun'?[[200,-330],[150,-470],[20,-560],[-150,-540],[-290,-400],[-330,-200],[-270,-40],[-190,90],[-130,20],[-120,-60],[-60,-80],[-20,-190],[60,-300]]:[[214,-300],[176,-460],[40,-570],[-140,-548],[-276,-420],[-320,-220],[-280,-20],[-220,150],[-150,120],[-126,-40],[-70,-50],[-50,60],[-14,40],[-20,-160],[50,-270],[130,-300]];
  x.fillStyle=H[0];x.fill(path(spline(top,true,10,.8)));if(v.style=='bun'){x.beginPath();x.ellipse(-380,-140,120,130,0,0,7);x.fill();for(let i=0;i<44;i++){const a=r()*6.28,q=40+r()*76;stroke(x,[[-380+q*Math.cos(a),-140+q*Math.sin(a)],[-380+q*Math.cos(a+.5),-140+q*Math.sin(a+.5)],[-380+q*Math.cos(a+1),-140+q*Math.sin(a+1)]],6,H[1+(r()*(H.length-1)|0)],.8,5)}}
  x.save();x.clip(path(spline(top,true,10,.8)));for(let i=0;i<260;i++){const t=r(),q=.12+r()*.95;const f=a=>[-40+Math.cos(a)*300*q,-190+Math.sin(a)*380*q],a=-0.35-t*2.6;stroke(x,[f(a),f(a-.28),f(a-.56)],4+r()*7,H[r()*H.length|0],.85,5)}x.restore()}
 if(v.beard)hs(r=>{let u,q;do{u=-110+r()*350;q=90+r()*380}while(q<205-Math.max(0,-20-u)*1.6+Math.max(0,60-Math.abs(u-60))*.9||(u>170&&q<306)||q>452-Math.max(0,120-u)*1.05);return[u,q,12+r()*12,34+r()*26]},900,8);
 if(v.beard||v.tache)hs(r=>[158+r()*88,190+r()*18,-14-r()*26,24+r()*18],70,8);
 if(v.glasses){x.strokeStyle='#221a18';x.lineWidth=12;x.beginPath();x.ellipse(156,2,62,54,0,0,7);x.stroke();stroke(x,[[96,-6],[0,-14],[-100,-20]],13,'#221a18');x.save();x.beginPath();x.ellipse(156,2,56,48,0,0,7);x.clip();x.globalAlpha=.55;x.fillStyle='#fff';x.fill(path([[120,-60],[150,-60],[110,60],[80,60]]));x.fill(path([[166,-60],[178,-60],[138,60],[126,60]]));x.restore()}
}
const CAST=[{skin:0,suit:['#1b2233','#2b3650','#46587a'],tie:'#8d2438',hair:['#8b8791','#c9c5cc','#ece9ee','#6b6773'],brow:'#b9b4bd',style:'bald',tache:1,glasses:1},
 {skin:1,suit:['#2b1d2c','#46304a','#6b4c70'],tie:'#c08a2c',hair:['#2a2528','#4a4348','#8d868c','#17120f'],brow:'#2a2224',style:'short',beard:1},
 {skin:2,suit:['#3a1c26','#6b2c3c','#9a4a58'],tie:'#e3d9c8',hair:['#2b1f22','#57464a','#a59aa0','#3a2c30'],brow:'#3a2a2a',style:'bun'},
 {skin:1,suit:['#16302f','#25504d','#3f7a74'],tie:'#38456e',hair:['#17120f','#2b2321','#5f5650','#0c0908'],brow:'#1a1210',style:'short',tache:1},
 {skin:2,suit:['#14243c','#24406a','#4a74a8'],tie:'#7d2a3a',hair:['#4a4348','#6f666c','#a8a0a5','#332d31'],brow:'#4a4146',style:'short',glasses:1},
 {skin:0,suit:['#2a2a32','#45454f','#6c6c78'],tie:'#9c5a2a',hair:['#a9a5ad','#d8d5da','#f2f0f3','#87828c'],brow:'#cfcad2',style:'short'}];
