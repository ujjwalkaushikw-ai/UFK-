// Painted places: the factory in the rain, the SHUT / SELL doors, the boardroom and its table.
// The long number lists are the drawing itself.

// factory in the rain, 1100x620, ground line y=470
function factory(x){const r=rng(19),p=(a,c,o)=>plane(x,r,a,c,o);paleGround(x,1100,620,'teal',5,-.12,40);
 p([[770,40],[832,40],[856,476],[856,476],[748,476],[748,476]],'#8d4a3a');p([[806,40],[832,40],[856,476],[856,476],[814,476],[814,476]],'#5b2b2a');p([[762,56],[840,56],[842,84],[760,84]],'#e2d6c8',{amt:4});
 for(let i=0;i<4;i++){const a=90+i*160;p([[a,250],[a,250],[a+50,150],[a+50,150],[a+162,250],[a+162,250]],'#566b80',{dir:.7});p([[a,250],[a,250],[a+50,150],[a+50,150],[a+58,250],[a+58,250]],'#e9c871',{amt:12});stroke(x,[[a+18,248],[a+46,180]],5,'#3a4a5c');stroke(x,[[a+36,250],[a+50,190]],5,'#3a4a5c')}
 p([[80,248],[740,248],[740,248],[744,478],[744,478],[76,478],[76,478]],'#a9604a',{dir:0,T:.1,amt:14});p([[80,248],[740,248],[742,290],[78,292]],'#6b3634',{T:.1});p([[560,290],[744,290],[744,478],[600,478]],'#7d4440',{T:.1,a:.7});
 for(let i=0;i<5;i++){const a=112+i*84,lit=i==1||i==4;p([[a,316],[a+54,316],[a+54,392],[a,392]].flatMap(q=>[q,q]),lit?'#f3cf6d':'#3c4d61',{amt:lit?14:10});stroke(x,[[a+27,316],[a+27,392]],5,'#2b2530');stroke(x,[[a,354],[a+54,354]],5,'#2b2530')}
 p([[560,330],[700,330],[700,478],[560,478]].flatMap(q=>[q,q]),'#2e3a4a',{amt:6});for(let i=1;i<7;i++)stroke(x,[[562,330+i*21],[698,330+i*21]],4,'#4d5e72');
 // the yard: one brushed strip of floor, with a puddle
 sweep(x,540,506,1500,54,-.01,PALE.floor,9,40,26);p([[260,520],[420,502],[640,504],[760,524],[620,544],[380,546]],'#bfe3dc',{dir:0});
}
// one door, 300x640
function door(x,col,label,seed){const r=rng(seed),p=(a,c,o)=>plane(x,r,a,c,o),R4=(a,b,c,d)=>[[a,b],[a,b],[c,b],[c,b],[c,d],[c,d],[a,d],[a,d]];p(R4(0,0,300,640),col[1],{dir:1.57,amt:16});for(let i=1;i<5;i++)stroke(x,[[i*60,4],[i*60+2,320],[i*60,636]],7,col[0],.8);p(R4(0,0,300,34),col[0]);p(R4(0,606,300,640),col[0]);p(R4(12,60,288,96),col[0]);p(R4(12,500,288,536),col[0]);
 for(const q of[78,518])for(const u of[36,264]){x.fillStyle='#d9d3c8';x.beginPath();x.arc(u,q,8,0,7);x.fill()}p([[0,34],[40,34],[30,606],[0,606]],col[2],{a:.6});x.fillStyle='#2a1d18';x.beginPath();x.arc(262,350,17,0,7);x.fill();x.fillStyle='#f0c85a';x.beginPath();x.arc(258,346,13,0,7);x.fill();
 x.save();x.translate(150,250);x.rotate(-.06);p(R4(-132,-62,132,62),'#fff6e2',{amt:6});x.font='italic 900 82px "Inter Display",Inter,sans-serif';x.textAlign='center';x.fillStyle='#17110f';x.fillText(label,-4,30);x.restore()}
// boardroom, 1080 wide, y as on the page (panel top 280). Far edge of the table at y=930.
function room(x){const r=rng(41),p=(a,c,o)=>plane(x,r,a,c,o),d=a=>a.flatMap(q=>[q,q]);paleGround(x,1080,1920,'lavender',23,.3,70);sweep(x,540,1240,1500,560,.02,PALE.floor,29,60,44);
 // tall windows, straight on the pale ground
 for(let i=0;i<3;i++){const a=262+i*196;p(d([[a,460],[a+164,460],[a+164,900],[a,900]]),'#fffbe6',{dir:.9,amt:4});p(d([[a+70,460],[a+164,460],[a+164,700],[a+100,900],[a+20,900]]),'#ffe23d',{dir:1,a:.55});for(const q of[[[a+82,460],[a+82,900]],[[a,640],[a+164,640]]])stroke(x,q,8,'#a897dc');for(const q of[[[a,456],[a,904]],[[a+164,456],[a+164,904]],[[a-4,460],[a+168,460]]])stroke(x,q,13,'#5a4a66')}}
function table(x){const r=rng(43),p=(a,c,o)=>plane(x,r,a,c,o),d=a=>a.flatMap(q=>[q,q]);p(d([[336,930],[744,930],[1010,1930],[70,1930]]),'#7c3f2b',{dir:1.45,amt:14});p(d([[466,930],[614,930],[690,1930],[390,1930]]),'#c98a55',{dir:1.55,a:.75});p(d([[512,930],[568,930],[590,1930],[490,1930]]),'#f1cf92',{dir:1.57,a:.6});p(d([[650,930],[744,930],[1010,1930],[790,1930]]),'#4f2320',{dir:1.2,a:.7});p(d([[336,930],[352,930],[104,1930],[70,1930]]),'#d59a63',{dir:1.8,a:.9});stroke(x,[[330,930],[540,925],[750,930]],13,'#f0c98d');
 for(const[a,b,k,u]of[[392,1012,.42,.1],[684,1016,.42,-.12],[330,1180,.72,.12],[748,1190,.72,-.14]]){x.save();x.translate(a,b);x.scale(k,k*.62);x.rotate(u);p(d([[-90,-60],[80,-66],[100,70],[-96,64]]),'#fbf5e8',{amt:5});for(let i=0;i<4;i++)stroke(x,[[-66,-34+i*24],[60,-36+i*24]],6,'#a7a0ad',.8);x.restore()}}
