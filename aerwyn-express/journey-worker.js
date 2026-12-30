importScripts('three.min.js')
let parts,heights
const modelBytes=k=>decodeAerwynModel(({"fir": "blob0", "cabin": "blob1", "span": "blob2", "engine": "blob3", "saloon": "blob4", "bells": "blob5"})[k]);const T=typeof THREE==='undefined'?require('./three.min.js'):THREE
const {sin,cos,PI,abs,pow,sqrt,exp,min,max,floor}=Math,TAU=PI*2,V=(...p)=>new T.Vector3(...p),M=T.Matrix4
let seed=5764
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const batches={}, stack=[]
let base=new M(),batch='room'
function local(x,y,z,run,ry=0,rx=0,rz=0){
 let save=base;base=base.clone().multiply(new M().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));run();base=save
}
const palette={}
function mesh(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const b=batches[batch]??={v:[],i:[]},c=palette[m]??=new T.Color(m&0xffffff),type=floor(m/16777216)
 let mat=base.clone().multiply(new M().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
 g.applyMatrix4(mat)
 if(!g.attributes.normal)g.computeVertexNormals()
 const {position:p,normal:n,uv:u}=g.attributes,offset=b.v.length/12
 for(let j=0;j<p.count;j++)b.v.push(p.getX(j),p.getY(j),p.getZ(j),n.getX(j),n.getY(j),n.getZ(j),u?u.getX(j):0,u?u.getY(j):0,c.r,c.g,c.b,type)
 if(g.index)for(let i of g.index.array)b.i.push(i+offset)
 else for(let i=0;i<p.count;i++)b.i.push(i+offset)
}
function grid(w,h,fn){
 let p=[],uv=[],ind=[]
 for(let i=0;i<=h;i++)for(let j=0;j<=w;j++){
 let a=fn(j/w,i/h),k=i*(w+1)+j
 p.push(a[0],a[1],a[2]);uv.push(a[3]??j/w,a[4]??i/h)
 if(i*j)ind.push(k-w-2,k-w-1,k,k-w-2,k,k-1)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);return g
}
function box(m,x,y,z,w,h,d,r=0,ry=0,rx=0,rz=0){
 const drift=(m===0xbe8f3ff||m===0xc2f3eef1)&&h<.49&&h>.08&&w>.45&&d>.3&&(batch==='bank'||batch==='gate'||batch==='platform'||batch==='terrace')
 if(drift){
  const a=w*.5,b=h*.5,c=d*.5,round=min(a*.42,c*.42,b*.94)
  const g=new T.BoxGeometry(w,h,d,min(22,max(4,Math.ceil(w*2.4))),3,min(19,max(4,Math.ceil(d*2.3))))
  const p=g.attributes.position
  const phase=base.elements[12]*.237+base.elements[14]*.36+x*.319+z*.117
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i),l=p.getZ(i)
   const X=max(round-a,min(a-round,u)),Y=max(round-b,min(b-round,v)),Z=max(round-c,min(c-round,l))
   const r=round/Math.max(.00001,Math.hypot(u-X,v-Y,l-Z))
   const ripple=.56*sin(2.18*u+.83*l+phase)+.27*sin(4.3*l-.75*u)+.17*cos(6.21*u+3*l)
   const wind=.5+.5*cos(.95*u-.53*l+phase)
   const cap=Math.max(0,v/b),crest=cap*(.24+.25*ripple+.19*wind)
   const lip=1+.19*wind+.12*ripple
   p.setXYZ(i,X+(u-X)*r*lip,Y+(v-Y)*r+b*crest,Z+(l-Z)*r*lip)
  }
  g.computeVertexNormals()
  mesh(g,m,x,y,z,rx,ry,rz);return
 }
 let n=r?3:1,g=new T.BoxGeometry(w,h,d,n,n,n)
 if(r){
 r=min(w/2,h/2,d/2,r)
 let a=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<a.count;i++){
 let p=V().fromBufferAttribute(a,i)
 for(let k of ['x','y','z'])p[k]=Math.sign(p[k])*(abs(p[k])*.00001+(abs(p[k])/(k=='x'?w/2:k=='y'?h/2:d/2)>.99?(k=='x'?w/2:k=='y'?h/2:d/2):(k=='x'?w/2:k=='y'?h/2:d/2)-r))
 let v=V(w/2-r,h/2-r,d/2-r),c=p.clone().clamp(v.clone().negate(),v),l=p.sub(c).normalize()
 n.setXYZ(i,l.x,l.y,l.z);c.addScaledVector(l,r);a.setXYZ(i,c.x,c.y,c.z)
 }}
 mesh(g,m,x,y,z,rx,ry,rz)
}
function ball(m,x,y,z,w,h=w,d=w,n=12,rz=0){mesh(new T.SphereGeometry(1,n,max(5,n>>1)).scale(w,h,d),m,x,y,z,0,0,rz)}
function cyl(m,x,y,z,r,h,rt=r,n=24){mesh(new T.CylinderGeometry(rt,r,h,n),m,x,y,z)}
function rod(m,a,b,r,r2=r,n=8){
 let p=V(...a),q=V(...b),v=q.clone().sub(p),mid=p.lerp(q,.5)
 mesh(new T.CylinderGeometry(r2,r,v.length(),n).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize())),m,...mid.toArray())
}
function ring(m,x,y,z,r,t,vertical=false,n=40){mesh(new T.TorusGeometry(r,t,6,n),m,x,y,z,vertical?0:PI/2)}
function lathe(m,x,y,z,arr,n=48){mesh(new T.LatheGeometry(arr.map(p=>new T.Vector2(...p)),n),m,x,y,z)}
function path(m,pts,r,n=24){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,6),m)}
function star(m,x,y,z,r,n=8,k=.23,d=.002,flat=false){
 let s=new T.Shape()
 for(let i=0;i<n*2;i++){let a=i*PI/n,t=r*(i%2?k:1);s[i?'lineTo':'moveTo'](sin(a)*t,cos(a)*t)}
 s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,x,y,z,flat?-PI/2:0)
}
function finish(k){
 let b=batches[k];b.v=new Float32Array(b.v);b.i=new Uint32Array(b.i)
}
const oak=0x1894b2a,dark=0x16c3723,trim=0x1763f24,gold=0x2f4af4d,old=0x2b57937,ruby=0x3620c1a,green=0x315452d,linen=0x4ecceb0,paper=0x5ffffff,ivory=0x6ffeac9,flame=0x7ffb057,white=0x7ffe3a7,iron=0x2312520
const sides=[-1,1]
function panel(x,y,z,w,h){
 box(dark,x,y,z,w,h,.032)
 box(trim,x,y,z+.018,w-.032,h-.034,.024,.01)
 box(old,x,y,z+.031,w-.069,h-.07,.009,.004)
 box(oak,x,y,z+.036,w-.08,h-.08,.013,.006)
}
function cabin(){
 box(dark,0,-.05,1.2,3,.1,2.6)
 box(0x4601820,0,.006,1.2,2.67,.012,2.22)
 for(let j=0;j<3;j++)for(let s of sides)box(0x4c6904f,0,.014,1.2+s*(1-j*.035),2.67,.003,.012)
 for(let j=0;j<14;j++)star(0x49f642f,0,.016,.24+j*.145,.066,8,.36,.001,true)
 for(let s of sides){
 box(trim,s*1.29,1.37,-.042,.49,2.74,.084)
 for(let u of [1.046,1.072,1.11,1.167])box(u===1.072?gold:dark,s*u,1.429,.036,.026,1.262,.064,.012)
 }
 for(let a of [[.41,.82],[2.38,.68]])box(trim,0,a[0],-.045,2.85,a[1],.09)
 for(let j=-2;j<=2;j++)panel(.54*j,.415,0,.53,.61)
 for(let s of sides){
 box(dark,0,1.43+s*.624,.026,2.22,.062,.066,.02)
 box(gold,0,1.43+s*.608,.037,2.155,.013,.048,.006)
 box(oak,0,1.43+s*.66,.043,2.71,.06,.126,.016)
 for(let i=0;i<5;i++)box(i==2?gold:trim,0,1.43+s*(.69+.021*i),.031,2.73,.022,.088-i*.011,.006)
 local(s*.633,.829,.074,()=>{
 box(gold,0,0,0,.149,.049,.03,.012)
 for(let x of [-.053,.053]){ball(old,x,.001,.02,.01);rod(gold,[x,0,.02],[x,.026,.049],.007)}
 rod(gold,[-.055,.026,.049],[.055,.026,.049],.009)
 })
 }
 for(let s of sides)local(s*1.42,0,1.19,()=>{
 box(dark,0,1.36,-.043,2.46,2.72,.086)
 for(let i=-1;i<=1;i++){
 panel(i*.767,1.312,.004,.754,.442)
 panel(i*.767,1.769,.004,.754,.441)
 panel(i*.767,.768,0,.754,.613)
 star(old,.767*i,1.32,.051,.073)
 for(let y of [1.32,1.769])local(i*.767,y,.044,()=>{
  for(let a of sides)for(let b of sides){
   path(old,[[a*.284,b*.15,0],[a*.29,b*.119,.001],[a*.318,b*.107,0]],.0027,6)
   star(gold,a*.303,b*.137,0,.012,4,.29)
  }
  for(let s of sides){
   box(old,0,s*.15,0,.568,.003,.003)
   box(old,s*.318,0,0,.003,.216,.003)
  }
 })
 for(let r of [.092,.098])ring(gold,.767*i,1.32,.049,r,.002,true,40)
 }
 for(let y of [1.07,1.539,2.04,2.226]){box(dark,0,y,.059,2.38,.044,.069,.01);box(old,0,y,.093,2.38,.007,.007)}
 if(s>0)seatGift()
 rack()
 },-s*PI/2)
 local(0,0,2.38,()=>{
 for(const side of sides)box(dark,.947*side,1.36,-.04,.966,2.72,.08)
 box(dark,0,2.435,-.04,.93,.57,.08)
 box(old,0,.015,0,.938,.03,.14)
 for(let i of sides){
 panel(.91*i,1.06,.002,.846,1.99)
 panel(.84*i,1.49,.049,.52,.76)
 box(green,.84*i,1.49,.097,.41,.65,.012)
 for(let r of [.117,.161,.175])ring(old,.84*i,1.51,.109,r,.003,true)
 star(gold,.84*i,1.51,.108,.191)
 for(let j=0;j<14;j++)star(old,.84*i+.151*sin(j*TAU/14),1.51+.151*cos(j*TAU/14),.111,.009,4)
 box(gold,i*.49,1.15,.068,.023,2.3,.042,.011)
 }
 batch='partition'
 panel(0,1.1,.02,.93,2.176)
 panel(0,.556,.067,.739,.803)
 box(old,0,1.549,.097,.708,.924,.051,.025)
 box(0x94b757c,0,1.55,.122,.664,.871,.011)
 for(let j=-12;j<=12;j++)box(old,j*.026,1.55,.129,.004,.87,.006)
 for(let r of [.172,.188])ring(gold,0,1.57,.146,r,.006,true)
 star(gold,0,1.57,.146,.143,8)
 box(old,.369,1,.161,.056,.219,.058,.02)
 rod(gold,[.37,1,.21],[.219,1,.21],.019)
 finish(batch);batch='room'
 for(let i of sides)panel(.66*i,2.313,0,1.23,.33)
 },PI)
 for(let j=-12;j<=12;j++){
 let v=j*.113;box(j%2?trim:oak,v,2.655-v*v*.145,1.19,.126,.057,2.5,0,0,0,-Math.atan(.29*v))
 }
 for(let a=0;a<=6;a++)for(let i of [0,1])
 path(i?old:dark,Array.from({length:17},(_,k)=>{let x=k*.18-1.44;return [x,2.574-x*x*.145-i*.039,a*.38+.05]}),i?.006:.046)
 for(let z of [.68,1.76]){
 cyl(old,0,2.49,z,.162,.113,.208,40)
 ball(white,0,2.443,z,.166,.111,.166,32)
 ring(gold,0,2.443,z,.169,.012)
 ball(gold,0,2.331,z,.033,.019,.033)
 }
}
function seatGift(){
 local(-.345,.563,.524,()=>{
 box(green,0,.11,0,.306,.22,.203,.01)
 box(0x3ae203b,0,.11,0,.041,.227,.212)
 box(0x3ae203b,0,.11,0,.312,.031,.212)
 for(let x of sides)path(ruby,[[0,.23,0],[x*.079,.27,0],[x*.089,.238,.02],[0,.235,0]],.015)
 for(let x of sides){
  star(gold,.093*x,.161,.103,.034)
  for(let j=0;j<3;j++)star(old,(.059+.031*j)*x,.048+.012*sin(j*2),.103,.01,4)
  path(0x3b71c32,[[0,.232,0],[x*.033,.235,.079],[x*.059,.21,.107],[x*.056,.173,.109]],.009,12)
 }
 ball(0x3c32a35,0,.242,.007,.029,.018,.023)
 },.14)
 for(let i=0;i<165;i++)rand()
}
function rack(){
 for(let i=0;i<10;i++)rod(i%2?gold:old,[-1.084,2.034,.094+.036*i],[1.084,2.034,.094+.036*i],.008)
 for(let j of [-1.05,0,1.05]){
 rod(gold,[j,1.883,.079],[j,2.053,.408],.014)
 rod(gold,[j,2.045,.4],[j,2.136,.4],.014)
 ball(gold,j,2.14,.4,.025)
 }
 rod(gold,[-1.06,2.116,.398],[1.06,2.116,.398],.016)
 for(let j of [-1,1])local(j*.48,2.153,.237,()=>{
 box(j==1?0x1572717:0x338211d,0,0,0,.628,.216,.306,.036)
 for(let i of sides){box(dark,i*.201,0,0,.053,.224,.316,.018);box(old,i*.201,0,.159,.054,.045,.012,.006)}
 path(gold,[[-.093,0,.151],[-.074,0,.189],[.074,0,.189],[.093,0,.151]],.009)
 },.066*j)
}
function book(){
 box(0x14d2717,0,.009,0,.474,.018,.315,.008)
 for(let s of sides){
 box(0x4c9a16d,s*.118,.024,0,.222,.029,.298,.009)
 let f=(u,v)=>[s*(u*.23+.001),.044+.017*sin(u**.58*PI)+.001*cos(v*5+u*5),.151-.302*v,(1+s*u)*.5,(1-v)*.65]
 mesh(grid(40,10,f),paper)
 for(let j=0;j<9;j++)path(j%2?0xe3c898:0xb39865,Array.from({length:16},(_,k)=>{let [x,y,z]=f(k/15,0);return[x,.017+(y-.017)*j/9,z]}),.0019)
 }
 path(ruby,[[0,.047,-.15],[0,.047,.128],[.001,.046,.152],[.008,.005,.178],[.027,.005,.233]],.007)
}
function table(){
 box(dark,0,.715,.593,1,.074,1.087,.033)
 box(gold,0,.747,.593,1.007,.009,1.088,.004)
 box(0x8724427,0,.764,.593,1.016,.028,1.101,.013)
 for(let s of sides){
 box(gold,s*.48,.778,.593,.003,.001,1.039)
 box(gold,0,.778,.593+s*.518,.962,.001,.003)
 cyl(dark,s*.337,.35,.75,.05,.7,.038)
 }
 local(-.218,.779,.622,book,-.539)
 local(-.106,.78,1.016,()=>{
 box(0xfbd9a5,0,.002,0,.236,.004,.117)
 for(let s of sides)rod(0xa57647,[s*.116,.0045,-.057],[0,.0045,.013],.0008)
 cyl(ruby,0,.006,.01,.024,.005)
 star(gold,0,.009,.01,.016,8,.18,.001,true)
 },-.538)
 local(.063,.785,.986,()=>mesh(grid(1,1,(u,v)=>[u*.162-.081,0,.039-v*.078,u*.737,1-v*.339]),paper),-.31)
}
function holly(){
 // Suspended pierced brass stars on the garland.
 for(const s of sides){
  const x=s*.667,y=s>0?1.895:1.934,z=.141
  rod(0x1ae0ad51,[x,2.217,z],[x,y+.055,z],.00135,.00135,6)
  for(let a of [.081,.147])ball(0x1aefb354,x,y+a,z,.0054,.007,.0054,8)
  ring(0x1ae6ad54,x,y,z,.064,.00185,true,32)
  star(0x1aeeb152,x,y,z,.058,8,.285,.004)
  star(0x1bffdc86,x,y,z+.005,.037,4,.211,.002)
  ball(0x1ae6ad54,x,y-.078,z,.005,.011,.005,8)
 }

 for(let i=0;i<38;i++){
 let x=-.39+rand()*.082,z=.115+rand()*.044
 for(let j=0;j<6;j++)rod(j%2?0x223917:0x163a25,[x,.79,z],[x+rand()*.14-.05,.797+rand()*.05,z+.069*rand()],.007,.0001,4)
 if(i%3===0)ball(i%2?gold:ruby,x+.039,.823,z,.017)
 }
 for(let i=0;i<69;i++){
 let t=i/68
 ball(gold,t*2.364-1.182,2.17+.087*cos(3*t*TAU),.24,.009)
 }

 for(let i=0;i<100;i++){
 let x=(rand()-.5)*2.52,y=2.323-.132*(cos(x*6)+1)*.45+.046*rand(),z=.152+.058*rand()
 for(let k=0;k<9;k++)rod(k%2?0x28431c:0x12341b,[x,y,z],[x+rand()*.19-.092,y+rand()*.116-.082,z+.041*rand()],.012,.001,4)
 if(i%4===0)ball(i%8?gold:0x6b71427,x,y-.076,z,.036,.036,.036)
 if(i%2===0)ball(white,x,y-.05,z+.045,.009)
 }
}
let woodEdge;const loop=108
function firModels(){
 let b=modelBytes('fir'),d=new DataView(b.buffer,b.byteOffset,b.byteLength),p=0
 for(let j=0;j<3;j++){
  let n=d.getUint32(p,true),count=d.getUint32(p+4,true);p+=8
  let v=new Float32Array(n*12),i=new Uint32Array(count)
  for(let k=0;k<n;k++,p+=14){
   for(let r=0;r<3;r++){
    v[k*12+r]=d.getInt16(p+2*r,true)/30200
    v[k*12+3+r]=d.getInt8(p+6+r)/127
   }
   v[k*12+6]=d.getInt16(p+10,true)/16384;v[k*12+7]=d.getInt16(p+12,true)/16384
   v[k*12+11]=b[p+9]
  }
  for(let k=0;k<count;k++){i[k]=n>65535?d.getUint32(p,true):d.getUint16(p,true);p+=n>65535?4:2}
  batches['pine'+j]={v,i}
 }
 for(let j=3;j<7;j++){
  batch='pine'+j
  cyl(0x21473732,0,.476,0,.014,.96,.003,6)
  const count=j<5?42:82
  for(let a=0;a<count;a++){
   let t=a/count,r=(.168+.072*rand())*pow(1-t,.58)*min(.58+3*t,1)
   local(0,.083+t*.891,0,()=>{
    let droop=r*(.14+.55*rand()-.36*t)
    let layers=j<5?1:2
    for(let k=0;k<layers;k++){
     let w=(k?.58:.71)*r
     mesh(grid(j<5?2:4,2,(u,v)=>{
      let x=(u*2-1),l=r*(1.02-.18*x*x),gy=.017+.04*t-v*droop-.022*sin(v*PI)-abs(x)*r*(k?.73:.25)
      return [x*w*(.62+.38*v),gy+.017*k,v*l,.301+.352*u,.777-.382*v]
     }),0x1f909090)
    }
   },a*2.399+rand()*.58)
  }
  finish(batch)
 }
}
function bankAndForest(rows){
 seed=13317
 function height(x,d){
  let t=x/loop*TAU,f=1-cos(t-3.91)
  let wave=.338*sin(3*t-.34*d)+.161*sin(7*t+.61*d)+.13*sin(9*t-.92*d)+.056*cos(31*t-d*1.37)+.064*sin(12*t+d*2.66)*sin(17*t-d*.81)
  let slope=min(1,max(0,(d-3)/14))
  let green=(1-cos(t-4.52))*.5
  return -1.12-19*min(1,max(0,(x-73)/34))**2*min(1,max(0,(d-12)/56))**2+wave*(.33+slope)+slope*(.32+1.15*sin(.164*d+t*2)+green*min(14,d*.153))-max(0,d-66)*.44
 }
 woodEdge=height;function plant(j,x,d,h){if(x>96&&d>46)return;rows[j].push(x,height(x,d)-.026*h,1.49-d,h)}
 for(let [x,d,h,j] of [[3,11,18,1],[8,8.5,18,0],[13,17,12,2],[16,9,15,0],[22,13,17,1],[28,10,19,0],[31,16,15,2],[39,7.8,16,1],[45,15,21,0],[49,10,12,2],[56,7.9,15,1],[79,11,13,2],[86,8,19,0],[92,17,18,2],[97,9,14,1],[102,11,21,0]])plant(j,x,d,h)
 for(let k=0;k<590;k++){
  let x=rand()*loop,d=17+pow(rand(),1.26)*114
  if(x>54&&x<88&&d<53||x>57&&x<80&&d<94)continue
  if(d<41&&rand()<.49)continue
  let h=6+rand()*12+3*sin(.34*x+d*.22)
  plant((d<43?5:3)+(k%2),x,d,h)
 }
 for(let k=0;k<115;k++){
  let x=rand()*loop,d=6.4+rand()*15
  if(x>53&&x<81)continue
  plant(5+k%2,x,d,1.21+rand()*4.6)
 }
 batch='bank' 
 mesh(grid(258,125,(u,v)=>{let x=loop*u,d=1.54+152*v*v;return [x,height(x,d),1.49-d]}),snow)
 const timber=0xc774127,wall=0xcd39b5a,black=0xc332529,sand=0x10877766
 function chalet(x,d,k){
  let y=height(x,d)
  local(x,y,1.49-d,()=>{
   box(sand,0,-.894,0,7*k,3.804,5.46*k)
   for(let q=0;q<18;q++)box(q%2?timber:0xc864a27,0,1.12+q*.245,0,7.28*k,.239,5.59*k)
   for(let q=0;q<15;q++)box(timber,0,5.495+q*.197,0,(7.226-.474*q)*k,.197,5.61*k)
   for(let i of [-1,1]){
    local(i*2.07*k,6.774,0,()=>{
     box(black,0,0,0,5.37*k,.319,7.38*k)
     box(snow,0,.208,0,5.56*k,.337,7.44*k,.116)
    },0,0,-i*.677)
    for(let q of [-1,1])box(black,3.44*i*k,3.2,2.751*k*q,.236,4.536,.26)
   }
   for(let a of [-2.27,0,2.27]){
    for(let h of [2.08,4.184]){
     box(black,a*k,h,2.842*k,1.52,1.64,.2)
     for(let u of [-1,1])for(let v of [-1,1])box(lit,a*k+u*.286,h+v*.318,2.966*k,.49,.548,.061)
     box(snow,a*k,h-.809,3*k,1.67,.161,.382)
    }
   }
   cyl(black,0,5.97,0,.02,1)
   box(lit,0,6.411,2.857*k,1,1,.107)
   box(black,0,6.424,2.93*k,.073,1.08,.098)
   box(black,0,6.424,2.93*k,1.04,.07,.098)
   box(timber,0,3.245,3.31*k,7.78,.197,1.36)
   for(let j=-13;j<=13;j++)box(black,j*.281,3.71,3.821*k,.071,.132+.784,.099)
   box(snow,0,4.181,3.821*k,7.73,.14,.184)
   for(let j=0;j<23;j++)ball(lit,(j-11)*.311,5.336-.193*abs(sin(j*PI/11)),2.99*k,.06,.06,.06,6)
   box(sand,-1.876,7.742,0,.824,2.89,.864)
   box(snow,-1.876,9.201,0,.981,.189,1.02)
   for(let u of [-1,1]){
    box(timber,3.38*u,1.83,3.72,.217,3.485,.208)
    box(timber,3.38*u,4.332,3.72,.217,2.211,.216)
    box(black,2.261*u,1.324,3.013,1.714,.155,.563)
    for(let j=0;j<5;j++)ball(0xc163f2d,2.261*u-.61+j*.311,1.466,3.18,.24,.212,.247,6)
    box(snow,2.261*u,1.628,3.157,1.77,.133,.426,.041)
    for(let j of [0,1]){
     let v=j*2.082-1.226
     for(let h of [2.048,4.246]){
      box(black,u*3.721,h,v,.132,1.538,1.412)
      for(let a of [-1,1])for(let b of [-1,1])box(lit,u*3.81,h+a*.316,v+b*.292,.1,.532,.437)
     }
    }
    for(let j of [-1,1]){
     box(timber,u*2.25+j*.915,4.223,2.98,.341,1.51,.096)
     box(black,u*2.25+j*.915,4.223,3.051,.215,1.28,.048)
    }
    rod(snow,[0,8.81,3.792],[u*4.185,5.46,3.792],.136,.14,8)
   }
   for(let j=0;j<6;j++)box(snow,0,.1+j*.123,5.35-j*.335,2.48,.27,.412,.054)
   box(black,0,1.69,3.14,1.581,2.44,.223)
   box(timber,0,1.69,3.254,1.274,2.26,.136)
   box(lit,0,2.159,3.344,.82,.871,.104)
   for(let i of [-1,1]){
    cyl(iron,1.177*i,1.71,3.388,.086,3.167)
    ball(lit,1.092*i,2.244,3.512,.142,.28,.142,8)
   }
   for(let j=0;j<22;j++)ball(lit,(j-10.5)*.339,3.24-.227*abs(sin(j*PI/7)),3.925,.063,.066,.059,6)
   for(let j of [-1,1])box(timber,j*2.1,6.832,3.788,5.324,.265,.154,0,0,0,-j*.677)
   box(black,0,6.668,3.015,1.394,.125,.41)
   box(snow,0,6.771,3.063,1.569,.123,.514)
  },.26)
 }
 chalet(76,29,1)
 for(let j=0;j<54;j++){
  let x=j*2,y=height(x,5.83)
  cyl(timber,x,y+.524,-4.34,.076,1.354,.062,7)
  cyl(snow,x,y+1.216,-4.34,.092,.069,.056,7)
  for(let k of [.454,.894])rod(timber,[x,y+k,-4.34],[x+2,height(x+2,5.83)+k,-4.34],.055,.055,5)
  rod(snow,[x,y+.95,-4.34],[x+2,height(x+2,5.83)+.95,-4.34],.044,.044,5)
 }
 for(let j=0;j<94;j++){
  let x=loop*rand(),d=6.3+rand()*22
  if(x>54&&x<82&&rand()<.7)continue
  let r=.25+rand()*.93,y=height(x,d)
  local(x,y-.14,1.49-d,()=>{
   let a=rand()*2.2+.61,c=rand()*.64+.36
   let g=grid(12,6,(u,v)=>{
    let t=TAU*u,r0=(1+.142*sin(t*4+a)+.084*sin(6*t))*r*(1-v**1.75)
    return [a*r0*cos(t),-.27+.91*r*v+.17*sin(t*2.0)*r0+.06*sin(11*v)*r0,c*r0*sin(t)]
   });mesh(g,snow)
  },rand()*3)
 }
 for(let j=0;j<68;j++){
  let x=loop*rand(),d=6.44+rand()*13.22,y=height(x,d)
  let k=.45+rand()*.64
  for(let n=0;n<11;n++){
   let a=rand()*6.28,l=rand()*.852*k,h=rand()*.74*k
   let p=[x,y-.19,1.49-d],q=[x+cos(a)*l,y+h,1.49-d+l*sin(a)]
   rod(0xc584237,p,q,.018,.004,4)
   for(let j of [-1,1]){
    let m=[q[0]+.135*j,q[1]+.17,q[2]+.041]
    rod(0xc594232,q,m,.009,.004,3)
    if(n%3==0)ball(0xcaa202c,...m,.035,.034,.031,5)
   }
  }
 }
 for(let x of [24,52,85,101]){
  local(x,height(x,6.1),-4.61,()=>{
   cyl(iron,0,1.325,0,.06,2.65,.049,8)
   for(let y of [.155,.43,2.372,2.52])cyl(old,0,y,0,.105,.083,.119,8)
   cyl(iron,0,2.621,0,.103,.121,.206,8)
   cyl(lit,0,2.89,0,.146,.45,.222,6)
   for(let i=0;i<6;i++){
    let a=i*PI/3
    rod(iron,[.154*cos(a),2.664,.154*sin(a)],[.221*cos(a),3.124,.221*sin(a)],.014,.021,5)
   }
   cyl(iron,0,3.212,0,.299,.179,.069,6)
   cyl(snow,0,3.254,0,.287,.173,.084,6)
   ball(old,0,3.401,0,.073,.086,.073,8)
  })
 }
 finish('bank')
 for(let j=0;j<7;j++)batches['pine'+j].inst=new Float32Array(rows[j])
}

// One carriage-relative origin for both scenery sets. x = metres past the portal.
// The lining continues behind the city boundary and is never replaced at the cut.
function arcade(){
 const saved=batch
 batch='arcade'
 const slate=0x464c4c56,stone=0x47978580,keystone=0x48bcad99,iron=0x49332b34,
 gilt=0x4ac38c45,light=0x4bffcb77,glass=0x4c152138,gem=0x4dfce1a1
 const line=(x1,y1,x2,y2,z,r=.018,m=gilt)=>rod(m,[x1,y1,z],[x2,y2,z],r,r,6)
 const arch=(x,y,r,z,rad,m)=>path(m,Array.from({length:13},(_,i)=>[x+r*cos(i*PI/12),y+r*sin(i*PI/12),z]),rad,20)
 const z=-2.08
 box(slate,18,.7,z-.22,36,4.18,.44)
 box(slate,18,-1.28,1.49,36,.52,7.25)
 mesh(grid(1,36,(u,v)=>[36*u,2.65+3.575*sin(PI*v),1.49-3.575*cos(PI*v),u,v]),slate)
 for(const [y,d,h,m] of [[-.34,.24,.67,stone],[.014,.33,.082,keystone],[.122,.17,.126,iron],[.204,.185,.026,gilt],[.284,.112,.115,stone],[2.61,.15,.095,stone],[2.68,.18,.026,gilt],[2.76,.12,.07,stone]]){
  box(m,18,y,z+d*.43,36,h,d)
 }
 for(let j=0;j<=12;j++)local(.12+2.98*j,0,z,()=>{
  // Engaged columns with rolled bronze collars and springing stones.
  box(stone,0,1.38,.065,.37,3.49,.21)
  for(const s of sides){
   cyl(iron,s*.138,1.31,.18,.079,1.89,.079,10)
   for(let y of [.39,.48,2.19,2.27])cyl(gilt,s*.138,y,.18,.091,.038,.091,12)
  }
  for(const [y,w,h,d,m] of [[.12,.58,.32,.37,stone],[.317,.51,.112,.32,keystone],[2.395,.46,.191,.31,stone],[2.52,.58,.067,.39,keystone],[2.58,.55,.029,.37,gilt]]){
   box(m,0,y,d*.48,w,h,d)
  }
  mesh(grid(1,24,(u,v)=>[(u-.5)*.31,2.61+3.315*sin(PI*v),3.57-3.315*cos(PI*v),u,v]),stone)
  for(const s of sides)path(iron,Array.from({length:13},(_,i)=>[s*.155,2.61+3.34*sin(PI*i/12),3.57-3.34*cos(PI*i/12)]),.043,24)
  if(j%2===0){
   ring(gilt,0,1.43,.177,.125,.012,true,16)
   star(gilt,0,1.43,.19,.174,8,.32,.017)
   return
  }
  // Faceted sconces, vented hoods, cage struts and cast wall brackets.
  box(iron,0,1.68,.224,.19,1.09,.123)
  path(gilt,[[0,1.86,.24],[0,2.18,.42],[0,2.2,.62],[0,2.08,.65]],.031,14)
  ring(iron,0,2.04,.649,.078,.015,true,12)
  local(0,1.63,.65,()=>{
   cyl(light,0,0,0,.13,.44,.206,8)
   cyl(iron,0,.304,0,.262,.16,.059,8)
   cyl(gilt,0,.224,0,.266,.024,.267,8)
   cyl(gilt,0,-.225,0,.155,.041,.154,8)
   cyl(iron,0,-.298,0,.042,.11,.16,8)
   ball(gilt,0,-.363,0,.038,.069,.038,8)
   for(let i=0;i<8;i++){
    const a=i*PI/4
    rod(iron,[.132*sin(a),-.23,.132*cos(a)],[.211*sin(a),.236,.211*cos(a)],.014,.014,6)
   }
   ring(gilt,0,.134,0,.195,.009,false,12)
  })
 })
 for(let j=0;j<12;j++)local(1.61+j*2.98,0,z,()=>{
  // Recessed lancets with a different brass sky chart in each bay.
  const sh=new T.Shape()
  sh.moveTo(-.77,.53);sh.lineTo(-.77,1.61);sh.absarc(0,1.61,.77,PI,0,true);sh.lineTo(.77,.53);sh.closePath()
  mesh(new T.ShapeGeometry(sh,16),glass,0,0,.018)
  for(const [r,depth,thick,m] of [[.855,.051,.073,stone],[.78,.081,.022,gilt],[.71,.049,.017,gilt]]){
   arch(0,1.61,r,depth,thick,m)
   for(const s of sides)line(s*r,.52,s*r,1.61,depth,thick,m)
  }
  box(keystone,0,.482,.091,1.926,.107,.207)
  box(gilt,0,.566,.062,1.57,.024,.078)
  for(let i=0;i<13;i++){
   const a=(i+.5)*PI/13
   box(i===6?keystone:stone,.962*cos(a),1.61+.962*sin(a),.043,.181,i===6?.281:.216,.115,0,0,0,a)
  }
  for(let r of [.39,.423,.568])ring(gilt,0,1.445,.054,r,.011,true,32)
  for(let i=0;i<16;i++){
   const a=i*TAU/16
   line(.48*cos(a),1.445+.48*sin(a),.566*cos(a),1.445+.566*sin(a),.054,.009)
   if(i%2===0)ball(gem,.48*cos(a),1.445+.48*sin(a),.061,.017,.017,.014,5)
  }
  if(j%4===2){
   // A little constellation hinged to the brass meridian
   const pts=[[-.302,.072],[-.246,-.083],[-.109,-.112],[-.058,.052],[.061,.128],[.169,.173],[.301,.064]]
   for(const [i,[xx,yy]] of pts.entries()){
    if(i>0)line(pts[i-1][0],1.445+pts[i-1][1],xx,1.445+yy,.077,.008,gilt)
    if(i===3)line(xx,1.445+yy,pts[0][0],1.445+pts[0][1],.077,.008,gilt)
    star(gem,xx,1.445+yy,.079,i===6?.068:.042,4,.32,.009)
   }
  }else if(j%4===3){
   // Saturn with two inclined rings
   ball(gilt,0,1.445,.064,.162,.162,.088,18)
   for(const r of [.313,.357])path(gem,Array.from({length:26},(_,i)=>{
    let a=i*TAU/25;return [r*cos(a),1.445+.084*sin(a)+.114*cos(a),.104+.069*sin(a)]
   }),.009,32)
   star(gem,.094,1.741,.072,.045,4,.31,.012)
  }else if(j%4===1){

   for(let i=0;i<2;i++)path(i?gem:gilt,Array.from({length:17},(_,q)=>{
    const a=q*PI/16;return [.115-(i?.197:.435)*sin(a),1.445+.302*cos(a),.069]
   }),i?.022:.027,24)
   star(gem,.166,1.44,.066,.12,4,.23,.012)
  }else{
   star(gilt,0,1.445,.069,.361,j%8?6:8,.33,.012)
   star(gem,0,1.445,.088,.276,4,.2,.013)
  }
  for(const s of sides){
   star(gem,s*.505,.795,.051,.069,4,.24,.014)
   line(s*.607,.58,s*.607,1.142,.055,.012)
  }
  star(gem,0,2.151,.051,.071,4,.24,.014)
 })
 // Clock on the last pier marks the transition from the arcade to the market.
 local(37.04,1.43,-1.46,()=>{
  const spruce=0x4e185043,sprig=0x4e31715e,berry=0x4fb42623,pearl=0x50feeac7
  box(stone,0,.2,-.42,2.24,5.6,.77)
  box(spruce,0,.09,-.029,1.733,3.71,.109)
  for(let side of sides){
   for(let u of [.675,.77,.807])box(gilt,u*side,0,.032,.012,2.937,.019)
   for(let h=0;h<10;h++)box(keystone,side*.964,h*.385-1.64,-.031,.295,.375,.221)
   cyl(iron,.85*side,0,.068,.068,3,.068,12)
   for(let y of [-1.1,-1.04,1.07,1.13])cyl(gilt,.85*side,y,.068,.084,.036,.084,12)
   for(let t of [-1,1]){
    line(.79*side,.68*t,.33*side,1.18*t,.054,.009)
    star(gilt,.62*side,.69*t,.042,.088,4,.29,.016)
    ball(gem,.62*side,.69*t,.069,.021,.021,.018,6)
   }
  }
  for(let y of [-1.28,1.29]){
   box(keystone,0,y,.014,2.266,.23,.284)
   box(gilt,0,y-Math.sign(y)*.135,.067,2.229,.037,.162)
   box(pearl,0,y+.149,.04,2.299,.094,.329)
  }
  mesh(new T.CylinderGeometry(.63,.63,.117,64),iron,0,0,.071,PI/2)
  mesh(new T.CircleGeometry(.532,64),0x51f6dea2,0,0,.144)
  for(let r of [.325,.345,.461,.514,.534,.574,.619])ring(gilt,0,0,.153,r,r>.52?.016:.0035,true,56)
  for(let i=0;i<60;i++){
   const a=TAU*i/60,u=sin(a),v=cos(a)
   line(.502*u,.502*v,(i%5?.489:.475)*u,(i%5?.489:.475)*v,.166,i%5?.003:.006,iron)
   if(i%5!==0)continue
   const mark=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5]
   local(.419*u,.419*v,.162,()=>{
    const advance={I:.027,V:.054,X:.054},width=[...mark].reduce((a,c)=>a+advance[c],0)
    let left=-width/2
    for(const c of mark){
     const x=left+advance[c]*.5
     function stroke(x1,y1,x2,y2,r=.0046){line(x+x1,y1,x+x2,y2,0,r,iron)}
     if(c==='I')stroke(0,-.036,0,.036,.0066)
     if(c==='X'){stroke(-.02,.036,.02,-.036,.006);stroke(-.02,-.036,.02,.036,.0036)}
     if(c==='V'){stroke(-.02,.036,0,-.036,.006);stroke(0,-.036,.02,.036,.0036)}
     for(const y of [-.036,.036]){
      if(c==='I'||(y<0&&c==='V'))stroke(-.009,y,.009,y,.0027)
      else for(const a of [-.02,.02])stroke(a-.007,y,a+.007,y,.0027)
     }
     left+=advance[c]
    }
   },0,0,-a)
   ball(iron,.352*u,.352*v,.164,.006,.006,.004,6)
  }
  for(const [a,r] of [[-1.83,.269],[.785,.442]]){
   const x=sin(a),y=cos(a)
   line(-.086*x,-.086*y,r*x,r*y,.192,.017,iron)
   line(.1*x,.1*y,r*x,r*y,.213,.005,gilt)
   star(iron,r*x,r*y,.191,.036,4,.45,.008)
  }
  ball(gilt,0,0,.22,.037,.037,.019,16);ball(iron,0,0,.238,.017,.017,.009,12)
  // Interlocking pine sprigs with berries and tiny lamps, attached to the bezel.
  for(let i=0;i<78;i++){
   let a=i*TAU/78
   for(let k=0;k<3;k++){
    const r=.65+k*.043+.03*sin(38*a+k)
    const x=sin(a)*r,y=cos(a)*r
    rod((i+k)%4?spruce:sprig,[x,y,.09],[x+.126*cos(a)+.06*sin(a),y-.126*sin(a)+.06*cos(a),.174+.039*sin(i*42+k)],.036,.003,5)
   }
   const r=.708+.045*cos(13*a)
   if(i%2===0)ball(i%4?gem:berry,r*sin(a),r*cos(a),.188,i%4?.014:.038,i%4?.014:.038,i%4?.015:.038,12)
   if(i%6===0)ball(gilt,(r+.04)*sin(a+.07),(r+.04)*cos(a+.07),.197,.03,.03,.03,7)
  }
  for(const s of sides){
   ball(berry,s*.107,.722,.203,.154,.083,.051,12,s*.31)
   path(berry,[[s*.04,.73,.182],[s*.109,.643,.256],[s*.179,.552,.242]],.036,8)
  }
  ball(gilt,0,.711,.264,.064,.059,.036,10)
 })
 finish(batch);batch=saved
}

function make(){
 cabin();table();holly();fitOut();arcade()
 batch='pane';mesh(new T.PlaneGeometry(2.1,1.206),0xdffffff,0,1.43,.003)
 finish(batch)
 firModels();landscape();valley();buildLake()
 return batches
}
// Suspension follows distance and curvature. No frame-integrated state on seek.
function easeBand(a,b,t){let v=max(0,min(1,(t-a)/(b-a)));return v*v*(3-2*v)}
function ride(t){
 const s=distanceAt(t),step=.13
 const speed=(distanceAt(t+step)-distanceAt(t-step))/(2*step)
 const moving=easeBand(0,2.2,speed)
 const bend=(easeBand(99,120,s)-easeBand(351,376,s))*.81+(easeBand(746,775,s)-easeBand(944,968,s))*.80
 const brake=(easeBand(46.2,47.8,t)-easeBand(49.3,51.1,t))*.93
  -.42*(easeBand(72.9,74.5,t)-easeBand(82.7,84,t))
  +.34*(easeBand(120.7,122.6,t)-easeBand(138.6,139.25,t))
 const sway=moving*(sin(s*.296)+.39*sin(s*.853+.65)+.23*sin(t*4.43))
 return [moving,bend,brake,sway]
}
function passingLight(s){
 return [
  easeBand(400.2,407,s)-easeBand(437.7,442,s),
  easeBand(490,554,s),
  easeBand(437,444,s)-easeBand(486,503,s),
  (easeBand(437.5,441.9,s)-easeBand(441.9,446.6,s))
 ]
}
function view(t,yaw,pitch,focus,aspect,fov,night,calm=1,walk=null){
 const s=distanceAt(t),motion=ride(t),[moving,bend,brake,sway]=motion
 const suspension=moving*(.00165*sin(s*.81)+.00066*sin(s*1.48+.18)+.0011*cos(s*.37))
 const lean=calm*(.009*bend+.0038*sway)
 const eye=V(-.836+.475*focus+calm*(.012*brake+.0018*sway),1.241+.103*focus-1.36*max(0,focus-.98)+calm*suspension,1.495-1.185*focus+lean)
 const rot=new T.Euler(pitch+calm*(.0015*sway-.0038*brake),-yaw+.0014*calm*sway,calm*(.009*bend+.0021*sway+.0037*brake),'YXZ')
 if(walk){eye.copy(walk.eye);rot.set(walk.pitch,-walk.yaw,walk.bank,'YXZ')}
 let cam=new T.PerspectiveCamera(fov,aspect,walk?.018:.07,3400)
 cam.position.copy(eye);cam.rotation.copy(rot);cam.updateMatrixWorld()
 let vp=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse)
 let mir=vp.clone().multiply(new M().makeScale(1,1,-1))
 let sc=new T.OrthographicCamera(-2.23,2.23,2.23,-2.23,.1,16)
 sc.position.set(1.89,3.79,-6);sc.lookAt(0,1,1);sc.updateMatrixWorld()
 let sun=sc.projectionMatrix.clone().multiply(sc.matrixWorldInverse)
 let far=new T.OrthographicCamera(-90,90,17,-20,.1,153)
 far.position.set(19.2,43.03,-81);far.lookAt(0,4,-15);far.updateMatrixWorld()
 const grove=far.projectionMatrix.clone().multiply(far.matrixWorldInverse)
 let desk=vp.clone().multiply(new M().makeScale(1,-1,1).setPosition(0,1.556,0));return {grove:grove.elements,desk:desk.elements,vp:vp.elements,mir:mir.elements,sun:sun.elements,eye:eye.toArray(),iv:vp.clone().invert().elements,clock:t,night,motion,environ:passingLight(s)}
}
function fitOut(){
 const raw=modelBytes('cabin'),data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),count=data.getUint32(0,true)
 const room=batches.room,off=room.v.length/12
 const v=new Float32Array((count+off)*12),i=new Uint32Array(room.i.length+(data.byteLength-4-count*18)/4)
 v.set(room.v);i.set(room.i)
 let q=4
 for(let j=off;j<count+off;j++,q+=18){
  let a=j*12
  for(let k=0;k<3;k++){
   v[a+k]=data.getInt16(q+2*k,true)/12000
   v[a+3+k]=data.getInt8(q+6+k)/127
   v[a+8+k]=pow(raw[q+9+k]/255,2.2)*raw[q+17]/255
  }
  v[a+6]=data.getUint16(q+13,true)/65535;v[a+7]=data.getUint16(q+15,true)/65535
  v[a+11]=raw[q+12]
  if(v[a+11]===6&&Math.hypot(v[a]-.136,v[a+2]-.573)<.069&&abs(v[a+1]-.888)<.003){
   if(raw[q+9]===85&&raw[q+10]===40&&raw[q+11]===21)v[a+11]=28
   if(raw[q+9]===180&&raw[q+10]===124&&raw[q+11]===86)v[a+11]=29
  }
 }
 for(let j=room.i.length;j<i.length;j++,q+=4)i[j]=data.getUint32(q,true)+off
 batches.room={v,i}
}
const snow=0xbe8f3ff, fir=0xc112620,stone=0x106c6570, coal=0xc211c21,lit=0x7ffad43
function landscape(){
 seed=1138
 const hash=(a,b)=>{let i=Math.imul(a,28411)^Math.imul(b,972817);i=Math.imul(i^(i>>>13),1597334677);return ((i^(i>>>15))>>>0)/4294967296}
 function noise(x,z){
  let i=floor(x),j=floor(z),a=x-i,b=z-j
  a*=a*(3-2*a);b*=b*(3-2*b)
  return (1-a)*((1-b)*hash(i,j)+b*hash(i,j+1))+a*((1-b)*hash(i+1,j)+b*hash(i+1,j+1))
 }
 const ease=a=>{a=max(0,min(1,a));return a*a*(3-2*a)}
 // DEM cells in the three repeating sectors share one vertex buffer.
 const cols=1153,rowsDEM=301,count=cols*rowsDEM
 const vertices=new Float32Array(count*12),indices=new Uint32Array((cols-1)*200*6)
 if(heights.length!==count)throw Error('山体数据不完整')
 for(let i=0,k=0;i<rowsDEM;i++){
  let v=i/(rowsDEM-1),r=1.21*(132+750*v)
  for(let j=0;j<cols;j++){
   let u=j/(cols-1),theta=(u*120-35)*PI/180,q=i*cols+j
   vertices.set([r*sin(theta),heights[q]/60,-r*cos(theta),0,1,0,u,v,1,1,1,10],q*12)
   if(i*j&&(i<=100||i%2===0)){let step=i>100?cols*2:cols;indices[k++]=q-step-1;indices[k++]=q-step;indices[k++]=q;indices[k++]=q-step-1;indices[k++]=q;indices[k++]=q-1}
  }
 }
 batches.alps={v:vertices,i:indices}
 let rows=Array.from({length:7},()=>[])
 bankAndForest(rows)
}

const R=100,turn=108,homes=[],blocks=[],chimneys=[]
function route(s){
 const a=min(2.55,max(0,s-turn)/R),b=max(0,s-turn-255)
 return new M().makeRotationY(a).setPosition(min(s,turn)+R*sin(a)+b*cos(a),0,R*(cos(a)-1)-b*sin(a))
}
function decodeAerwynModel(input){if(parts[input])return parts[input];
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(input)
 const output=new Uint8Array(input.length/4*3-(input.endsWith('==')?2:input.endsWith('=')?1:0))
 for(let j=0,n=0;j<input.length;j+=65536){
   const part=atob(input.slice(j,j+65536))
   for(let i=0;i<part.length;i++)output[n++]=part.charCodeAt(i)
 }
 return output
 }
const guild=[],firsInTown=[[34.473, 5.4, -34.843, 12.667], [-19.352, 5.4, -33.208, 7.917], [39.386, 5.4, -33.999, 11.84], [-39.373, 5.4, -33.396, 12.26], [41.6, 5.4, -33.573, 18.096], [44.911, 5.4, -29.913, 10.408], [27.165, 5.4, -32.337, 13.324], [17.455, 5.4, -29.647, 11.477], [-45.441, 5.4, -33.334, 10.294], [2.546, 5.4, -30.143, 7.244], [21.07, 5.4, -33.224, 13.56], [28.929, 5.4, -30.236, 10.27], [-32.51, 5.4, -33.728, 12.838], [-5.922, 5.4, -34.355, 9.399], [-24.145, 5.4, -32.923, 9.638], [-34.41, 5.4, -34.555, 9.0], [42.694, 5.4, -32.193, 10.539], [-2.254, 5.4, -33.063, 13.913], [-37.16, 5.4, -34.156, 12.335], [-35.695, 5.4, -33.908, 15.042], [-35.448, 5.4, -30.773, 12.563], [-1.573, 5.4, -33.899, 14.279], [4.116, 5.4, -34.751, 13.387], [8.095, 5.4, -35.372, 13.258], [41.513, 5.4, -32.193, 14.704], [15.448, 5.4, -32.486, 13.754], [40.997, 5.4, -32.014, 9.966], [26.946, 5.4, -33.673, 14.29], [-22.053, 5.4, -32.331, 17.264], [-1.825, 5.4, -32.681, 12.112], [-42.72, 5.4, -35.833, 11.569], [-7.447, 5.4, -30.403, 9.63], [-14.245, 5.4, -31.484, 12.907], [13.067, 5.4, -29.629, 13.465], [14.175, 5.4, -30.874, 14.712], [-38.919, 5.4, -32.667, 12.235], [-31.281, -0.55, -0.246, 6.67], [-30.875, -0.55, -7.818, 13.284], [-34.532, -0.55, -6.594, 13.786], [-32.913, -0.55, -18.601, 12.244], [-31.448, -0.55, -16.69, 8.073], [-30.886, -0.55, -13.799, 8.629], [-31.872, -0.55, -5.323, 12.098], [-33.133, -0.55, -11.497, 7.859], [-36.916, -0.55, -5.366, 6.02], [-34.178, -0.55, -4.541, 7.369], [-35.859, -0.55, 0.942, 10.629], [-37.471, -0.55, -21.789, 11.683], [-34.815, -0.55, -5.276, 8.377], [-33.75, -0.55, -11.736, 6.553], [43.966, -0.55, -15.395, 5.251], [43.624, -0.55, -16.906, 13.521], [42.307, -0.55, -23.48, 5.096], [38.82, -0.55, -20.438, 7.815], [42.008, -0.55, -10.886, 13.674], [37.511, -0.55, -7.355, 8.875], [43.401, -0.55, -6.596, 6.466], [37.558, -0.55, -17.49, 10.749], [39.542, -0.55, -0.313, 11.051], [42.709, -0.55, -20.918, 12.647], [36.591, -0.55, -17.971, 6.676], [36.951, -0.55, -9.41, 5.838], [40.641, -0.55, -24.621, 6.33], [39.024, -0.55, -24.816, 8.479], [-28.0, -0.2, -3.0, 10.0], [-27.86, -0.3, -1.4, 6.0], [-15.0, -0.24, -8.371, 3.04], [-5.62, -0.04, -8.06, 2.36], [14.0, -0.24, -8.371, 3.04], [30.0, 2.8, -10.0, 8.0], [36.5, -0.3, -3.0, 8.0], [-18.83, 0.0, -8.0, 6.343], [-9.0, 0.0, -8.0, 4.614], [-5.0, 0.0, -6.58, 2.47], [12.0, 0.0, -8.151, 4.482], [29.0, 0.0, -8.0, 4.947], [-24.0, 5.78, -18.0, 5.788], [-12.0, 5.8, -18.0, 6.194], [9.0, 5.92, -18.0, 4.725], [19.2, 5.6, -18.0, 5.168], [18.99, -0.18, -2.61, 7.17], [16.686, 0.016, -8.927, 2.3], [18.115, 0.016, -8.927, 2.69], [19.544, 0.016, -8.927, 3.08], [-29.0, -0.34, -6.498, 4.089], [-29.0, -0.34, -5.665, 8.604], [-29.0, -0.34, -6.673, 6.986], [-28.0, -0.34, -7.471, 8.014], [-28.0, -0.34, -3.363, 5.874], [-28.0, -0.34, -7.558, 7.826], [35.87, -0.34, -3.434, 4.261], [35.87, -0.34, -5.201, 5.89], [35.87, -0.34, -3.928, 8.445], [37.91, -0.34, -7.185, 4.865], [37.91, -0.34, -5.775, 4.838], [37.91, -0.34, -4.781, 5.002], [-39.0, 5.83, -32.984, 18.306], [-34.931, 5.83, -33.246, 12.211], [-30.862, 5.83, -31.396, 11.686], [-26.793, 5.83, -32.126, 10.204], [-22.724, 5.83, -31.422, 9.411], [-18.655, 5.83, -32.866, 9.177], [-14.586, 5.83, -31.446, 11.695], [-10.517, 5.83, -32.08, 11.722], [-6.448, 5.83, -32.045, 9.345], [-2.379, 5.83, -30.618, 9.856], [1.69, 5.83, -33.939, 11.31], [5.759, 5.83, -32.245, 7.744], [9.828, 5.83, -34.469, 11.645], [13.897, 5.83, -30.692, 13.644], [17.966, 5.83, -32.848, 9.527], [22.035, 5.83, -32.266, 9.33], [26.104, 5.83, -31.574, 9.815], [34.223, 5.83, -31.639, 8.629], [34.242, 5.83, -31.414, 11.676], [38.311, 5.83, -33.583, 13.211], [42.38, 5.83, -32.488, 10.974], [-28.44, 0.146, 2.36, 5.247], [-28.44, 0.146, 1.45, 6.289], [-28.44, 0.146, -1.05, 4.549], [-30.5, 0.146, 2.36, 4.914], [-30.5, 0.146, 1.45, 4.414], [-30.5, 0.146, -1.05, 7.742], [-31.687, 0.146, 2.36, 4.579], [-31.687, 0.146, 1.45, 5.465], [-31.687, 0.146, -1.05, 5.585], [-24.607, 0.599, 0.436, 1.452], [-20.281, 0.599, 0.436, 1.452], [14.958, 5.43, -30.369, 11.193], [-14.851, 5.43, -33.827, 9.347], [-14.589, 5.43, -35.136, 13.897], [47.561, 5.43, -35.205, 8.118], [-35.761, 5.43, -35.176, 5.762], [17.478, 5.43, -30.348, 12.962], [26.246, 5.43, -32.488, 10.573], [24.498, 5.43, -32.062, 15.674], [-47.245, 5.43, -31.378, 9.993], [40.313, 5.43, -34.941, 14.214], [-50.851, 5.43, -34.405, 14.975], [-13.712, 5.43, -29.966, 15.731], [-4.825, 5.43, -35.939, 15.557], [-0.122, 5.43, -30.959, 8.304], [-24.186, 5.43, -32.686, 10.45], [-4.853, 5.43, -31.676, 14.875], [-9.108, 5.43, -31.691, 13.732], [-39.621, 5.43, -34.972, 7.131], [-34.709, 5.43, -33.902, 9.371], [33.752, 5.43, -29.482, 6.733], [30.973, 5.43, -32.206, 14.072], [26.584, 5.43, -31.309, 9.145], [-32.909, 5.43, -30.553, 8.441], [42.852, 5.43, -30.095, 14.926], [40.137, 5.43, -29.363, 6.653], [0.746, 5.43, -35.544, 12.669], [25.91, 5.43, -29.532, 8.574], [-14.204, 5.43, -35.482, 6.251], [24.96, 5.43, -30.622, 11.817], [-13.529, 5.43, -30.559, 14.317], [-45.615, 5.43, -31.418, 7.418], [-30.469, 5.43, -29.763, 12.878], [13.457, 5.43, -30.778, 7.34], [45.012, 5.43, -31.394, 10.824], [26.254, 5.43, -32.867, 10.715], [-13.595, 5.43, -30.044, 7.385], [38.136, 5.43, -29.167, 7.226], [2.376, 5.43, -35.84, 12.108], [-50.094, 5.43, -33.265, 7.379], [-18.937, 5.43, -29.648, 12.14], [28.514, 5.43, -32.798, 14.444], [-42.329, 5.43, -29.211, 6.319], [-33.696, -0.19, -5.01, 9.177], [-30.592, -0.19, -13.884, 6.595], [-30.66, -0.19, -5.832, 6.933], [37.079, -0.19, -16.615, 6.107], [-29.895, -0.19, -16.223, 5.887], [38.675, -0.19, -4.814, 5.167], [-33.017, -0.19, -9.305, 10.146], [35.848, -0.19, -3.224, 9.244], [38.294, -0.19, -7.709, 7.35], [-33.191, -0.19, -9.689, 8.432], [-31.784, -0.19, -5.875, 5.372], [39.44, -0.19, -6.656, 6.38], [37.339, -0.19, -10.307, 9.542], [-33.808, -0.19, -11.259, 9.898], [-32.834, -0.19, -6.888, 6.834], [-33.479, -0.19, -10.257, 7.482]],streetFirst=51.35,streetEnd=73.25
function distanceAt(t){
 if(t>=73.25)return 498.375+lakeside(t)
 if(t<46.5)return 9*t
 if(t>=50.5)return 441.5+2.5*(t-50.5)
 let u=(t-46.5)/4
 return 418.5+36*u-26*u*u*u*(1-u*.5)
}
const courtNames=[]
async function loadCourt(){
 const inflate=async str=>new Uint8Array(await new Response(new Blob([decodeAerwynModel(str)]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())
 const [u,ao]=await Promise.all([inflate("blob7"),inflate("blob8")])
 const d=new DataView(u.buffer)
 let p=0,q=0
 while(p<u.length){
  const k=d.getUint32(p,true),n=d.getUint32(p+4,true),s=d.getUint32(p+8,true),r=d.getUint32(p+12,true)
  p+=16
  const v=new Float32Array(n*12),i=new Uint32Array(s)
  for(let j=0;j<n;j++){
   const o=12*j
   v[o]=d.getInt16(p+j*2,true)/r;v[o+1]=d.getInt16(p+4*n+j*2,true)/r;v[o+2]=d.getInt16(p+2*n+j*2,true)/r
   v[o+6]=ao[q++]/32
   for(let l=0;l<3;l++)v[o+8+l]=pow(u[p+(6+l)*n+j]/255,2.2)
   v[o+11]=u[p+9*n+j]
  }
  p+=10*n
  for(let j=0,b=0;j<s;j++,p+=4)i[j]=b+=d.getInt32(p,true)
  // The town mesh puts the snow lip flush with the paving. Keep the
  // walkable brown surface and recess only the snow edge into the stone.
  if(k===4||k===7){
   const decks=k===4?[-5.65]:[-4,-8,-11]
   for(let j=0;j<v.length;j+=12){
    if(v[j+11]===66&&decks.some(y=>Math.abs(v[j+1]-y)<.0001))v[j+1]-=.065
   }
  }
  batches["court"+k]={v,i}
  if(k!==8)courtNames.push("court"+k)
 }
}

async function unpackGuild(){
 const raw=await new Response(new Blob([decodeAerwynModel("blob9")]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const d=new DataView(raw),u=new Uint8Array(raw)
 let p=0
 while(p<raw.byteLength){
  let k=d.getUint32(p,true),n=d.getUint32(p+4,true),m=d.getUint32(p+8,true);p+=12
  const v=new Float32Array(n*5),rgba=new Uint8Array(v.buffer),i=new Uint32Array(m)
  let lo=1e3,hi=-lo
  for(let j=0;j<n;j++){
   const a=j*5,x=v[a]=d.getInt16(p+j*2,true)*.002
   v[a+1]=d.getInt16(p+4*n+j*2,true)*.002
   v[a+2]=-d.getInt16(p+2*n+j*2,true)*.002
   v[a+3]=u[p+10*n+j]/19
   for(let b=0;b<3;b++)rgba[a*4+16+b]=u[p+n*(6+b)+j]
   rgba[a*4+19]=100+u[p+n*9+j]
   lo=min(lo,x);hi=max(hi,x)
  }
  p+=n*11
  for(let j=0,last=0;j<m;j++,p+=4)i[j]=last+=d.getInt32(p,true)
  let name='district'+k
  const parts=divide(v,i,5,4,5,6)
  batches[name]={v,i,compact:true}
  guild.push([name,k,lo,hi,parts])
 }
}


function relative(t){return new M().makeTranslation(0,0,1.49).multiply(route(distanceAt(t)).invert())}
function bellwick(){
 const raw=modelBytes('bells'),d=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 let q=0
 for(let j=0;j<14;j++){
  const n=d.getUint32(q,true),l=d.getUint32(q+4,true);q+=8
  const v=new Float32Array(n*12),i=new Uint32Array(l)
  for(let u=0;u<n;u++,q+=10){
   for(let k=0;k<3;k++){v[12*u+k]=d.getInt16(q+2*k,true)*.001;v[12*u+8+k]=pow(raw[q+6+k]/255,2.2)}
   v[12*u+11]=raw[q+9]
  }
  for(let k=0;k<l;k++,q+=2)i[k]=d.getUint16(q,true)
  batches['bell'+j]={v,i}
 }
}
const az=.61,cx=108+55*sin(az),cy=-3.8,cz=-100+55*cos(az),elara=[]
function parish(x,z){return [(x-cx)*cos(az)-(z-cz)*sin(az),(x-cx)*sin(az)+(z-cz)*cos(az)]}
async function loadParish(){
 const payload=decodeAerwynModel("blob10")
 const bytes=await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const d=new DataView(bytes),u=new Uint8Array(bytes)
 let q=0
 while(q<bytes.byteLength){
  let k=d.getUint32(q,true),n=d.getUint32(q+4,true),m=d.getUint32(q+8,true);q+=12
  const v=new Float32Array(n*12),i=new Uint32Array(m)
  for(let j=0;j<n;j++){
   let a=j*12
   v[a]=d.getInt16(q+2*j,true)/400
   v[a+1]=d.getInt16(q+4*n+2*j,true)/400
   v[a+2]=-d.getInt16(q+2*n+2*j,true)/400
   v[a+6]=u[q+10*n+j]/30
   for(let l=0;l<3;l++)v[a+8+l]=pow(u[q+(6+l)*n+j]/255,2.2)
   v[a+11]=60+u[q+9*n+j]
  }
  q+=11*n
  for(let a=0,last=0;a<m;a++,q+=4)i[a]=last+=d.getInt32(q,true)
  // Smooth only terrain/snowdrifts, preserving the cut edges of masonry.
  if(k===42||k===78){
   for(let j=0;j<i.length;j+=3){
    const a=i[j]*12,b=i[j+1]*12,c=i[j+2]*12
    if(v[a+11]!==64)continue
    const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],X=v[c]-v[a],Y=v[c+1]-v[a+1],Z=v[c+2]-v[a+2]
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X
    for(let q=j;q<j+3;q++){const r=i[q]*12;v[r+3]+=nx;v[r+4]+=ny;v[r+5]+=nz}
   }
   for(let j=0;j<v.length;j+=12){
    const d=Math.sqrt(v[j+3]**2+v[j+4]**2+v[j+5]**2)
    if(d>1e-7){v[j+3]/=d;v[j+4]/=d;v[j+5]/=d}
   }
  }
  let key='Elara'+k;batches[key]={v,i};elara.push(key)
 }
}

function valley(){
 bellwick();bridge();rollingStock();seed=19077
 const smooth=t=>{t=max(0,min(t,1));return t*t*(3-2*t)}
 const polar=(a,r)=>[turn+r*sin(a),-R+r*cos(a)]
 const terrain=(x,z)=>{
  let r=Math.hypot(x-turn,z+R),s=sin(.1*x)*cos(.115*z)+.54*sin(x*.294-z*.22)+.33*cos(.48*z+x*.321)
  let town=-19.25+13*smooth((85-r)/54)+3.2*sin(x*.095+z*.044)+1.4*s
  let mountain= -17+min(51,max(0,-z-195)*.31)+12*sin(z*.045+x*.047)+5*cos(z*.121+x*.055)+4*s
  let y=town+(mountain-town)*smooth((-z-188)/58)
  y+=smooth((100-x)/60)*smooth((-z-139)/30)*23
  if(x<108&&z>-152)y=min(y,-12)
  const [dx,dz]=parish(x,z)
  const e=max((-dx-30)/6,(dx-39)/7,(dz-18)/8,(-dz-28)/7,abs(dx)>15?(-dz-8)/8:-1)
  const a=x-170.72,b=z+105.93,u=a*cos(1.665)-b*sin(1.665),v=a*sin(1.665)+b*cos(1.665)
  let depth=smooth(min((34-abs(u))/8,(v+21)/8,(30-v)/9))
  return min(y-smooth(1-e)*16,5-depth*20.2)
 }
 batch='hills'
 mesh(grid(238,238,(u,v)=>{let x=-155+422*u,z=22-400*v;return [x,terrain(x,z),z]}),snow)
 // The forest floor breaks into a steep, irregular rock face at the first pier.
 mesh(grid(96,92,(u,v)=>{let z=-150*u,x=108+v*(11+4*cos(z*.23)+sin(.84*z))
  return [x,woodEdge(108,1.49-z)-v*v*39+sin(z*.51+14*v)*v*3,z]}),snow)
 finish(batch)
 batch='terrace'
 const wall=0x2a937964,cap=0x2bdbc7a9,roof=0x2934354f,bronze=0x2fd29241
 function home(id,x,z,y,a,k,h,rad){
  let m=new M().makeRotationY(a).scale(V(k,h,k)).setPosition(x,y,z)
  homes.push(['bell'+id,m,rad,x,y,z]);blocks.push([x,z,rad])
  local(x,y,z,()=>{
   if(id<12){
    let w=8.56*k
    box(wall,0,-3.7,0,w,7.28,7.77*k)
    box(cap,0,-.32,0,w+.12,.293,8.12*k)
    let b=id%3?6.54:9.54
    // A tiny breathing chimney above each ridge
    let v=batches['bell'+id].v,top=0,px=0
    for(let i=0;i<v.length;i+=12)if(v[i+11]===44&&Math.abs(v[i+2]+1.5)<.35&&v[i+1]>top){top=v[i+1];px=v[i]}
    if(rand()<.43&&top>9)chimneys.push(V(px,top,-1.5).applyMatrix4(m).toArray())
    if([3,4,8,11].includes(id)){
     const t=(b+.76)*h,u=-4.743*k,v=-.4*k
     box(0x2c442117,u,t,v,.15,2.42*h,2.57*k)
     box(0x2eaa6623,u-.11,t,v,.08,1.989*h,1.99*k)
     for(let j of [-1,0,1]){
      box(0x2c46271b,u-.15,t+j*.51*h,v,.124,.095,2.11*k)
      box(0x2c46271b,u-.15,t,v+j*.54*k,.13,2.12*h,.091)
     }
     for(let j of sides){
      box(0x2c46271b,u-.095,t,v+j*1.95*k,.167,3.461*h,.176)
      box(0x2c46271b,u-.095,t+1.732*j*h,v,.167,.182,4.23*k)
      box(0xc174838,u-.157,t,v+j*1.532*k,.2,2.13*h,.51*k)
     }
     box(snow,u-.218,t-1.2*h,v,.481,.158,2.82*k)
     box(0x2c412312,u-.08,t+2.028*h,v,.171,1.21*h,.158)


     for(let side of sides){
      const u=-2.76*k,v=(-.4+side*2.17)*k,t=(b+.923)*h
      box(0x2c583127,u,t,v,2.33*k,2.66*h,.111)
      box(0x2daed4ed,u,t,v+side*.086,1.879*k,2.323*h,.109)
      for(let i of [-1,0,1])box(cap,u,t+i*.552*h,v+side*.156,1.939*k,.068,.063)
      box(cap,u,t,v+side*.162,.109,2.3*h,.058)
      box(snow,u,t-1.174*h,v+side*.169,2.63*k,.167,.40)
     }
    }
    if(z> -183&&x>111){
     for(let j of sides)box(snow,j*4.38*k,b*h+.13,0,.38,.15,8.14*k)
     for(let j=-10;j<=10;j++){
      let t=j*.39,dy=3.35-.53*abs(sin(t*PI/4))
      ball(j%4?lit:0x7ff4b21,k*t,h*dy,k*4.73,.073,.09,.073,5)
      if(!(j%2))ball(0xc174633,k*t,h*dy+.14,k*4.68,.32,.19,.179,5)
     }
    }
   }else{
    let w=id===12?25*k:12*k
    box(wall,0,-5,0,w,9.9,w+4)
    box(cap,0,-.27,0,w+.5,.48,w+4.5)
    box(snow,0,-.064,0,w+.4,.137,w+4.4)
    for(let j=-4;j<=4;j++){
     let l=j*w*.11
     box(cap,l,-3.35,w*.5+2,.47,6.6,.64)
     cyl(coal,l,.396,w*.5+2,.069,1.04,.048,6)
     ball(lit,l,1.011,w*.5+2,.142,.23,.142,7)
    }
   }
  },a)
 }
 const origin=new M().makeRotationY(az).setPosition(cx,cy,cz)
 for(const part of elara){
  homes.push([part,origin,41,cx,cy-33,cz])
 }
 for(const [u,v,r] of [[0,0,14],[0,-14,13],[0,-23,11],[0,11,10],[-15,8,9],[-26,2,8],[15,5,8],[26,3,9],[36,-5,7],[18,-6,7],[-18,-6,7]]){
  const p=V(u,0,v).applyMatrix4(origin);blocks.push([p.x,p.z,r])
 }
 const [tx,tz]=polar(1.665,63)
 const court=new M().makeRotationY(1.665).setPosition(tx,-8.8,tz)
 function district(x,z,margin=0){
  let u=(x-tx)*cos(1.665)-(z-tz)*sin(1.665),v=(x-tx)*sin(1.665)+(z-tz)*cos(1.665)
  return u>-26-margin&&u<35+margin&&v> -25-margin&&v<25+margin
 }
 for(const name of courtNames)homes.push([name,court,34,tx,-35,tz])
 
 function lot(x,z,a,m=1){if(district(x,z,5)||x>114&&z< -70&&z> -169)return
  const [dx,dz]=parish(x,z);if(dx>-39&&dx<49&&dz>-35&&dz<27)return
  if(blocks.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+5.72*m))return
  let k=m*(.835+rand()*.23),h=m*(.79+rand()*.39)
  let y=terrain(x,z)+.87
  let id=floor(rand()*12)
  home(id,x,z,y,a+.245*(rand()-.5),k,h,5.57*k)
 }
 for(let [r,off] of [[79,.09],[63,.18],[45,.06],[28,.25],[15,.74]]){
  for(let a=off;a<2.96;a+=(11.35+rand()*1.71)/r){
   let [x,z]=polar(a,r+rand()*3.6)
   if(x<118&&z>-147||r>70&&a<.765&&a>.273||rand()<.126)continue
   lot(x,z,a,.99)
  }
 }
 for(let j=0;j<9;j++)for(let i=0;i<10;i++){
  let x=1+i*11.78+rand()*5,z=-163-j*12.4+rand()*4
  if(x>95&&z< -182||x<115&&z<-199||x>115&&z< -193||rand()<.27)continue
  lot(x,z,.5+rand()*.71,.88)
 }
 for(let i=0;i<48;i++){
  let x=77-rand()*107,z=-209-rand()*68
  lot(x,z,.95,.84)
 }
 // Landmark spires on a second, much more distant ridge
 function turret(x,z,h,r){
  let y=terrain(x,z)
  local(x,y,z,()=>{
   cyl(wall,0,h*.5-2,0,r,h+4,r*.93,12)
   for(let t of [.48,.77,.97,1])cyl(cap,0,h*t,0,r*1.09,.39,r*1.12,12)
   for(let i=0;i<12;i++)local(0,0,0,()=>{
    box(coal,0,h*.869,r*.922,.34*r,h*.135,.19)
    box(lit,0,h*.869,r*.961,.185*r,h*.105,.11)
   },TAU*i/12)
   cyl(roof,0,h*1.238,0,r*1.15,h*.49,.046,12)
   for(let j=0;j<12;j++)rod(snow,[1.13*r*cos(j*PI/6),h,1.13*r*sin(j*PI/6)],[0,h*1.48,0],.13,.021,5)
   ball(bronze,0,h*1.495,0,.333)
   cyl(bronze,0,h*1.53,0,.081,h*.12,.016,6)
  })
 }
 for(let a of [[68,-181,19,2.41],[62,-185,26,3.131],[52,-190,16,2.77],[35,-250,23,3.2],[29,-249,16,2.64],[-22,-203,19,3.23]])turret(...a)
 // Parapet and narrow glazed lamps, low enough to keep the view clear
 for(let i=0;i<=30;i++){
  let save=base;base=route(turn+i*8.5)
  local(0,-.72,-2.39,()=>{
   box(wall,0,.24,0,.481,.652,.471)
   box(snow,0,.589,0,.569,.089,.552)
   if(i%5===3){
    base.multiply(new M().makeTranslation(0,.246,0).scale(V(.686,.552,.686)))
    cyl(coal,0,1.22,0,.057,1.68,.04,8)
    for(let h of [.674,.759,1.781,1.864])cyl(old,0,h,0,.082,.051,.088,8)
    cyl(coal,0,1.945,0,.083,.113,.176,6)
    cyl(lit,0,2.176,0,.131,.348,.185,6)
    cyl(coal,0,2.427,0,.231,.167,.058,6)
    cyl(snow,0,2.475,0,.213,.137,.048,6)
    ball(old,0,2.585,0,.053,.07,.053,7)
    for(let j=0;j<6;j++)rod(coal,[.142*cos(j*PI/3),1.98,.142*sin(j*PI/3)],[.185*cos(j*PI/3),2.376,.185*sin(j*PI/3)],.014,.016,5)
   }
  });base=save
 }
  function wreath(x,y,z,r){
  ring(0xc164337,x,y,z,r,.154*r,true,22)
  for(let j=0;j<20;j++){
   let a=j*TAU/20
   ball(j%3===0?0xcb52031:lit,x+r*cos(a),y+r*sin(a),z+.164*r,.092*r,.1*r,.09*r,5)
  }
  for(let i of sides)ball(0xcb71e2c,x+.26*i*r,y+.9*r,z+.19*r,.306*r,.175*r,.156*r,7,.243*i)
 }
 function arch(x,y,z,r,h,fill){
  box(fill,x,y+h*.5,z,r*2,h,.22)
  rod(fill,[x,y+h,z-.108],[x,y+h,z+.108],r,r,28)
  for(let i of sides){
   box(cap,x+i*r,y+.5*h,z+.14,.24,h,.3)
   box(cap,x+i*r,y+h,z+.14,.397,.34,.426)
  }
  for(let j=0;j<=16;j++){
   let a=(j+.5)*PI/17
   box(j===8?bronze:cap,x+(r+.02)*cos(a),y+h+(r+.02)*sin(a),z+.134,j===8?.411:.27,.18*r,.34,0,0,0,a)
  }
 }
 function festival(x,y,z,w,sag){
  let n=Math.ceil(w*3.3)
  for(let j=0;j<=n;j++){
   let a=j/n,b=y-sag*sin(a*PI),u=x+w*(a-.5)
   ball(0xc133d27,u,b,z,.255,.177,.181,5)
   ball(j%4?lit:0xcc51f31,u,b-.104,z+.132,.068,.091,.069,5)
  }
  wreath(x,y-sag-.187,z+.112,.436)
 }
 // Each pier descends into the gorge, including the tangent beyond the last bend.
 for(let j=0;j<20;j++){
  const save=base;base=route(turn+j*17)
  box(0x2a463530,0,-22.1,0,3.9,14.8,4.78)
  for(let n=0;n<9;n++){
   box(0x2a665952,0,-16.34-n*.79,0,3.98+n*.041,.759,4.93+n*.027)
  }
  box(0x2a57493f,0,-19.95,0,4.48,.46,5.31)
  box(snow,0,-19.69,0,4.52,.089,5.34)
  box(0x2a604d40,0,-15.84,0,4.12,.82,4.96)
  if(j>=15){
   box(wall,8.5,-1.672,0,17.01,1.35,4.87)
   box(snow,8.5,-.998,0,17,.158,4.88)
   if(j<17){
    for(let n=0;n<30;n++){
     let x=(n+.5)*17/30,d=Math.max(.01,6.49**2-(x-8.5)**2)
     let depth=7.1-Math.sqrt(d)
     box(0x2a635449,x,-2.32-depth*.5,0,.579,depth,4.423)
    }
    for(let n=0;n<29;n++){
     let a=(n+.5)*PI/29
     box(0x2a937d69,8.5+6.61*cos(a),-9.41+6.61*sin(a),0,.624,.694,4.79,0,0,0,a)
    }
   }
   box(wall,0,-8.5,0,4.21,14.4,4.48)
  }
  base=save
 }
 // Extended approach to the tunnel
 const prev=base;base=route(403)
 local(0,0,0,()=>{
  box(wall,0,-12.71,-15,23,22.8,30)
  for(let i of sides)box(wall,i*7.41,3.451,-16,7.46,10.28,32)
  box(wall,0,7.432,-16,11,2.236,32)
  
  for(let j=0;j<23;j++){
   let a=(j+.5)*PI/23
   box(cap,3.837*cos(a),2.546+3.837*sin(a),.12,.68,.531,.66,0,0,0,a)
  }
  for(let j of sides)box(cap,3.84*j,.65,.122,.66,3.87,.68)
  for(let i of sides){
   cyl(wall,7*i,1,0,2.49,23,2.18,12)
   cyl(cap,7*i,12.42,0,2.63,.72,2.61,12)
   cyl(roof,7*i,16.77,0,2.8,8.33,.06,12)
   ball(bronze,7*i,21,0,.253)
   for(let j=-2;j<=2;j++)box(lit,7*i+j*.69,10.49,2.15-.101*j*j,.212,2.049,.22)
  }
  box(cap,0,8.42,0,11,.61,.91)
  box(snow,0,8.812,0,11,.22,1.06)
  star(bronze,0,7.077,.468,.817,8,.34,.081)
 },PI/2+PI)
 base=prev

 finish(batch)
 let rows=Array.from({length:7},()=>[])
 for(let i=0;i<2620;i++){
  let x=-126+rand()*329,z=-18-rand()*332
  if(x<110&&z>-151||x>105&&z<-198&&z> -219)continue
  let r=Math.hypot(x-turn,z+R)
  if(r>91&&z>-212||district(x,z,.8))continue
  if(z<-184&&x>100&&x<170||blocks.some(([u,v,b])=>Math.hypot(x-u,z-v)<b+1.22))continue
  const [dx,dz]=parish(x,z);if(dx>-35&&dx<43&&dz>-32&&dz<22)continue
  let h=r>110?6+rand()*18:2+rand()*10
  rows[(r>95?3:5)+i%2].push(x,terrain(x,z)-h*.047,z,h)
 }
 for(let j=0;j<164;j++){
  let x=93+rand()*102,z=-204-rand()*34
  if(Math.abs((x-164)*.558-(z+183)*.83)<11.5)continue
  rows[3+j%2].push(x,terrain(x,z)-.6,z,14+rand()*14)
 }
 for(const [u,v,h,y] of [[-9,6,5,-3.5],[10,5,5,-3.4],[-6,9,4,-4],[6,9,3.6,-4],[-20,-4,15,-6],[13,-11,12,-4.7],[20,-9,14,-4.8],[26,-10,17,-4.7],[31,-8,11,-4.8],[-14,-7,13,-4.4],[-23,-6,11,-6.5],[9,14,6,-6],[-14,16,8,-6.3],[23,14,8,-5.6],[32,11,10,-6]]){
  let pt=V(u,y,v).applyMatrix4(origin);rows[4].push(pt.x,pt.y,pt.z,h)
 }
 for(let [x,z,h,y] of [[-23,10,9,-5.62],[-10,10,6,-5.6],[10,9,5,-5.6],[22,10,8,-5.6],[-8,24,12,-13],[8,23,11,-12],[-21,-12,14,-9],[19,-15,14,-8],[26,6,14,-11],[30,2,17,-11],[26,19,11,-12],[33,15,16,-13],[29,21,13,-14],[35,13,15,-13],[-13,-12,11,-9],[14,-11,11,-9]]){
   const pt=V(x,y,z).applyMatrix4(court);rows[x>24?5:2].push(pt.x,pt.y,pt.z,h)
  }
  for(let j=0;j<72;j++){
   let x=122+rand()*62,z=-174-rand()*20
   if(Math.hypot(x-turn,z+100)>90||district(x,z,2)||z< -177)continue
   rows[5].push(x,terrain(x,z)-.43,z,9+rand()*8)
  }
  for(let j=0;j<195;j++){
   let x=120+rand()*78,z=-199-rand()*28
   if(Math.abs((x-164)*.558-(z+183)*.83)<11.5||Math.hypot(x-turn,z+R)<107)continue
   rows[3].push(x,terrain(x,z)-.8,z,11+rand()*15)
  }
  for(let j=0;j<7;j++)batches['pine'+j].hill=new Float32Array(rows[j])
}
function bridge(){blenderMesh('span')}
function rollingStock(){blenderMesh('engine');blenderMesh('saloon')}
function blenderMesh(key){
 const raw=modelBytes(key),dv=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 const n=raw.length/26*3
 if(!Number.isInteger(n))throw Error('模型数据不完整')
 const v=new Float32Array(n*12),ind=new Uint32Array(n)
 for(let i=0,q=0;i<raw.length;i+=26){
  const pts=[0,6,12].map(k=>V(...[0,2,4].map(a=>dv.getInt16(i+k+a,true)/1800)))
  const normal=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize()
  const rgb=[19,20,21].map(a=>pow(raw[i+a]/255,2.2))
  for(const p of pts){
   p.toArray(v,q*12);normal.toArray(v,q*12+3)
   v.set([dv.getInt16(i+22,true)/1000,dv.getInt16(i+24,true)/1000,...rgb,raw[i+18]],q*12+6)
   ind[q]=q;q++
  }
 }
 batches[key]={v,i:ind}
}


const lakeTrees=Array.from({length:7},()=>[]),finalTime=139.25
function lakeside(t){
 let u=min(66,max(0,t-73.25))
 return u<10?2.5*u+.375*u*u:u<48?62.5+10*(u-10):532.5-(66-u)**2*10/36
}
function lakeRoute(s){
 let a=min(PI/2,max(0,s-263)/125)
 return new M().makeRotationY(a).setPosition(min(263,s)+125*sin(a),0,125*(cos(a)-1)-max(0,s-263-125*PI/2))
}
async function loadCampus(){
 const expand=async s=>new Uint8Array(await new Response(new Blob([decodeAerwynModel(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 const [a,b,c]=await Promise.all([expand('blob11'),expand('blob12'),expand('blob13')])
 const [,n,m,r]=new Uint32Array(a.buffer,0,4),p=new Int16Array(a.buffer,16,n*3),uv=new Uint16Array(b.buffer),cols=16+6*n
 const v=new Float32Array(n*12),i=new Uint32Array(a.buffer,16+n*10,m).slice(),linear=Float32Array.from({length:256},(_,j)=>pow(j/255,2.2))
 for(let j=0,k=0;j<n;j++,k+=12){
  v[k]=p[j]/r;v[k+1]=p[j+2*n]/r;v[k+2]=p[j+n]/r;v[k+3]=c[j]/21
  v[k+6]=uv[j]/16384;v[k+7]=uv[j+n]/16384
  for(let l=0;l<3;l++)v[k+8+l]=linear[a[cols+j+n*l]]
  v[k+11]=150+a[cols+j+n*3]
 }
 for(let j=1;j<m;j++)i[j]+=i[j-1]
 batches.academy={v,i}
}
function buildLake(){
 const jade=0xc022403c,brass=0xc1d2964c,snow=0xc2f3eef1,stone=0xc39b8978,rock=0xc4696368,timber=0xc5693721,lit=0xc6ffb253,glass=0xc74e777e,slate=0xc8444657
 const start=k=>{batch=k},end=()=>finish(batch)
 const tree=(x,y,z,h,i)=>lakeTrees[i].push(x,y,z,h)
 const arch=(x,y,z,r,w,m,h=1,n=16)=>mesh(grid(n,1,(u,v)=>[x+(r+v*w)*cos(u*PI),y+h*(r+v*w)*sin(u*PI),z]),m)
 function lamp(x,y,z,s){
  cyl(jade,x,y+.39*s,z,.065*s,.42*s,.047*s,8)
  cyl(brass,x,y+.21*s,z,.205*s,.15*s,.073*s,8)
  cyl(lit,x,y,z,.103*s,.32*s,.175*s,8)
  cyl(brass,x,y-.18*s,z,.069*s,.083*s,.132*s,8)
  for(let i=0;i<6;i++){
   let a=i*PI/3;rod(jade,[x+.104*s*sin(a),y-.16*s,z+.104*s*cos(a)],[x+.177*s*sin(a),y+.16*s,z+.177*s*cos(a)],.011*s,.012*s,4)
  }
 }
 function glowing(x,y,z,w,h){
  box(timber,x,y,z,w+.24,h+.23,.15)
  box(lit,x,y,z+.08,w,h,.04)
  for(let u of [-.25,0,.25])box(jade,x+w*u,y,z+.12,.046,h,.06)
  for(let u of [-.24,.21])box(jade,x,y+h*u,z+.12,w,.044,.06)
  box(stone,x,y-h*.5-.11,z,w+.53,.21,.46);box(snow,x,y-h*.5+.013,z+.12,w+.58,.06,.35)
 }
 start('water');box(0xd0ffffff,227,-6.85,-188,1170,.1,1050);end()
 start('shore')
 const land=(x,d)=>-1.42+(.25+min(1,d*.057))*(sin(x*.41+d*.2)*.45+sin(x*1.32-d*.73)*.16+cos(d*.4)*.77)+d*.177+.00052*d*d+3*sin(.074*x)*min(1,d*.1)-max(0,1-abs(x-88-d*.132)/24)*(.42*d+12)-max(0,x-172+d*.25)*.513-max(0,d-81)*1.51-max(0,24-x)*1.25
 mesh(grid(211,92,(u,v)=>{let x=-18+u*255,d=115*(1-v);return [x,max(-12,land(x,d)),-2.47-d]}),snow)
 for(let j=0;j<535;j++){
  const d=rand()**1.6*105+3,x=rand()*221,y=land(x,d)
  if(y< -1.5||x<82&&x>49&&d<29||abs(x-88-d*.18)<9)continue
  tree(x,y-.6,-2.47-d,5+rand()*14,d>38?6:d<10?2:5)
 }
 for(let j=0;j<109;j++){
  let d=rand()*80,x=88+d*.132+(6+rand()*9)*(j%2?1:-1),y=max(-7.1,land(x,d)),r=.6+rand()*1.6
  mesh(new T.DodecahedronGeometry(1,0).scale(r,r*1.2,r),rock,x,y-.78,-2.47-d,rand(),rand())
  ball(snow,x,y+r*.76,-2.47-d,r*.8,.44,r*.7,7)
 }
 for(let j=0;j<182;j++){
   let a=rand()*TAU,x=cos(a)*(59+rand()*6),z=sin(a)*(50+rand()*6)
   if(x>47&&abs(z+7)<11)continue
   tree(272+x,-6.88,-191+z,7+rand()*10,3)
 }
 end()
 start('gate')
 local(68,0,-24,()=>{
  box(stone,0,-4,0,15,9,12)
  for(let k of sides){
   box(stone,k*5.25,4,0,4.5,8,11)
   glowing(k*5.25,5.6,5.56,1.44,2.6)
   lamp(k*3.76,3.12,6.12,2.62)
  }
  box(stone,0,9.57,0,15,5.2,11)
  for(let i=0;i<20;i++){
   let a=PI*(i+.5)/20
   box(stone,3.43*cos(a),3.42+3.43*sin(a),5.3,.97,.61,2,0,0,0,a)
  }
  for(let x of [-5,0,5])box(timber,x,9.86,5.755,2.75,2.89,.55)
  for(let k of sides){
   box(slate,0,14.22,k*3.07,16,.55,8.71,0,0,k*.772)
   box(snow,0,14.54,k*3.38,16.07,.27,8.78,0,0,k*.772)
  }
  box(stone,-4,16,0,1.4,5,1.5);box(snow,-4,18.66,0,1.65,.36,1.73)
  box(stone,0,-3.59,9.86,6,8.27,9.4)
  for(let x of [-5.51,0,5.51]){
   box(timber,x,9.96,5.692,.193,3.83,.211)
   for(let k of sides)box(timber,x+k*1.36,10.1,5.731,.125,4.51,.163,0,0,0,k*.656)
   glowing(x,9.91,6.04,2.13,2.51)
  }
  for(let k of sides)box(timber,0,10+k*1.842,5.84,15.61,.166,.21)
  for(let j=0;j<13;j++){
   let a=PI*j/12
   box(0xcd887e73,3.57*cos(a),3.19+3.57*sin(a),6.2,.98,.939,.67,0,0,0,a)
  }
  for(let k of sides){
   box(0xcd887e73,k*3.65,1.88,6.18,1.16,2.88,.63)
   for(let y of [.94,2.94,3.29])box(stone,k*3.68,y,6.19,1.38,.21,.87)
   lamp(k*2.84,2.967,8.71,1.68);cyl(jade,k*2.84,1.923,8.71,.094,1.84)
  }
  for(let k of sides){
   box(stone,2.72*k,.68,8.61,.47,.5,6.56);box(snow,2.72*k,.983,8.61,.56,.132,6.62)
   for(let j=0;j<5;j++)box(stone,k*7.21,1+j*2.39,5.53,1.16,2.08,.43)
   for(let y of [1.31,7.77,8.06,11.79])box(stone,k*5.31,y,5.7,4.46,.224,.52)
  }
 },.64)
 local(79.2,0,-10.35,()=>{
    cyl(stone,0,-3.91,0,3.12,6.65,1.65,12)
    cyl(snow,0,-.502,0,1.73,.246,1.74,16)
    for(let j=0;j<3;j++)cyl(jade,0,-.338+j*.124,0,.483-j*.066,.175,.459-j*.066)
    lamp(-1.13,1.36,.217,1.74);cyl(jade,-1.13,.289,.217,.084,1.74)
    for(let x of [0]){
  cyl(jade,x,1.08,0,.139,4.74,.091)
  for(let y of [0,1.6,3.1])cyl(brass,x,y,0,.17,.084)
  box(0xc5982017,x+.674,2.84,0,1.67,.32,.119)
  box(snow,x+.852,2.84,.069,.57,.32,.02)
  rod(jade,[x,2.84,.12],[x,2.84,-.21],.337)
  ball(0xc9ff2104,x,2.84,.162,.205,.205,.091);lamp(x,3.65,0,1)
 }
 },.296)
 end()
 const prev=base
 start('causeway')
 for(let s=-14;s<685;s+=2){
  base=lakeRoute(s)
  box(0xcd867970,0,-4.73,0,2.071,7.07,5.44)
  box(snow,0,-1.2,0,2.071,.245,5.48)
  if(s<511){
   box(0xcd94877a,0,-.831,-2.6,2.07,.53,.35)
   box(snow,0,-.53,-2.6,2.07,.113,.41)
   if((s+2)%6===0){box(stone,0,-.68,-2.6,.57,.77,.59);box(snow,0,-.235,-2.6,.65,.132,.66,.052)}
  }
  for(let k of sides)box(jade,0,-.953,.78*k,2.021,.127,.089)
  for(let k=-1;k<=1;k++)box(timber,k*.667,-1.058,0,.223,.093,2.1)
 }
 base=prev;end()
 start('platform')
 local(388,0,-198.15046,()=>{
  box(stone,62,-4.36,-7,166,8.15,10.22)
  box(0xca897567,62,-.23,-7,166,.111,10.22)
  box(brass,62,-.17,-2.27,166,.017,.073)
  for(let j=0;j<21;j++){
   let x=-20+j*8
   for(let z of [-11.1,-3.1]){
    box(stone,x,.123,z,.53,.59,.53)
    cyl(jade,x,2.31,z,.161,4.26,.097,10)
    for(let y of [.44,.57,3.69,3.88,4.13])cyl(brass,x,y,z,.19,.077,.19,10)
    if(j<20)box(jade,x+4,4.31,z,8.05,.261,.21)
    if(j<20)box(brass,x+4,4.39,z,8.05,.044,.23)
    for(let side of sides){
     let pts=Array.from({length:10},(_,i)=>[x+side*(1.3-1.3*cos(i*.172)),2.904+1.3*sin(i*.172),z])
     path(jade,pts,.06,10)
     if(abs(x)<17){
      ring(brass,x+side*.465,3.753,z+.03,.301,.028,true,20)
      star(brass,x+side*.465,3.753,z+.03,.234,8,.3,.041)
     }
    }
    if(z< -10||abs(x)>4)lamp(x,3.12,z+.31,1.59)
   }
   local(x,4.33,-7.1,()=>arch(0,0,0,4.01,.178,jade,.624,32),PI/2)
   if(j<20)for(let i=0;i<4;i++)local(x+2*i,4.33,-7.1,()=>arch(0,0,0,4.059,.071,brass,.624,32),PI/2)
  }
  for(let i=0;i<=16;i++)box(jade,60,4.33+2.57*sin(i*PI/16),-7.1+4.14*cos(i*PI/16),160,.071,.072)
  mesh(grid(1,48,(u,v)=>[-20+u*160,4.33+2.61*sin(v*PI),-7.1+4.19*cos(v*PI)]),glass)
  for(let k of [-20,140])local(k,4.33,-7.1,()=>{
   arch(0,0,0,4,.33,jade,.624,32)
   for(let i=1;i<16;i++)rod(brass,[0,0,0],[4*cos(i*PI/16),2.5*sin(i*PI/16),0],.065)
   box(jade,0,0,0,8,.32,.32)
  },PI/2)
  stationDetails()
 },PI/2)
 end()
 function stationDetails(){  // A recessed, lantern-lit landing meets the original east range.
  local(0,0,-53.3,()=>{
   box(stone,0,-4.3,-3.1,17,8,9)
   box(stone,0,5.33,-5.3,15,11.3,7.8)
   box(jade,0,3.34,-1.21,5.4,7.1,.38)
   for(let k of sides){
    glowing(k*1.24,2.28,-.99,2.19,4.31)
    glowing(k*5.44,5.46,-1.39,2.35,6.8)
    for(let i of [3.45,4.03,7.1]){
     box(stone,k*i,4.63,-.75,.51,9.66,1.54)
     for(let y of [.5,4.27,8.53])box(brass,k*i,y,-.75,.72,.166,1.69)
    }
    lamp(k*3.47,3.88,.318,3)
   }
   for(let i=0;i<4;i++)arch(0,4.51,-.46+.14*i,2.55+i*.235,.25,i%2?stone:brass,1.31,36)
   for(let j=1;j<12;j++)rod(brass,[0,4.48,-.41],[2.56*cos(j*PI/12),4.51+3.37*sin(j*PI/12),-.41],.059)
   star(lit,0,5.98,-.227,.86,8,.248,.064)
   for(let y of [9.91,10.27,10.68])box(stone,0,y,-4.76,16,.312,10.41)
   box(snow,0,10.92,-4.76,16.1,.182,10.61)
   cyl(slate,0,15.06,-5.26,8.14,8.73,.227,8)
   cyl(brass,0,20.46,-5.26,.128,2.15,.081);star(brass,0,21.66,-5.26,.697)
   for(let j=0;j<8;j++)rod(brass,[8.16*cos(j*PI/4),10.85,-5.26+8.16*sin(j*PI/4)],[0,19.62,-5.26],.077)
  })
  for(let j=0;j<7;j++){
   let z=-13.25-j*5.87
   box(stone,0,-4.12,z,5.43,7.71,.94)
   for(let k of sides)local(k*2.76,-4.5,z-2.935,()=>arch(0,0,0,2.46,.843,stone,1.11),PI/2)
  }

  for(let k of sides){
   box(jade,k*1.53,3.89,-5.05,.051,1.69,.056)
   box(jade,k*2.159,3.64,-5.05,.04,1.69,.05)
   lamp(k*2.159,2.59,-5.05,1.04)
   for(let x of [k*4,k*12])for(let z of [-3.1,-11.1]){
    for(let side of sides)for(let i=1;i<=7;i++){
     let a=PI*i/16
     rod(brass,[x+side*(1.3-1.3*cos(a)),2.904+1.3*sin(a),z],[x+side*(1.3-1.3*cos(a)),4.23,z],.015)
    }
   }
  }
  box(jade,0,2.94,-5.05,3.82,.623,.122,.051)
  box(brass,0,2.94,-4.984,3.802,.603,.01)
  mesh(new T.PlaneGeometry(3.779,.59),0xcbffffff,0,2.94,-4.974)
  ball(jade,0,3.195,-5.045,.424,.261,.063);star(brass,0,3.289,-4.94,.132,8,.296,.02)
  local(3.036,2.17,-5.54,()=>{
   rod(jade,[0,0,0],[0,2.6,0],.042)
   rod(jade,[0,0,-.158],[0,0,0],.493,.493,40)
   ring(brass,0,0,.01,.441,.051,true)
   rod(0xccfff0c3,[0,0,-.012],[0,0,.012],.427,.427,48)
   for(let i=0;i<60;i++){
    let a=i*PI/30;box(timber,.369*cos(a),.369*sin(a),.023,i%5?.025:.086,i%5?.008:.018,.015,0,0,0,a)
   }
   for(let a of [2.65,.94])rod(jade,[0,0,.047],[.285*cos(a),.285*sin(a),.047],.025,.012)
   ball(brass,0,0,.058,.044)
  },-.36)
  for(let k of sides){
   box(stone,0,-1.32,-34,5.6,2.23,44)
   for(let j=0;j<=10;j++){
    let z=-12.3-4*j
    box(stone,k*2.68,-4.29,z,.7,9.84,.75)
    box(snow,k*2.68,.69,z,.816,.127,.824)
    cyl(jade,k*2.68,1.16,z,.117,1.08,.062);lamp(k*2.68,1.96,z,1.74)
    for(let y of [.123,.92])box(jade,k*2.68,y,z-2,.1,.103,4.05)
    for(let i=1;i<=11;i++)box(jade,k*2.68,.43,z-i*.333,.039,1,.039)
   }
   box(stone,k<0?-12:74,.143,-11.93,k<0?18:142,.74,.49)
   box(snow,k<0?-12:74,.56,-11.93,k<0?18:142,.13,.61)
  }
  for(let x of [4.42,-10,14,26,42])local(x,0,-7.37,()=>{
   for(let i=0;i<6;i++){
    box(timber,0,.36,-.26+i*.095,2.41,.061,.078)
    box(timber,0,.45+i*.096,-.29-.023*i,2.41,.079,.051)
   }
   for(let k of sides){
    box(jade,k*.933,.18,-.19,.091,1.12,.087,0,0,-.32)
    box(jade,k*.933,.075,.223,.084,.52,.066)
    ring(jade,k*.933,.477,.04,.224,.026,true)
    box(brass,k*.933,.671,.02,.089,.038,.57)
   }
  },-.21)
  local(-2.76,0,-6.17,()=>{
   box(timber,0,.082,0,1.422,.119,.657,.04)
   for(let k of sides){
    for(let d of sides)rod(jade,[k*.591,-.032,d*.231],[k*.591,-.032,d*.29],.122)
    cyl(brass,k*.687,.741,0,.033,1.32)
    rod(brass,[k*.68,1.394,0],[k*.48,1.6,0],.034)
   }
   rod(brass,[-.481,1.6,0],[.481,1.6,0],.034)
   for(let j=0;j<3;j++)local(0,.326+.371*j,0,()=>{
    let w=1.27-j*.21
    box([0xc5582c1b,0xc59c5432,0xc57f3024][j],0,0,0,w,.354,.59,.041)
    for(let k of sides){
     box(brass,k*w*.33,0,0,.037,.369,.604,.009)
     box(brass,k*.153,.028,.297,.065,.109,.032,.008)
    }
    box(timber,0,.029,.342,.24,.041,.051,.014)
   },j*.122)
  },.245)
 }
}

function divide(v,i,stride,dx,dy,dz){
 const cells=new Map(),tags=new Uint16Array(i.length/3),ranges=[]
 for(let j=0;j<i.length;j+=3){
  const a=i[j]*stride,b=i[j+1]*stride,c=i[j+2]*stride
  const x=Math.floor((v[a]+v[b]+v[c])/(3*dx)),y=Math.floor((v[a+1]+v[b+1]+v[c+1])/(3*dy)),z=Math.floor((v[a+2]+v[b+2]+v[c+2])/(3*dz))
  const key=x*1048576+y*1024+z
  let r=cells.get(key)
  if(!r){r={key,id:ranges.length,n:0,lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]};cells.set(key,r);ranges.push(r)}
  tags[j/3]=r.id;r.n+=3
  for(let k=0;k<3;k++){
   r.lo[k]=Math.min(r.lo[k],v[a+k],v[b+k],v[c+k])
   r.hi[k]=Math.max(r.hi[k],v[a+k],v[b+k],v[c+k])
  }
 }
 const ordered=ranges.slice().sort((a,b)=>a.key-b.key)
 let end=0
 for(const r of ordered){r.p=r.start=end;end+=r.n}
 const out=new Uint32Array(end)
 for(let j=0;j<i.length;j+=3){
  const r=ranges[tags[j/3]]
  out[r.p++]=i[j];out[r.p++]=i[j+1];out[r.p++]=i[j+2]
 }
 i.set(out);return ordered
}
function hydrate(ranges){
 for(const r of ranges)r.bounds=new T.Box3(V(...r.lo),V(...r.hi))
 return ranges
}

self.onmessage=async e=>{
 try{
 parts=e.data;heights=new Int16Array(parts.blob6.buffer)
 await Promise.all([loadParish(),loadCourt()])
 make()
 const transfer=new Set()
 for(const [name,b] of Object.entries(batches)){
 if(name==='arcade')b.cells=divide(b.v,b.i,12,3,3,6)
 if(name==='room')b.cells=divide(b.v,b.i,12,.76,.68,.79)
 if(name==='alps')b.cells=divide(b.v,b.i,12,140,1e6,140)
 if(name==='bank')b.cells=divide(b.v,b.i,12,24,1e6,40)
 if(b.v.length/12<=65535)b.i=new Uint16Array(b.i)
 for(const a of Object.values(b))if(ArrayBuffer.isView(a))transfer.add(a.buffer)
 }
 self.postMessage({batches,homes:homes.map(([k,m,...args])=>[k,m.elements,...args]),chimneys,lakeTrees},[...transfer])
 }catch(e){self.postMessage({error:String(e)})}
}
