'use strict';
const T=THREE, $=id=>document.getElementById(id),C=$('world'),V=(...p)=>new T.Vector3(...p),pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp;
let seed=1717;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+rnd()*(b-a);
let engine;
try{engine=new T.WebGLRenderer({canvas:C,antialias:false,powerPreference:'high-performance'})}
catch(e){$('msg').textContent='请在开启硬件加速、支持 WebGL 的浏览器中打开';throw e}
engine.shadowMap.enabled=true;engine.shadowMap.autoUpdate=false;engine.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.16,500),clock=new T.Clock();
scene.fog=new T.FogExp2(0xffdfbc,.0024);
let time=0,paused=false,loaded=false;
const loader=new T.TextureLoader(),files={},get=async name=>{let a=await loader.loadAsync(window.files?.[name]||name);a.colorSpace=T.SRGBColorSpace;a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;files[name]=a;return a};
const M=(col,extra={})=>new T.MeshStandardMaterial({color:col,roughness:.86,...extra}),basic=col=>new T.MeshBasicMaterial({color:col});
let stone,trim,snow,slate,slab,rock,glass,gold,iron,timber,lit,black,roof,clockface,bell,rose,can,red,flora;
const batches=new Map(),hub=new T.Group();scene.add(hub);
const tmp=new T.Object3D(),base=new T.BoxGeometry(),plane=new T.PlaneGeometry(),sphere=new T.SphereGeometry(1,8,6),cycache=new Map();
let pivot=null;const local=(x,z,a,fn,y=0)=>{const prev=pivot;pivot=new T.Matrix4().makeRotationY(a);pivot.setPosition(x,y,z);if(prev)pivot.premultiply(prev);fn();pivot=prev};
function put(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,q){
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');if(q)tmp.quaternion.copy(q);tmp.updateMatrix();
 let mat=tmp.matrix.clone();if(pivot)mat.premultiply(pivot);
 let key=g.uuid+m.uuid,b=batches.get(key);if(!b)batches.set(key,b={g,m,list:[]});b.list.push(mat)
}
function glowWindows(parent){
 const a=[]
 for(const {m,list} of batches.values()){
 if(m!==glass&&m!==rose&&m!==clockface)continue
 for(const mat of list){
 const p=V(0,0,.49).applyMatrix4(mat)
 a.push(p.x,p.y,p.z)
 }}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 let fogLight=new T.Points(g,new T.PointsMaterial({size:6.8,opacity:.28,color:0xff9236,transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:can}))
 parent.add(fogLight)
}
function flush(parent=scene){
 if(parent===scene)glowWindows(parent)
 for(let {g,m,list} of batches.values()){
 let o=new T.InstancedMesh(g,m,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));
 o.castShadow=!m.isMeshBasicMaterial&&(g!==plane||m===pine||m===branch);o.receiveShadow=true;parent.add(o)}
 batches.clear()
}
const box=(x,y,z,w,h,d,m=stone,ry=0,rz=0,rx=0)=>put(base,m,x,y,z,w,h,d,rx,ry,rz),panel=(x,y,z,w,h,m,ry=0)=>put(plane,m,x,y,z,w,h,1,0,ry),
orb=(x,y,z,r,m,sy=1)=>put(sphere,m,x,y,z,r,r*sy,r);
function cyl(x,y,z,r,h,m,ratio=1,N=16){
 let k=N+':'+ratio;if(!cycache.has(k))cycache.set(k,new T.CylinderGeometry(ratio,1,1,N));put(cycache.get(k),m,x,y,z,r,h,r)
}
function bar(a,b,w,m,d=w){let v=b.clone().sub(a),mid=a.clone().lerp(b,.5);put(base,m,mid.x,mid.y,mid.z,w,v.length(),d,0,0,0,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))}
function procedural(n,draw){let el=document.createElement('canvas');el.width=el.height=n;draw(el.getContext('2d'),n);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
function texture(name,x,y=x){let t=files[name].clone();t.repeat.set(x,y);t.needsUpdate=true;return t}
function materials(){
 let a='stone_wall_02Diffuse.jpg',b='stone_wall_02Displacement.jpg';files[b].colorSpace=T.NoColorSpace;
 stone=M(0xffefdd,{map:texture(a,2.4,4),bumpMap:texture(b,2.4,4),bumpScale:.1});
 trim=M(0xf4e3cf,{map:texture('rock_face_03Diffuse.jpg',.7,2)});
 slab=M(0xc2b4aa,{map:texture(a,1,1),bumpMap:texture(b,1),bumpScale:.08});rock=M(0x807879,{map:texture('rock_face_03Diffuse.jpg',3,2)});
 snow=M(0xe4ebf7);gold=M(0xd49949,{metalness:.32,roughness:.36});iron=M(0x29242a);timber=M(0x39251e);lit=basic(0xffca6d);black=M(0x16121b);red=M(0x822025,{side:T.DoubleSide});flora=M(0x183534,{side:T.DoubleSide});
 const tile=texture('roof_slates_02Diffuse.jpg',3,2);
 slate=M(0x535978,{map:tile,bumpMap:tile,bumpScale:.089});
 roof=M(0x515775,{map:texture('roof_slates_02Diffuse.jpg',7,2)});
 function cell(x,y,amt){
  const t=texture('glass.png',.492,.492);t.offset.set(.004+x*.5,.004+y*.5);
  return M(0xeee5dc,{map:t,emissive:0xffddac,emissiveMap:t,emissiveIntensity:amt})
 }
 clockface=cell(0,1,.78);bell=cell(0,0,.06);glass=cell(1,0,.53);rose=cell(1,1,.45);
 can=procedural(128,(c,n)=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [t,a] of [[0,1],[.08,.65],[.32,.2],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,n,n)})
}
const glowMats={},lamps=[],hands=[],flags=[],drops=[],flights=[];
function glow(x,y,z,r,opacity=.38){
 let m=glowMats[opacity]??=new T.SpriteMaterial({map:can,opacity,color:0xff9936,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
 let s=new T.Sprite(m);s.position.set(x,y,z);if(pivot)s.position.applyMatrix4(pivot);s.scale.setScalar(r);scene.add(s);lamps.push([s,r,rnd()*7])
}
let sky;
function light(){
 let fill=new T.HemisphereLight(0xd4ddff,0x8c756a,1.29);scene.add(fill);
 const sun=new T.DirectionalLight(0xffc187,4.64);sun.position.set(-72,53,39);scene.add(sun);sun.castShadow=true;
 let sh=sun.shadow;Object.assign(sh.camera,{near:1,far:224,left:-83,right:83,top:82,bottom:-59});sh.camera.updateProjectionMatrix();sh.normalBias=.044;sh.bias=-.00012;sh.mapSize.setScalar(engine.capabilities.maxTextureSize>=4096?4096:2048);engine.shadowMap.needsUpdate=true;
 const t=files['alps.png'];t.wrapS=t.wrapT=T.ClampToEdgeWrapping;
 sky=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{env:{value:t},tim:{value:0},pan:{value:new T.Vector2()},zoom:{value:1},aspect:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,.999,1.);}',fragmentShader:`
varying vec2 v;uniform sampler2D env;uniform vec2 pan;uniform float tim,aspect,zoom,dusk,flash;
uniform float gala;uniform vec3 ripple[6];uniform vec4 plumes[6];
float rnd2(vec2 p){return fract(sin(dot(p,vec2(31.74,79.123)))*43758.47);}
float neb(vec2 p){
 vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(rnd2(a),rnd2(a+vec2(1,0)),f.x),mix(rnd2(a+vec2(0,1)),rnd2(a+1.),f.x),f.y);
}
float stars(vec2 p,float k){
 vec2 g=p*k,cell=floor(g);float h=rnd2(cell);
 return smoothstep(.91,1.,h)*exp(-length(fract(g)-.5)*25.)*(1.37+sin(h*1177.+tim*1.8));}
void main(){
 vec2 p=(v-.5)*vec2(min(.92,.447*aspect),1.045)/zoom+vec2(.501,.432)+pan;
 float sea=1.-smoothstep(.47,.5,p.y);
 float s=sin(1120.*p.y+tim*1.6+sin(p.x*143.+tim)*1.7)*sin(530.*p.y+37.*p.x-tim*.7);
 p.y+=sea*s*.0015;
 p.x=1.-abs(1.-abs(p.x));p.y=abs(p.y);
 vec3 a=texture2D(env,p).rgb;
 a+=sea*.033*s*exp(-abs(p.x-.24)*9.);
 float ridge=.684+.136*exp(-pow(abs(p.x-.647)*7.7,2.))-.047*exp(-pow(abs(p.x-.25)*10.,2.))+.035*sin(p.x*19.);
 float m=smoothstep(ridge-.012,ridge+.039,p.y);
 float l=dot(a,vec3(.27,.58,.15));
 vec3 cold=vec3(.003,.009,.026)+vec3(.219,.445,.79)*l*(1.-.8*smoothstep(.13,.46,a.r-a.b));
 vec3 nightSky=vec3(.002,.005,.023)+vec3(.018,.058,.14)*exp(-max(p.y-.67,0.)*9.)+.007*a;
 vec2 u=p*vec2(2.5,1.);
 float skyStars=stars(u,119.)+.72*stars(u,57.)+stars(u,26.);
 float q=p.x*26.+tim*.058;
 float edge=.852+.036*sin(q)+.027*sin(q*.49)+.017*neb(vec2(q*1.5,tim*.071));
 float cur=p.y-edge+.008*sin(q*3.2)+.021*neb(vec2(q*4.,p.y*9.));
 cur+=.004*sin(2.*q+tim*.21);
 float aur=exp(-abs(cur)*24.)*smoothstep(-.009,.009,cur)*(.15+.85*neb(vec2(q*27.+cur*24.,tim*.093)))*(.55+.4*sin(q*.71));
 nightSky+=vec3(.009,.47,.51)*aur*(1.-gala*.93)+vec3(.089,.024,.15)*exp(-abs(cur-.073)*16.)*aur+vec3(.79,.93,1.)*skyStars;
 vec2 moon=(v-vec2(.806-.208*gala-pan.x*.36,.852-.036*gala+pan.y*.25))*vec2(aspect,1.);
 float d=length(moon);
 nightSky+=vec3(.36,.61,.98)*(.63*exp(-d*27.)+.12*exp(-d*7.)+1.9*(1.-smoothstep(.027,.0285,d))*smoothstep(.024,.025,length(moon+vec2(.009,-.007))));
 cold=mix(cold,nightSky,m);
 if(sea>.05){
 float x=p.x+.013*s;
 cold*=.48;
 cold+=vec3(.21,.38,.73)*exp(-abs(x-.726)*69.)*(1.-gala)*(.26+.16*s);
 cold+=vec3(.94,.41,.13)*(.14+.12*s)*pow(.5+.5*sin(x*451.),7.)*exp(-abs(p.y-.487)*31.);
 for(int i=0;i<6;i++){
 vec3 R=ripple[i];
 float dx=abs(v.x-R.x+s*(.006+.032*(.51-p.y)));
 vec3 tint=mix(vec3(1.,.41,.095),R.z>1.5?vec3(.43,.68,1.):vec3(1.,.12,.28),step(.5,R.z));
 cold+=tint*R.y*(.51+.43*s)*(.32*exp(-dx*25.)+exp(-dx*116.))*exp(-max(.41-p.y,0.)*8.);
 }
 }
 vec3 twilight=mix(vec3(.14,.054,.174)+.29*a,vec3(.026,.023,.12)+.049*a,smoothstep(.64,.97,p.y));
 a=mix(a,a*vec3(1.1,.65,.79)+vec3(.052,.01,.068),m*.92);
 a+=vec3(.7,.48,.27)*skyStars*m*.48;
 vec3 color=mix(a*(1.-.44*m),twilight,m*min(dusk*2.,1.));
 color=mix(color,cold,smoothstep(.1,1.,dusk));
 if(flash>.001&&v.y>.29){
 vec2 U=v*vec2(aspect,1.)+vec2(-.017*tim,.012*tim);
 float cloud=neb(U*13.)*.55+.3*neb(U*36.)+.15*neb(U*82.);
 for(int j=0;j<6;j++){
 vec4 p=plumes[j];
 if(p.w>.001){
 float d=length((v-p.xy)*vec2(1.,.78))/max(.015,p.z);
 float h=exp(-d*d*1.63)*smoothstep(.18,.87,cloud);
 vec3 col=ripple[j].z<.5?vec3(.96,.42,.12):ripple[j].z<1.5?vec3(.95,.19,.54):vec3(.37,.52,1.);
 color+=col*h*p.w*.74;
 }}
 }
 color+=vec3(.94,.48,.21)*flash*(.022+.044*m);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}
`});
 sky.uniforms.gala={value:0};sky.tint=V();sky.uniforms.plumes={value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))};sky.uniforms.ripple={value:Array.from({length:6},()=>V())};sky.sun=sun;sky.fill=fill;sky.uniforms.dusk={value:0};sky.uniforms.flash={value:0};let bg=new T.Mesh(plane,sky);bg.renderOrder=-100;bg.frustumCulled=false;scene.add(bg)
}
function finial(x,y,z,r,h){
 cyl(x,y+h*.33,z,r,h*.66,trim,.61,8);cyl(x,y+h*.66,z,r,.27,snow,.83,8);
 cyl(x,y+h*1.08,z,r*.91,h*.86,slate,.035,8);orb(x,y+h*1.51,z,.14,gold);cyl(x,y+h*1.55,z,.037,.94,gold)
}
function pinnacle(x,y,z,r,h){
 capSnow(x,y,z,r,h);cyl(x,y+h/2,z,r,h,roof,.012,32);
 
 for(let i=0;i<12;i++){let a=pi*i/6;bar(V(x+r*cos(a),y,z+r*sin(a)),V(x,y+h,z),.09,slate)
 if(i%2===0)local(x,z,a,()=>{box(0,y+1.09,r*.898,1.36,2.62,1.09,trim);panel(0,y+1.11,r*.898+.56,1.06,1.83,bell);finial(0,y+2.2,r*.898,1,1.85)})}
 cyl(x,y+h+.6,z,.08,2,gold);orb(x,y+h+.2,z,.31,gold);orb(x,y+h+1.5,z,.12,gold)
}
function round(x,z,r,h,sp){
 local(x,z,0,()=>{
 cyl(0,h/2-7,0,r,h+14,stone,1,32);
 for(let j of [h-15,h-7,h-.61]){cyl(0,j,0,r*1.075,.64,trim,1,32);cyl(0,j+.34,0,r*1.08,.14,snow,1,32)}
 cyl(0,h-3.37,0,r*1.052,6.45,stone,1,32)
 for(let i=0;i<24;i++)local(0,0,i*pi/12,()=>{
 box(0,h-7.73,r,.41,1.57,.77,trim);box(0,h-.6,r*1.055,.31,.61,.48,trim)
 if(i%2)return;
 for(let [level,sz] of [[h-3.2,1.03],[h-11,.96],[h-19,.83]]){
 let zz=r*(level===h-3.2?1.05:1);
 box(0,level,zz,1.13*sz,2.66,.2,black);
 panel(0,level,zz+.115,.92*sz,2.51,rnd()>.34?glass:bell)
 box(0,level-1.39,zz,1.36,.19,.56,snow)
 for(let k of [-1,1])box(k*.53*sz,level,zz+.12,.11,2.68,.24,trim)
 }
 })
 pinnacle(0,h,0,r*1.17,sp)
 })
}
function animateHand(x,y,z,len,w,angle,rate){
 const g=new T.Group(),a=new T.Mesh(new T.BoxGeometry(w,len*1.23,.095),iron);a.position.y=len*.385;g.add(a);
 const tip=new T.Mesh(new T.OctahedronGeometry(1),iron);tip.scale.set(w*1.12,len*.19,.094);tip.position.y=len*.73;g.add(tip);
 const b=new T.Group();b.position.set(x,y,z);b.updateMatrix();b.matrix.premultiply(pivot);b.matrix.decompose(b.position,b.quaternion,b.scale);b.add(g);scene.add(b);hands.push({g,rate,angle})
}
function tower(){
 local(32,6,-.37,()=>{
 box(0,20,0,14,64,14)
 for(let y of [4,16,27,30,42,52]){
 box(0,y,0,15.04,.63,15.04,trim);box(0,y-.56,0,14.66,.35,14.66,slab);box(0,y+.37,0,15.2,.14,15.2,snow)
 }
 for(let i=0;i<4;i++)local(0,0,i*pi/2,()=>{
 for(let y of [29.34,30.46,41.38,42.36,51.6]){
 box(0,y,7.46,15.28,.11,.21,brass)
 for(let k=-14;k<=14;k++)orb(k*.514,y-.19,7.43,.084,brass)
 }
 for(let k of [-1,1]){
 cyl(k*6.55,36,7.66,.18,10.84,trim,1,8)
 for(let y of [31,40.9]){
 cyl(k*6.55,y,7.66,.33,.24,brass,1,8)
 orb(k*6.55,y,8,.106,lit)
 }
 }
 panel(0,36,7.035,11.89,11.8,clockface);
 animateHand(0,36,7.18,3.22,.25,pi*.35,-pi/21600);
 animateHand(0,36,7.27,4.48,.153,-pi*.36,-pi/1800);
 animateHand(0,36,7.36,4.95,.056,1.06,-pi/30);orb(0,36,7.45,.3,gold);
 panel(0,47.05,7.05,11.91,9.64,bell);
 for(let j of [-1,1]){
 panel(j*2.97,22,7.03,5.62,10.6,bell);
 panel(j*2.97,10,7.03,5.62,10.55,glass);
 for(let a of [0,16,27,42,52])for(let k=0;k<5;k++)box(j*(.63+1.21*k),a-.94,7.15,.34,.84,.49,trim);
 for(let k of [5.65,6.41,7.15]){
 box(j*k,23,7.15,.51,58,.81,trim);
 for(let y of [15.5,29.7,42,52])box(j*k,y,7.42,.74,.81,.84,trim)
 }
 for(let h of [12,24,45]){box(j*6.42,h-5,7.89,.93,10,1.15,stone);finial(j*6.42,h,7.89,.77,3.15)}
 }
 box(0,22,7.44,.37,11.73,.62,trim)
 for(let j=-5;j<=5;j++){box(j*1.17,53,6.86,.46,1.51,.56,trim);box(j*1.17,53.8,6.86,.51,.11,.62,snow)}
 box(0,53.44,6.87,12,.23,.47,trim)
 finial(6.65,52,6.65,1.36,7.65)
 })
 box(0,52,0,12,.35,12,slate)
 })
}
function gable(w,h,depth,Y){
 roofSnow(w,h,depth,Y);
 let a=Math.atan2(h,w/2),s=Math.hypot(h,w/2);
 for(let j of [-1,1]){
 box(j*w/4,Y+h*.5,0,s+.46,.62,depth,slate,0,-j*a);
 for(let i=-depth/2;i<depth/2+.1;i+=depth/9)box(j*w/4,Y+h*.5+.32,i,s+.34,.18,.19,trim,0,-j*a);
 box(j*w/2,Y,0,.66,.46,depth+.04,trim)
 }
 box(0,Y+h+.24,0,.41,.35,depth+.53,slate);
 for(let i=0;i<42;i++)box(0,Y+(i+.5)*h/42,0,w*(1-i/42),h/42+.01,depth-.92,stone)
}
function hall(){
 local(-4,-36,0,()=>{
 sanctuary();tracery();gable(25.7,12.6,31.4,28);
 for(let i of [-1,1]){
 for(let k=0;k<3;k++){
 let z=16.08+.13*k
 bar(V(0,40.57-k*.42,z),V(12.58*i,28.02-k*.42,z),k===1?.13:.25,k===1?brass:trim)
 }
 for(let j=0;j<23;j++){
 let t=j/23,x=i*t*12.44,y=40.2-12.53*t
 orb(x,y,16.27,.127,brass);if(j%2===1)orb(x,y,16.38,.057,lit)
 }
 for(let j=0;j<6;j++){
 let x=i*(9.01+j*.35)
 for(let y of [4,12.6,23,27.5])box(x,y,16.51,.36,.13,.36,brass)
 }
 bar(V(0,40,15.66),V(12.55*i,27.6,15.66),.68,trim)
 for(let j of [9.78,11.46]){box(j*i,14.8,15.38,1.26,30,1.81,trim);finial(j*i,29.7,15.44,.9,j>10?6:3)}
 for(let j=0;j<5;j++){
 let z=12-j*6;
 panel(i*12.11,18,z,5.47,14.25,glass,pi/2*i);
 box(i*12.45,12,z+3,1.46,29,.89,trim);finial(i*12.45,26.4,z+3,.77,4)
 bar(V(i*12.1,24,z+3),V(i*16.2,13,z+3),1.1,stone)
 }
 }
 for(let j of [-1,1]){
 for(let k=0;k<4;k++){
 let x=(8.79+.68*k)*j;
 box(x,15.8,16.19,.27,29,.54,trim);finial(x,30.26,16.19,.48,2.52)
 }
 for(let k=0;k<6;k++)finial(j*(2.1+k*1.83),39.61-(2.1+k*1.83),15.53,.37,1.47)
 }
 for(let j=0;j<8;j++)box(0,1.51-j*.2,16+j*.66,15+j*.45,.49,1.11,j%3?trim:snow)
 finial(0,40.51,15,.7,3.51)
 })
}
function gallery(x,z,n,rot=0,levels=2){
 local(x,z,rot,()=>{
 if(levels===2)garlands(n,8.01);const l=n*5.3;box(0,levels*4-4,-3.48,l,levels*8+8,2.82);
 for(let j=0;j<levels;j++){
 let y=j*8
 box(0,y+7.94,0,l+.32,1.18,6,stone);box(0,y+8.6,0,l+.44,.26,6.23,snow)
 for(let i=0;i<=n;i++){
 let x=(i-n/2)*5.3;box(x,y+3.9,2.63,.89,7.96,1.06,trim);
 for(let h of [.55,4.86,7.19])box(x,y+h,2.63,1.24,.41,1.37,trim)
 for(let a of [-1,1])cyl(x+a*.39,y+2.78,3.11,.102,4.1,trim,1,8)
 box(x,y+5.18,2.7,1.39,.092,1.32,brass)
 if((i+j)%2===0){
 box(x,y+4.33,3.35,.1,.1,.72,iron)
 cyl(x,y+4.12,3.61,.18,.56,lit,1,6)
 cyl(x,y+4.55,3.61,.31,.31,brass,.08,6)
 cyl(x,y+3.79,3.61,.25,.11,iron,1,6)
 glow(x,y+4.12,3.85,2.26,.57)
 }
 if(j===levels-1)finial(x,y+8.48,2.64,.43,1.46)
 if(i===n)continue;
 panel(x+2.65,y+4.17,-2.02,3.18,5.86,rnd()>.35?glass:bell)
 for(let k of [-1,1]){
 let a=V(x+2.65+k*2.42,y+4.84,2.65);
 for(let s=1;s<=6;s++){
 let b=V(x+2.65+k*2.42*cos(s*pi/12),y+4.84+2.59*sin(s*pi/12),2.65);bar(a,b,.53,trim,.9)
 bar(a.clone().add(V(0,-.08,.49)),b.clone().add(V(0,-.08,.49)),.074,brass)
 bar(a.clone().add(V(0,.16,.49)),b.clone().add(V(0,.16,.49)),.084,trim)
 orb(b.x,b.y,3.17,.09,brass);a=b}
 }
 if(!(i%2)){orb(x,y+4.3,3.33,.22,lit,1.62);glow(x,y+4.33,3.45,2.9)}
 }
 }
 box(0,levels*8+.94,2.52,l,.49,.56,trim)
 })
}

let paving,water,star,flakes;
function garden(){
 const tex=procedural(1024,(c,n)=>{
 c.fillStyle='#d8d1c7';c.fillRect(0,0,n,n);
 for(let y=0;y<n;y+=32)for(let x=-32;x<n;x+=64){
 let l=rr(30,49);c.fillStyle='hsl(23 8% '+l+'%)';c.fillRect(x+(y%64?0:32),y,62.7,30.6)}
 for(let k=0;k<93000;k++){c.fillStyle=k%2?'#fff6d327':'#27152229';c.fillRect(rnd()*n,rnd()*n,rnd()*3,rnd()*4)}
 for(let k=0;k<480;k++){let x=rnd()*n,y=rnd()*n;for(let i=0;i<30;i++){
 c.fillStyle='#efedeb67';c.beginPath();c.arc(x+rr(-12,12),y+rr(-14,14),rr(.2,3.4),0,2*pi);c.fill()}}
 });
 paving=M(0xe2dcd8,{map:tex,bumpMap:tex,bumpScale:.12})
 const field=procedural(1024,(c,n)=>{
 c.fillStyle='#e3e4ed';c.fillRect(0,0,n,n);
 for(let i=0;i<4500;i++){let x=rnd()*n,y=rnd()*n;for(let j=0;j<27;j++){
 c.fillStyle=i%4?'#77707115':'#55403b24';c.fillRect(x+rr(-12,12),y+rr(-12,12),rnd()*5,rnd()*6)}}})
 field.repeat.set(3,3);
 box(0,-4,4,77,8,68,M(0xffffff,{map:field,bumpMap:field,bumpScale:.14}))
 box(-4,.028,4,6,.05,55,paving);box(0,.029,9,62,.06,5,paving);cyl(-4,.05,9,10,.074,paving,1,48)
 for(let x of [-25,22])box(x,.023,4,4,.05,55,paving)
 for(let z of [-13,26])box(-2,.03,z,48,.07,3.6,paving);
 for(let x of [-14.5,9.5])for(let z of [-4,18]){
 for(let i of [-1,1])for(let j of [-1,1]){let u=x+6*i,v=z+5.5*j;cyl(u,.78,v,.56,1.52,slab,.8,8);cyl(u,1.55,v,.58,.19,snow,1,8);
 if(i*j>0){cyl(u,2.43,v,.1,1.92,iron);cyl(u,3.62,v,.32,.81,lit,1.2,6);cyl(u,4.23,v,.53,.4,iron,.06,6);glow(u,3.72,v,4.3,.56)}}
 }
 for(let i=0;i<34;i++)fir(rr(-30,22),rr(28,32),rr(2,7.1))
 fountain();winterGarden();
 const g=new T.BufferGeometry(),p=new Float32Array(12*30*3);g.setAttribute('position',new T.BufferAttribute(p,3));
 const jet=new T.Points(g,new T.PointsMaterial({size:.11,transparent:true,opacity:.79,color:0xdafaff}));jet.frustumCulled=false;scene.add(jet);drops.push(g)
 firChristmas()
}
function fir(x,z,h,decor=false,y=0){
 local(x,z,rnd()*6,()=>{
 cyl(0,h*.28,0,h*.044,h*.6,timber,.54,6)
 if(y<0){
 for(let j=0;j<3;j++) put(plane,pine,0,h*.5,0,.7*h,h,1,0,j*1.047)
 return}
 let n=decor?12:8;
 for(let i=0;i<n;i++){
 let f=i/n,r=h*(.242-.2*f),b=h*(.104+.785*f),l=Math.min(.43*h,h-b);
 for(let j=0;j<10;j++)local(0,0,j*.628+f*2.84,()=>{
 let sz=rr(.87,1.32)*r;
 put(plane,branch,0,b+.1,sz*.51,sz*.88,sz*1.55,1,-1.05,0,rr(-.4,.4))
 put(plane,branch,0,b+.16,sz*.44,sz*.66,sz*1.4,1,-.87,0,rr(.9,1.7))})
 if(i===n-1)for(let j=0;j<4;j++)put(plane,branch,0,b+.04*h,0,r*1.36,r*3.29,1,3.14,j*.8)
 }
 for(let j=0;j<4;j++) put(plane,pine,0,.878*h,0,.185*h,h*.29,1,0,j*.7854)
 },y)
}
function campus(){
 garden();hall();tower();dormer();local(-2, -6.1,pi,dormer,2);round(35.1,-20.31,4.4,21.6,10);roofDetail();
 gallery(-29,-25,5);gallery(-33,3,10,pi/2);gallery(23,-24,6);gallery(30,2,10,-pi/2);gallery(0,34,12,pi,1);
 for(let t of [[-34,-23,6,26,14],[-35,14,7,28,15],[-35,36,7,17,14],[16,-31,5,23,13],[31,34,5,12,10],[-21,-47,5,28,13],[36,-34,6,25,14],[-54,-12,4,23,10],[51,-18,5,32,19],[-56,26,5,21,13],[47,29,4,19,9]])round(...t)
 for(let [x,z,d,a,h] of [[-42,1,54,0,17],[40,-3,62,0,19],[-28.6,-33,24.8,pi/2,18],[24,-34,32,pi/2,18],[-55,8,39,0,12],[52,4,40,0,11],[-3,41,59,pi/2,6]]){
 local(x,z,a,()=>{
 box(0,h/2-6,0,11,h+12,d);gable(12,7,d+1,h);
 for(let i of [-1,1])for(let k=2.5;k<d;k+=5){
 box(i*5.57,h/2,k-d/2-2,.75,h+1,.57,trim)
 panel(i*5.61,h-4,k-d/2,3,6.1,glass,i*pi/2);
 if(k%10<5){box(i*2.86,h+4.04,k-d/2,1.2,6,1,slab);box(i*2.86,h+7.19,k-d/2,1.43,.4,1.3,snow)}
 }
 })
 }
 box(0,-19,0,109,33,88,rock)
 const crag=new T.DodecahedronGeometry(1,0)
 for(let j=0;j<200;j++){
 let a=rnd()*pi*2,x=cos(a)*rr(56,72),z=sin(a)*rr(49,64),y=rr(-16,-3),w=rr(6,14);
 put(crag,rock,x,y-15,z,w,18,w*.92,.22,a,.12)
 put(crag,snow,x,y-.5,z,w*.69,4,w*.69,.1,a,.07)
 for(let i=0;i<3;i++)fir(x+rr(-3,3),z+rr(-3,3),rr(3,11),false,y+1.4)
 }
 const banner=M(0xffedd3,{side:T.DoubleSide,map:procedural(512,(c)=>{
 c.fillStyle='#781629';c.fillRect(0,0,512,512);c.strokeStyle='#e7b765';c.lineWidth=6;c.strokeRect(11,17,490,478);c.lineWidth=2;c.strokeRect(21,32,470,448);
 c.lineWidth=5;c.beginPath();c.moveTo(155,123);c.lineTo(256,66);c.lineTo(357,123);c.lineTo(351,270);c.quadraticCurveTo(346,359,256,430);c.quadraticCurveTo(166,359,161,270);c.closePath();c.stroke()
 c.fillStyle='#f5d09f';c.font='260px Georgia';c.textAlign='center';c.scale(.64,1);c.fillText('A',400,325);
 })});
 for(let i of [-1,1])for(let j of [-1,1]){
 if(i>0&&j<0)continue;let x=i<0?-30:27,z=j<0?-17:25;
 cyl(x,14,z,.096,28,gold);orb(x,28,z,.23,gold);
 let g=new T.PlaneGeometry(6.5,3,22,8);g.translate(3.25,0,0);let f=new T.Mesh(g,banner);f.position.set(x,26,z);scene.add(f);flags.push(f)
 }
}
function weather(){
 const g=new T.BufferGeometry(),a=new Float32Array(3*2700);
 for(let j=0;j<a.length;j+=3){a[j]=rr(-75,75);a[j+1]=rr(-1,79);a[j+2]=rr(-57,86)}
 g.setAttribute('position',new T.BufferAttribute(a,3));
 flakes=new T.Points(g,new T.PointsMaterial({size:.189,map:can,color:0xfff6e5,transparent:true,depthWrite:false,opacity:.86}));scene.add(flakes);
 for(let i=0;i<7;i++){
 let b=new T.Group();scene.add(b);let mat=M(0x251c15,{side:T.DoubleSide});
 for(let j of [-1,1]){
 let wing=new T.Group(),p=new T.BufferGeometry();p.setAttribute('position',new T.Float32BufferAttribute([0,0,.37,0,0,-.27,.73*j,.1,-.23,.73*j,.1,-.23,0,0,.37,1.41*j,-.13,.31],3));p.computeVertexNormals();wing.add(new T.Mesh(p,mat));b.add(wing)}
 b.scale.setScalar(rr(.61,1));flights.push(b)}
}
function animate(t,dt){
 sky.uniforms.tim.value=t;
 let dust=sparks.geometry.attributes.position;
 for(let i=0;i<dust.count;i++){
 let a=.18*t+1.618*i,h=(i*.167+t*.037)%1,r=3+2*sin(i*.75)+h*2;
 dust.setXYZ(i,(i%2?-14:-4)+r*cos(a),1.6+13*h+.4*sin(a),(i%2?-4:9)+r*sin(a))}
 dust.needsUpdate=true;
 glass.emissiveIntensity=.55+.047*sin(2*t);rose.emissiveIntensity=.46+.032*sin(1.3*t);star.rotation.y=.32*sin(.61*t);
 for(let [s,r,k] of lamps)s.scale.setScalar(r*(1+.078*sin(3*t+k)+.03*sin(8*t-k)))
 for(let {g,rate,angle} of hands)g.rotation.z=angle+rate*(rate<-.05?Math.floor(t):t);
 for(let f of flags){let p=f.geometry.attributes.position;
 for(let j=0;j<p.count;j++){let x=p.getX(j);p.setZ(j,x*(.15*sin(x*1.34-3*t+p.getY(j)*.38+f.position.x)+.06*sin(3*x-4*t)))}
 p.needsUpdate=true;f.geometry.computeVertexNormals()}
 magic(t);
 let p=flakes.geometry.attributes.position;
 for(let j=0;j<p.count;j++){
 let y=p.getY(j)-dt*(.83+(j%13)*.093);p.setY(j,y<0?79:y);let x=p.getX(j)+dt*(.42+.36*sin(t+j));p.setX(j,x>75?-75:x)}
 p.needsUpdate=true;
 flights.forEach((o,j)=>{let a=t*.072+j*.059-1.03;o.position.set(sin(a)*80+4*sin(j*44),39+4*sin(j*7.1)+sin(2*a+j),-22-47*cos(a)+j*2);
 o.rotation.y=pi*1.5-a;o.rotation.z=.26*sin(a);o.children.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.14+.46*sin(4*t+j)*Math.pow(.5+.5*sin(t+j),2)))})
}

const presets=[[1,24,1,103,-.11,.457],[32,36,6,40,-.77,.19],[-4.5,6.51,4,31,-.218,.239],[-4,19.52,-20,54,.057,.095],[-4,7.72,-21,20.4,.034,-.084],[34.44,23.1,-12.86,16.91,-1.06,.31]];
let view=0,now=presets[0].slice(),yaw=0,pitch=0,zoom=1,wakeTime=0,drift=0,px=new Map();
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=49+Math.max(0,1.43-cam.aspect)*27;cam.updateProjectionMatrix()
 engine.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2540000/innerWidth/innerHeight)));engine.setSize(innerWidth,innerHeight,false)
 if(sky)sky.uniforms.aspect.value=cam.aspect;
 if(target){let sz=engine.getDrawingBufferSize(post.uniforms.size.value);target.setSize(sz.x,sz.y)}
}
function focus(i){
 view=i;yaw=pitch=0;zoom=1;Array.from($('views').children).forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',String(i===j))})
}
function draw(){
 let dt=Math.min(.12,clock.getDelta()),idle=performance.now()-wakeTime;
 document.body.classList.toggle('idle',idle>5400&&!px.size&&!document.querySelector('button:hover'))
 if(active){renderInside(dt);requestAnimationFrame(draw);return}
 if(!paused){time+=dt;animate(time,dt);drift+=dt*((idle>4700&&!px.size?1:0)-drift)}
 let goal=presets[view].slice();wizard.frame(goal);goal[3]*=zoom*(view===0?1+Math.max(0,1.14-cam.aspect)*.89:1+Math.max(0,.91-cam.aspect)*.58);goal[4]+=yaw*(view===4?.49:1)+drift*.038*sin(time*.102);goal[5]+=pitch+drift*.016*sin(time*.18)
 for(let i=0;i<6;i++){
 let w=7.4,u=Math.exp(-w*dt),delta=now[i]-goal[i],j=glide[i]+w*delta
 now[i]=goal[i]+(delta+dt*j)*u;glide[i]=(glide[i]-dt*w*j)*u
 }
 let [x,y,z,d,a,e]=now;
 cam.position.set(x+d*sin(a)*cos(e),Math.max(2.32,y+d*sin(e)),z+d*cos(a)*cos(e));let clearance=Math.hypot(cam.position.x+4,cam.position.z-9);cam.position.y=Math.max(cam.position.y,12.3*(1-T.MathUtils.smoothstep(clearance,3.3,9.9)));cam.lookAt(x,y,z)
 sky.uniforms.pan.value.set(clamp(-a*.121,-.085,.092),clamp((.46-e)*.39,-.128,.1));sky.uniforms.zoom.value=1+.14*(1-d/96);sky.uniforms.pan.value.y+=.137*sky.uniforms.gala.value
 cam.updateMatrixWorld();wizard.step(paused?0:dt);if(target)engine.setRenderTarget(target);
 messengerFlight(time);engine.render(scene,cam);
 if(target){engine.setRenderTarget(null);engine.render(screen,cam)}
 requestAnimationFrame(draw)
}
function wake(){wakeTime=performance.now();document.body.classList.remove('idle')}
function icon(id,title,path){
 let b=$(id);b.title=title;b.setAttribute('aria-label',title);b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
}
function changeZoom(v){if(active){zoomGoal=clamp(zoomGoal*v,31,88);return}zoom=clamp(zoom*v,[.72,.6,.61,.63,.62,.66][view],view===0?1.15:1.13)}
let audioCtx,bus,musicBus,playing=null,wantsMusic=false,preference=false,cueSerial=0
const tunes=['snow','revel','codex','hearth'],titles=['雪落钟楼','星冠加冕礼','月光下的秘卷','壁炉旁的铃铛舞']
const songLoads=new Map()
function musicIcon(){
 const on=wantsMusic
 icon('audio',(on?'暂停':'播放')+'《'+titles[active]+'》',on?'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14':'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6')
 $('audio').setAttribute('aria-pressed',String(on))
}
async function score(id){
 const name=tunes[id]+'.mp3',file=window.files?.[name]
 const r=await fetch(file||name)
 if(!r.ok)throw Error('Audio unavailable')
 return audioCtx.decodeAudioData(await r.arrayBuffer())
}
async function cue(id){
 musicIcon()
 const serial=++cueSerial
 if(!wantsMusic||!audioCtx)return
 if(playing?.id===id)return
 try{
 if(!songLoads.has(id))songLoads.set(id,score(id).catch(e=>{songLoads.delete(id);throw e}))
 const buffer=await songLoads.get(id)
 if(serial!==cueSerial||!wantsMusic)return
 const src=audioCtx.createBufferSource(),gain=audioCtx.createGain(),t=audioCtx.currentTime,fade=playing?1.65:.68
 src.buffer=buffer;src.loop=true;src.loopEnd=Math.min(buffer.duration,[76.8,76.8,72.96,76.8][id])
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+fade)
 src.connect(gain);gain.connect(musicBus);src.start(t)
 if(playing){
 let old=playing
 old.gain.gain.setTargetAtTime(0,t,.46)
 old.src.stop(t+2.6)
 old.src.onended=()=>{old.src.disconnect();old.gain.disconnect()}
 }
 playing={id,src,gain}
 for(let key of songLoads.keys())if(key!==id)songLoads.delete(key)
 }catch(e){if(serial===cueSerial){if(playing){playing.src.stop();playing=null}wantsMusic=false;musicIcon();$('audio').title='音乐未能载入，点击重试';console.error(e)}}
}
async function audio(){
 preference=true;wantsMusic=!wantsMusic;musicIcon()
 try{
 if(!audioCtx){audioCtx=new AudioContext();bus=audioCtx.createGain();bus.gain.value=0;bus.connect(audioCtx.destination);musicBus=audioCtx.createGain();musicBus.connect(bus)}
 if(wantsMusic){
 await audioCtx.resume()
 if(!wantsMusic)return
 bus.gain.setTargetAtTime(.58,audioCtx.currentTime,.075);cue(active)
 }else{
 wizard?.silence();cueSerial++;bus.gain.setTargetAtTime(0,audioCtx.currentTime,.034)
 setTimeout(()=>{if(!wantsMusic)audioCtx.suspend()},210)
 }
 }catch(e){wantsMusic=false;musicIcon()}
}
let receivedTone=false
function chime(){
 if(!wantsMusic||!audioCtx||receivedTone)return
 receivedTone=true
 const ctx=audioCtx,now=ctx.currentTime
 for(let [k,f] of [1046.5,1318.5,1568,2093,2637,3136].entries()){
 for(let r of [1,2.007,3.94]){
 let o=ctx.createOscillator(),g=ctx.createGain(),t=now+[0,.083,.179,.33,.52,.72][k]
 o.connect(g);g.connect(bus);o.frequency.value=f*r
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((.15-.017*k)/(r*r),t+.009)
 g.gain.exponentialRampToValueAtTime(.00001,t+2.16/r);o.start(t);o.stop(t+2.2/r)
 }
 }
}
function unfold(){
 if(!audioCtx||!wantsMusic)return
 chime()
 let a=audioCtx,n=a.sampleRate,s=a.createBuffer(1,n,n),p=s.getChannelData(0)
 for(let i=0;i<n;i++){
 let t=i/n
 p[i]=(Math.random()-.5)*(.24*Math.exp(-90*t)+.158*Math.exp(-(((t-.24)/.107)**2))+.079*Math.exp(-(((t-.45)/.089)**2)))*(.65+.35*sin(193*t))
 }
 let src=a.createBufferSource(),filter=a.createBiquadFilter()
 filter.type='bandpass';filter.frequency.value=1970;filter.frequency.linearRampToValueAtTime(720,a.currentTime+.55)
 src.buffer=s;src.connect(filter);filter.connect(bus);src.start()
}

function controls(){
 musicIcon()
 icon('pause','暂停动态','M8 5v14M16 5v14')
 icon('full','切换全屏','M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5')
 icon('hide','隐藏界面，单击恢复','M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0')
 for(let id of ['reset','zero'])icon(id,'回到全景','M4 5v6h6M4 11a8 8 0 1 1 2 7')
 icon('plus','放大','M5 12h14M12 5v14');icon('minus','缩小','M5 12h14')
 $('pause').onclick=()=>{paused=!paused;icon('pause',paused?'继续动态':'暂停动态',paused?'M6 4l13 8-13 8Z':'M8 5v14M16 5v14')}
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.add('clean')}}
 $('audio').onclick=audio;$('hide').onclick=()=>document.body.classList.add('clean')
 $('plus').onclick=()=>changeZoom(.86);$('minus').onclick=()=>changeZoom(1.16);$('zero').onclick=$('reset').onclick=()=>active?resetRoom():focus(0);
 Array.from($('views').children).forEach((b,j)=>b.onclick=()=>focus(j));focus(0)
 for(let name of ['pointermove','pointerdown','wheel','keydown','focusin'])addEventListener(name,wake)
 const dist=()=>{let [u,v]=[...px.values()];return Math.hypot(u.x-v.x,u.y-v.y)}
 let moved=false;
 C.onpointerdown=e=>{moved=false;C.setPointerCapture(e.pointerId);px.set(e.pointerId,e)}
 C.onpointermove=e=>{
 let last=px.get(e.pointerId);if(!last)return;
 let dx=e.x-last.x,dy=e.y-last.y;
 if(dx||dy)moved=true;
 if(px.size===2){let old=dist();px.set(e.pointerId,e);changeZoom(old/Math.max(1,dist()));return}
 px.set(e.pointerId,e);
 if(active){
 heading-=dx*4.9/innerWidth;tilt=clamp(tilt-dy*2.6/innerHeight,-1.52,1.52);return}
 yaw=clamp(yaw-dx/innerWidth*1.36,-.436,.436);pitch=clamp(pitch+dy/innerHeight*.87,view===2?-.16:view===4?-.093:view===5?-.12:-.25,.25)
 }
 C.onpointerup=C.onpointercancel=e=>{px.delete(e.pointerId);if(!moved)document.body.classList.remove('clean')}
 C.ondblclick=()=>active?resetRoom():focus(0);C.onwheel=e=>{e.preventDefault();changeZoom(Math.exp(e.deltaY*(e.deltaMode?.03:.00117)))}
 onkeydown=e=>{if(mapDialog.open||busy||wizard?.key(e))return
 if(e.key.toLowerCase()==='m'){showChart();return}
 if(active){
 if(e.key==='Escape'){if(document.body.classList.contains('clean'))document.body.classList.remove('clean');else showChart()}
 if(e.key==='Home'||e.key==='0')resetRoom()
 if(e.key==='+'||e.key==='=')changeZoom(.88)
 if(e.key==='-')changeZoom(1.14)
 keys.add(e.code)
 if('123'.includes(e.key)&&e.key.length===1)$('spot'+(Number(e.key)-1)).click()
 if(e.code==='Space'&&e.target.tagName!=='BUTTON')$('pause').click()
 return}
 if(e.key==='Escape')document.body.classList.remove('clean');if(e.key==='Home'||e.key==='0')focus(0);if('123456'.includes(e.key))focus(Number(e.key)-1);if(e.code==='Space'&&e.target.tagName!=='BUTTON')$('pause').click();if(e.key==='+'||e.key==='=')changeZoom(.88);if(e.key==='-')changeZoom(1.14)}
 addEventListener('resize',resize)
}
Promise.all(['alps.png','glass.png','stone_wall_02Diffuse.jpg','stone_wall_02Displacement.jpg','roof_slates_02Diffuse.jpg','rock_face_03Diffuse.jpg'].map(get)).then(()=>{
 materials();palette();surfaces();light();campus();accents();flush();weather();resize();controls();letter();walking();messengerFlight=messenger();lightRig=winterLight();wizard=setupMagic();draw();wake();$('loader').style.opacity=0;setTimeout(()=>$('loader').remove(),1300)
}).catch(err=>{$('msg').textContent='无法载入学院 · '+err.message;console.error(err)})


let pine,branch,post,target,screen;
function surfaces(){
 const foliage=(full)=>procedural(512,(c,n)=>{
 function line(x,y,X,Y,w,color){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 line(256,12,256,500,8,'#3d302b');
 for(let i=0;i<245;i++){
 let f=i/245;let y=full?464-f*448:7+f*482;
 let dir=i%2?1:-1,len=(1-f)*rr(103,257)+6,x=255+dir*len;
 let Y=y+(full?1:-.73)*rr(.15,.66)*len;
 line(256,y,x,Y,4,'#202e2b')
 for(let j=0;j<36;j++){
 let u=rnd(),a=256+dir*len*u,b=y+(Y-y)*u,d=rr(7,34)*(1.25-.67*f);
 let X=a+dir*d*rr(.1,.92),Z=b+d*rr(-.88,1);
 line(a,b,X,Z,rr(4,10),['#152726','#2f4137','#1b2724','#3d4d42'][j%4]);
 if(rnd()<(full?.44:.31))line(a,b-4,X,Z-5,rr(2,7),['#cbd1db','#a5b0ba','#d4dce0','#909da5'][j%4])
 }
 }
 })
 branch=M(0xffffff,{map:foliage(false),alphaTest:.38,side:T.DoubleSide})
 pine=M(0xffffff,{map:foliage(true),alphaTest:.38,side:T.DoubleSide})
 let noise=procedural(512,(c,n)=>{
 c.fillStyle='#808080';c.fillRect(0,0,n,n)
 for(let i=0;i<12000;i++){let r=rr(1,11),x=rnd()*n,y=rnd()*n;c.fillStyle=rnd()<.5?'#ffffff44':'#00000044';c.beginPath();c.arc(x,y,r,0,6.29);c.fill()}
 });
 noise.colorSpace=T.NoColorSpace;
 for(let m of [stone,trim,slab,slate,roof]){
 let top=m===roof||m===slate;
 m.customProgramCacheKey=()=>top?'roof':'brick';
 m.onBeforeCompile=s=>{
 s.uniforms.grain={value:noise};s.uniforms.bricks={value:files['stone_wall_02Diffuse.jpg']};
 s.vertexShader='varying vec3 wp;varying vec3 wn;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 wp=(instanceMatrix*vec4(position,1.)).xyz;
 wn=normalize(mat3(instanceMatrix)*normal);`)
 s.fragmentShader='varying vec3 wp;varying vec3 wn;uniform sampler2D grain,bricks;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 v=vec2(wp.x+wp.z,wp.y);
 float a=texture2D(grain,v*.071).r;
 float b=texture2D(grain,v*.2433).r;
 float f=texture2D(grain,v*.0181).r;
 `+(top?`
 float cover=smoothstep(.733,.84,.34*a+.28*b+.38*f+.041*wn.y);
 diffuseColor.rgb=mix(diffuseColor.rgb*.9+vec3(.012,.014,.02),vec3(.84,.855,.89)*(.7+.6*a),cover);
 `:`
 vec2 uvWall=vec2(abs(wn.x)>.65?wp.z:wp.x,wp.y);
 vec3 block=texture2D(bricks,uvWall*vec2(.225,.192)).rgb;
 diffuseColor.rgb=mix(diffuseColor.rgb,block,.76)*vec3(1.26,1.14,1.05)*(.39+.33*a+.76*f+.44*b);
 `))}
 }
 setupPost()
}
function setupPost(){
 if(!engine.capabilities.isWebGL2)return;
 target=new T.WebGLRenderTarget(1,1,{samples:Math.min(innerWidth>1680?2:4,engine.capabilities.maxSamples),depthTexture:new T.DepthTexture(1,1),colorSpace:T.SRGBColorSpace});
 screen=new T.Scene();
 post=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{goldHour:{value:1},lens:{value:new T.Vector2(.16,500)},pic:{value:target.texture},depth:{value:target.depthTexture},size:{value:new T.Vector2(1,1)}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
 fragmentShader:`
 varying vec2 v;uniform float goldHour;uniform vec2 size,lens;uniform sampler2D pic,depth;
 float dist(vec2 p){return lens.x*lens.y/(lens.y-texture2D(depth,p).x*(lens.y-lens.x));}
 void main(){
 vec3 rgb=texture2D(pic,v).rgb;
 float z=dist(v);
 float ao=0.;vec3 halo=vec3(0.);
 vec2 d=vec2(.83,.558);
 for(int i=0;i<10;i++){
 d=mat2(-.737,.676,-.676,-.737)*d;
 float r=(.08+float(i)*.19);
 vec2 stepUV=d*r*size.y/(size*max(z,30.));
 float a=z-dist(v+stepUV),b=z-dist(v-stepUV);
 float q=.048*r+.007;
 ao+=smoothstep(q,1.26*r,a+b)*(1.-smoothstep(2.*r,4.*r,max(a,b)));
 vec3 c=texture2D(pic,v+d*r*size.y/size*.014).rgb;
 halo+=c*smoothstep(.49,1.,c.r)*smoothstep(.09,.52,c.g);
 }
 rgb*=1.-min(.68,.091*ao);
 rgb+=halo*vec3(.027,.021,.016);
 rgb=pow(max(rgb,vec3(.00001)),vec3(1.03,1.064,1.056))*1.08;
 rgb=mix(vec3(dot(rgb,vec3(.26,.64,.10))),rgb,1.08);
 if(lens.y>200.){
 vec2 origin=vec2(.18,.85);
 float light=0.;
 float jitter=fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)));
 for(int j=0;j<12;j++){
 vec2 p=mix(v,origin,(float(j)+jitter)*.057);
 light+=smoothstep(.99991,1.,texture2D(depth,p).x);
 }
 rgb+=goldHour*vec3(.009,.004,.0019)*light*exp(-length(v-origin)*3.1)*smoothstep(1.,41.,z);
 rgb*=1.-.27*dot(v-.5,v-.5);
 rgb+=vec3(.003,.004,.009);
 }else rgb+=vec3(.007,.009,.016);
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`});
 let mesh=new T.Mesh(plane,post);mesh.frustumCulled=false;screen.add(mesh)
}


let sparks;
function accents(){
 let goldLeaf=M(0xc69a5c,{metalness:.26,roughness:.42}),shade=new T.MeshBasicMaterial({map:can,color:0x231227,transparent:true,depthWrite:false,opacity:.75})
 for(let x of [-14.5,9.5])for(let z of [-4,18]){
 put(plane,shade,x,.035,z,18,16,1,-pi/2)
 for(let i of [-1,1])for(let j of [-1,1]){
 let u=x+6*i,v=z+5.5*j;
 if(i*j<0)continue;
 for(let k=0;k<6;k++)local(u,v,k*pi/3,()=>{box(0,3.63,.31,.047,.88,.05,iron)})
 cyl(u,3.25,v,.43,.22,iron,.9,6);orb(u,4.48,v,.084,gold);
 }
 }
 put(plane,shade,-4,.097,9,23,23,1,-pi/2)
 for(let x of [-30,27])for(let z=-17;z<26;z+=5.3)put(plane,shade,x,.08,z,10,14,1,-pi/2)
 for(let i of [-1,1]){
 for(let x of [7.62,11]){
 box(-4+i*x,6,-18.9,.61,.44,1.68,iron);cyl(-4+i*x,6.89,-18.2,.35,1.52,lit,1.15,6);
 cyl(-4+i*x,7.88,-18.2,.54,.68,goldLeaf,0,6);glow(-4+i*x,6.78,-17.9,6.7,.54)
 }
 }
 for(let [x,y,z,pow,r] of [[-4,4,-17,117,14],[-14,5,-4,74,13],[-4,6,9,51,12]]){
 let l=new T.PointLight(0xff9637,pow,r,1.84);l.position.set(x,y,z);scene.add(l)
 }
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(new Float32Array(3*400),3))
 sparks=new T.Points(geom,new T.PointsMaterial({map:can,color:0xffbe56,transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:.34}));sparks.frustumCulled=false;scene.add(sparks)
}



const sides=[-1,1],tau=2*pi;
const oval=(x,y,z,w,h,d,m,rx=0,ry=0,rz=0)=>put(sphere,m,x,y,z,w,h,d,rx,ry,rz);
const pipeG=new T.CylinderGeometry(1,1,1,8), taperG=new T.CylinderGeometry(.13,1,1,8)
function rod(a,b,w,m,taper=false){
 let v=b.clone().sub(a),mid=a.clone().lerp(b,.5);put(taper?taperG:pipeG,m,mid.x,mid.y,mid.z,w,v.length()+.012,w,0,0,0,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
}
const rings=new Map()
function ring(x,y,z,r,t,m,rx=0,ry=0,rz=0,sy=1){
 let k=Math.round(t/r*200);if(!rings.has(k))rings.set(k,new T.TorusGeometry(1,k/200,7,r>2?72:32))
 put(rings.get(k),m,x,y,z,r,r*sy,r,rx,ry,rz)
}
let frost,bronze,ruby,brass,elm,ochre,crystal,ice,wood,forest,leaf,glint,lead;
function palette(){
 bronze=M(0x966138,{metalness:.44,roughness:.33,emissive:0x30180b})
 brass=M(0xe6ad51,{metalness:.32,roughness:.26,emissive:0x653006})
 ruby=M(0xb31225,{roughness:.25,metalness:.18,emissive:0x310006})
 forest=M(0x14342c);leaf=M(0x2a4934);lead=M(0x392a25)
 ochre=M(0xbba087,{map:texture('rock_face_03Diffuse.jpg',1,2),emissive:0x29170c})
 crystal=basic(0xffefb9);ice=M(0xd9edff,{transparent:true,opacity:.76,roughness:.12})
 frost=M(0xe7ebfa,{roughness:.91,side:T.DoubleSide})
 wood=M(0xbe875c,{map:procedural(512,(c,n)=>{
 c.fillStyle='#9b6037';c.fillRect(0,0,n,n);for(let i=0;i<850;i++){
 c.fillStyle=rnd()<.5?'#2d140d38':'#ffc16f29';c.fillRect(rnd()*512,rnd()*512,rr(.2,4),rr(40,300))}
 })})
}
function arch(x,y,z,r,h,w,d,m){
 for(let j of sides){
 let v=V(x+j*r,y,z)
 for(let i=1;i<=18;i++){let a=i*pi/36,b=V(x+j*r*(cos(a)*.72+(1-i/18)*.28),y+h*sin(a)*(.76+.24*i/18),z)
 bar(v,b,w,m,d);v=b}
 }
}
function festoon(x1,x2,y,z,dip){
 const n=Math.ceil((x2-x1)*6)
 for(let i=0;i<=n;i++){
 let f=i/n,x=x1+f*(x2-x1),b=y-dip*sin(pi*f);
 oval(x,b,z,.3,rr(.14,.32),.25,i%2?leaf:forest,0,0,rr(-1,1))
 if(i%3===0)orb(x,b-.09,z+.23,.078,i%2?ruby:brass)
 if(i%4===0)orb(x,b+.045,z+.26,.048,lit)
 if(i%5<2)oval(x,b+.19,z,.31,.083,.19,frost)
 }
 for(let j of sides)oval((x1+x2)/2+j*.22,y-dip,z+.29,.29,.16,.1,red,0,0,j*.34)
}
function sanctuary(){
 // Front opening has an extruded stone arch. All nave bays stand behind it.
 const cap=new T.Shape();cap.moveTo(-5.2,16);cap.lineTo(-5.2,8.8)
 cap.bezierCurveTo(-5,11.8,-2.55,13.88,0,14.32);cap.bezierCurveTo(2.55,13.88,5,11.8,5.2,8.8);cap.lineTo(5.2,16);cap.closePath()
 put(new T.ExtrudeGeometry(cap,{depth:1.7,bevelEnabled:false}),trim,0,0,13.38,1,1,1)
 box(0,22,0,24,12,30);box(0,8,-14.6,24,16,1.5)
 for(let j of sides){
 box(j*8.6,8,0,6.8,16,30)
 for(let k=0;k<4;k++){
 let r=5.22+.38*k
 cyl(j*r,5.2,15.5,r*.044,7.7,trim,1,12)
 for(let y of [2,2.51,8.55,8.95])cyl(j*r,y,15.5,.36,.26,ochre,1,12)
 }
 local(5.04*j,15.59,j*1.845,()=>{
 for(let k=0;k<19;k++){
 let x=(k+.5)*.264,h=7.16+4.56*Math.sqrt(1-(1-x/5.12)**1.47)
 box(-j*x,1.81+h/2,0,.257,h,.34,wood)
 for(let a of [-1,1])orb(-j*x,1.6+h,a*.185,.044,brass)
 }
 for(let a of sides){
 for(let k of [.2,2.49,4.83])box(-j*k,5.84,.2*a,.115,7.9,.1,bronze)
 for(let h of [2.16,3.23,7.34,9]){
 box(-2.45*j,h,.2*a,4.83,.19,.1,iron)
 for(let k=0;k<12;k++)orb(-j*(.22+k*.4),h,.26*a,.055,brass)
 for(let k of [1.25,3.65])for(let s of sides)ring(-j*k,h+s*.44,.26*a,.44,.045,bronze)
 }
 ring(-j*4.26,5.34,.33*a,.35,.069,brass);orb(-j*4.26,5.69,.34*a,.15,brass)
 for(let k of [1.25,3.65]){ring(-k*j,5.28,.25*a,.8,.065,bronze,0,0,0,1.66);ring(-k*j,5.28,.28*a,.46,.05,brass)}
 }
 })
 }
 for(let k=0;k<5;k++)arch(0,8.8,15.2+k*.13,5.21+k*.36,5.55+k*.33,.39,.62,k%2?ochre:trim)
 festoon(-6.7,6.7,10.24,16.35,-5.29)
 const checker=procedural(512,(c,n)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)%2?'#ac9675':'#4d3b33';c.fillRect(x*64,y*64,64,64);c.strokeStyle='#b58649';c.strokeRect(x*64+4,y*64+4,56,56)}})
 checker.repeat.set(1,3)
 box(0,1.37,.3,10.5,.76,30.6,M(0xffffff,{map:checker,roughness:.23,emissive:0x311908}))
 for(let k=0;k<6;k++){
 let z=12.7-k*4.9
 for(let j of sides){
 for(let x of [4.32,4.78]){
 cyl(j*x,5.33,z,.35,7.4,ochre)
 for(let y of [2.16,2.62,8.24,8.7])cyl(j*x,y,z,.5,.3,bronze)}
 box(j*4.26,6,z,.63,.15,.4,iron);orb(j*3.92,6.47,z,.18,lit,2.15);glow(j*3.92,6.5,z,3,.64)
 if(k<5){bar(V(j*4.36,8.81,z),V(0,13.42,z-2.45),.28,ochre);bar(V(j*4.36,8.81,z-4.9),V(0,13.42,z-2.45),.28,ochre)}
 }
 arch(0,8.8,z,4.36,5.52,.48,.61,ochre)
 cyl(0,12.36,z,.046,4.5,bronze);cyl(0,10.05,z,.41,.93,lit,1.25,6)
 for(let y of [9.57,10.52])cyl(0,y,z,.57,.13,bronze,1,6)
 for(let a=0;a<6;a++)box(.46*sin(a*pi/3),10,z+.46*cos(a*pi/3),.065,.98,.065,iron)
 glow(0,10,z,5.6,.63)
 }
 for(let i=0;i<15;i++){
 let z=-3-i*.65,y=1.84+i*.24
 box(0,y,z,7.63,.28,.71,ochre);box(0,y+.15,z,4,.04,.69,red)
 for(let s of sides){box(s*1.94,y+.18,z,.08,.03,.71,brass);cyl(s*3.52,y+.58,z,.091,1.3,bronze);orb(s*3.52,y+1.23,z,.144,i%3?brass:lit)}
 }
 panel(0,9.35,-13.76,7.54,8.6,glass)
 for(let z of [-8,5]){let l=new T.PointLight(0xffae55,118,14,1.8);l.position.set(-4,7,z-36);scene.add(l)}
}
function tracery(){
 const t=procedural(1024,(c,n)=>{
 c.translate(512,512);c.fillStyle='#401819';c.fillRect(-512,-512,n,n)
 for(let k=0;k<12;k++){
 c.rotate(pi/6);
 for(let l=0;l<24;l++)for(let i=-4;i<4;i++){
 let r=l*20+24,step=pi/48,a=i*step;
 c.fillStyle=['#e98721','#ffaa27','#ffcc57','#f4ad42','#ffe88a','#ae3414','#c74e1e','#66282c','#275686'][l%7===0?7:Math.abs(i+.5)>2&&l>13?(l%3?5:8):Math.floor(rr(0,5))]
 c.beginPath();c.arc(0,0,r,a,a+step);c.arc(0,0,r+21,a+step,a,true);c.closePath();c.fill();c.strokeStyle='#51240d';c.lineWidth=2;c.stroke()
 }
 for(let y of [148,292,415]){
 c.fillStyle=y===292?'#942119':'#244669';c.strokeStyle='#ffd36d';c.lineWidth=4;c.beginPath();c.moveTo(0,y-39);c.lineTo(21,y);c.lineTo(0,y+39);c.lineTo(-21,y);c.closePath();c.fill();c.stroke()
 }
 }
 })
 const jewel=M(0xffffff,{map:t,emissiveMap:t,emissive:0xffd597,emissiveIntensity:.91})
 let y=27.18,z=15.34;
 put(new T.CircleGeometry(6.89,96),jewel,0,y,z,1,1,1)
 for(let [r,w,m,a] of [[7.5,.35,trim,.13],[7.12,.19,ochre,.35],[6.82,.13,brass,.25],[1.42,.21,trim,.46],[.98,.12,brass,.29],[.33,.1,trim,.44]])ring(0,y,z+a,r,w,m)
 for(let i=0;i<12;i++){
 let a=pi*i/6,b=a+pi/12
 ring(4.06*sin(a),y+4.06*cos(a),z+.31,1.03,.139,trim,0,0,-a,2.52)
 ring(4.06*sin(a),y+4.06*cos(a),z+.37,.86,.057,brass,0,0,-a,2.71)
 ring(5.72*sin(b),y+5.72*cos(b),z+.35,.69,.115,trim)
 rod(V(1.45*sin(b),y+1.45*cos(b),z+.29),V(5.09*sin(b),y+5.09*cos(b),z+.29),.132,ochre)
 for(let j=0;j<4;j++){let ang=a+j*pi/24;orb(7.5*sin(ang),y+7.5*cos(ang),z+.44,.134,ochre)}
 }
 for(let k=0;k<3;k++)arch(0,24,15.86,8.18+k*.42,13+k*.4,.46,.64,k%2?ochre:trim)
 for(let j=-2;j<=2;j++){
 let x=j*3.14,h=3.4+Math.abs(j)**2*.71
 panel(x,16.28+h/2,15.16,2.74,h,glass);
 arch(x,15.84+h,15.62,1.44,1.52,.21,.59,trim)
 for(let a of sides){cyl(x+a*1.41,16+h*.5,15.5,.2,h+.35,trim);cyl(x+a*.45,16+h*.5,15.36,.077,h,bronze)}
 }
 for(let j of sides){
 for(let k=0;k<2;k++){let x=j*(8.04+k*.71)
 cyl(x,14.6,15.76,.41,29.4,trim);for(let y of [1.8,3,12,15.8,23,24,28])cyl(x,y,15.76,.54,.33,ochre)}
 for(let k=0;k<3;k++){let z=14-k*1.22;bar(V(11*j,27,z),V(17*j,18,z),.87,trim);box(17*j,9,z,1.35,19,1.41,stone);finial(17*j,18,z,1.03,4)}
 }
}


function geometry(v,idx){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g
}
function firChristmas(){
 const x=-15,z=-4,h=15.7
 local(x,z,.1,()=>{
 cyl(0,7.7,0,.43,15.4,timber,.13)
 const v=[],idx=[],twig=M(0x1c402d,{side:T.DoubleSide})
 function point(x,y,z){v.push(x,y,z);return v.length/3-1}
 for(let i=0;i<23;i++){
 let f=i/23,r=5.46*(1-f)**.86,b=1.27+f*14.35
 for(let j=0;j<15;j++){
 let a=(j+i*.47)*tau/15+rr(-.092,.092),l=r*rr(.87,1.08),u=cos(a),w=sin(a),y=b+rr(-.24,.18)
 let p=(d,s,k)=>V(u*d-w*s,y+k,w*d+u*s)
 rod(p(0,0,.77),p(l,0,-.47),.119,timber,true)
 for(let k=0;k<12;k++){
 let d=l*(.19+.067*k),m=.89-1.35*d/l
 for(let j of sides){
 let length=(1.05-d/l*.62)*Math.min(1,l)*rr(.76,1.26),end=p(d+.39*length,length*j,m+rr(-.52,.18))
 let A=p(d,0,m),B=end.clone().sub(A)
 for(let t=0;t<10;t++){
 let pos=A.clone().addScaledVector(B,t*.095)
 for(let j=0;j<3;j++){
 let a=rr(0,tau),s=rr(.15,.34)*(1-t*.045)
 let b=point(pos.x-.049,pos.y,pos.z+.026),c=point(pos.x+.048,pos.y+.075,pos.z-.037)
 let e=point(pos.x+s*sin(a)+B.x*.2,pos.y+rr(-.22,.26),pos.z+s*cos(a)+B.z*.2)
 idx.push(b,c,e)
 }
 }
 if(k>4&&k<11&&rnd()<.29)oval(A.x,A.y+.21,A.z,length*.54,.144,length*.45,frost,.18,a,.04)
 }
 }
 let e=p(l,0,-.49)
 if(i%2===0&&j%2===0&&i<20){
 let r=rr(.14,.24);orb(e.x,e.y-.15,e.z,r,rnd()<.55?ruby:brass);cyl(e.x,e.y+r-.09,e.z,.056,.14,brass)
 }
 }
 }
 put(geometry(v,idx),twig,0,0,0,1,1,1)
 let velvet=M(0x98101d,{side:T.DoubleSide,emissive:0x2e0000})
 let vv=[],ii=[];
 for(let i=0;i<=480;i++){
 let t=i/480,a=t*8*pi,r=5.36*(1-t*.94)**.85-.085,y=1.45+13.4*t-.39*sin(a*4)
 vv.push(cos(a)*r,y,sin(a)*r,cos(a)*(r+.06),y+.37,sin(a)*(r+.06))
 if(i){let k=i*2;ii.push(k-2,k,k+1,k-2,k+1,k-1)}
 if(i%2===0)orb(cos(a)*r,y+.01,sin(a)*r,.044,brass)
 }
 put(geometry(vv,ii),velvet,0,0,0,1,1,1)
 for(let i=0;i<440;i++){
 let t=i/440,a=t*56.55,r=5.21*(1-t)**.83+rr(.0,.29),y=.97+t*14.44+.24*sin(a*5)
 orb(r*sin(a),y,r*cos(a),rr(.044,.085),i%3?lit:crystal)
 if(!(i%9))glow(r*sin(a),y,r*cos(a),1.75,.62)
 }
 star=new T.Group();star.position.set(x,h+.41,z);scene.add(star)
 for(let i=0;i<4;i++){let s=new T.Mesh(new T.OctahedronGeometry(1),i%2?brass:lit);s.scale.set(.24,i%2?.92:1.26,.22);s.rotation.z=i*pi/4;star.add(s)}
 orb(0,h+.41,0,.26,crystal);glow(0,h+.41,.3,6.3,.72)
 })
}
function hedge(x,z,r){
 for(let i=0;i<13;i++){
 let a=i*2.4,u=x+.61*r*sin(a),w=z+.61*r*cos(a),y=rr(.52,.91)*r;
 oval(u,y,w,.58*r,.69*r,.59*r,i%3?forest:leaf)
 oval(u,y+.61*r,w,.46*r,rr(.1,.24)*r,.47*r,frost)
 for(let q=0;q<5;q++){
 let angle=a+rr(-1.13,1.13)
 oval(u+.51*r*sin(angle),y+.29*r+rr(-.31,.31),w+.51*r*cos(angle),.12,.18,.23,q%2?leaf:forest,rr(-1,1),angle)
 }
 for(let j=0;j<3;j++)orb(u+.51*r*sin(a+j*.45),y+.29*r,w+.51*r*cos(a+j*.45),.071,ruby)
 }
}
function seat(x,z,a){
 local(x,z,a,()=>{
 box(0,1.03,0,4.66,.32,1.36,ochre);box(0,1.68,-.57,4.59,1.1,.35,trim);oval(0,2.26,-.55,2.42,.14,.33,frost)
 for(let j of sides){cyl(1.77*j,.55,0,.44,.94,trim,.77,8);box(j*2.18,1.42,0,.32,.72,1.36,trim);orb(2.18*j,1.77,.51,.18,brass)}
 for(let i=-3;i<=3;i++)ring(i*.56,1.69,-.36,.239,.061,ochre)
 })
}
function winterGarden(){
 for(let [x,z] of [[10,-4],[11,19],[-16,20],[-15,-4]]){
 for(let i=0;i<28;i++){
 let a=i*pi/17+.61
 if(x>0&&i>9&&i<17)continue
 hedge(x+6.7*sin(a),z+6.1*cos(a),rr(.62,1.02))
 }
 if(x>0||z>0){
 seat(x+1,z,-.44);seat(x+4,z+3,-1.14)
 fir(x+3.3,z-2.94,rr(5,8))
 for(let k=0;k<4;k++)hedge(x-3.4+k*1.16,z-3.66,.86)
 }
 }
 for(let i=0;i<2;i++)local(5.84+i*9.34,1.25-i*9.8,-.51,()=>{
 cyl(0,.3,0,.95,.55,trim,.77,8);cyl(0,1.34,0,.43,1.76,bronze,.71,8)
 box(0,2.23,0,1.84,.21,1.28,wood,0,0,.32)
 for(let s of sides){box(.42*s,2.39,0,.86,.14,1.17,ochre,0,.16*s,.32)
 for(let k=0;k<6;k++)box(s*.44,2.59-.052*k,-.39+.158*k,.58,.018,.029,bronze,0,.16*s,.32)}
 oval(0,3.31,-.62,.47,.73,.41,bronze);orb(0,3.98,-.59,.48,bronze)
 for(let s of sides){orb(.19*s,4,-.19,.15,brass);orb(.19*s,4,-.065,.072,black);oval(.42*s,3.26,-.64,.15,.55,.31,brass,.46);cyl(.31*s,4.38,-.59,.13,.34,bronze,0,6)}
 orb(0,3.85,-.105,.086,gold,1.54)
 })
 const boot=M(0x9e9292)
 for(let j=0;j<3;j++)for(let i=0;i<41;i++){
 let z=25-i*.97,x=(j===0?-8.12:j===1?1.65:18)+sin(i*.19)*.92+(i%2?.23:-.23)
 if(Math.hypot(x+4,z-9)<10)continue;
 oval(x,.014,z,.127,.017,.292,boot,0,rr(-.19,.19))
 }
}
function garlands(n,y){
 for(let i=0;i<n;i++){
 let x=(i-n/2)*5.3;festoon(x,x+5.3,y,3.35,.62)
 if(i%2)continue;
 box(x,y-2.38,3.31,1.44,4.64,.094,red)
 for(let j of sides)box(x+j*.65,y-2.38,3.39,.044,4.64,.06,brass)
 for(let k=0;k<4;k++)box(x,y-2.25,3.41,.069,1.18,.05,brass,0,k*pi/4)
 ring(x,y-2.25,3.44,.46,.04,brass)
 }
}


const orbits=[],splashes=[]
let poolMat,gem
function stag(){
 // bronze stag facing inward (-Z)
 oval(0,3.14,0,.34,.47,.87,bronze,.36)
 oval(0,3.72,-.67,.24,.65,.27,bronze,-.37)
 oval(0,4.15,-.94,.23,.251,.37,bronze,-.11)
 oval(0,4.08,-1.258,.15,.15,.28,bronze,-.2)
 oval(0,3.04,.79,.162,.32,.15,brass,.76)
 for(let s of sides){
 let pos=(x,y,z)=>V(x*s,y,z)
 function bone(a,b,r,m=bronze){rod(pos(...a),pos(...b),r,m,true);orb(...pos(...a).toArray(),r,m)}
 oval(.21*s,4.19,-1.07,.053,.063,.053,lit)
 oval(.24*s,4.28,-.77,.087,.16,.094,bronze,.41,0,-.68*s)
 oval(.19*s,2.83,.5,.193,.35,.26,bronze,-.31)
 bone([.21,2.79,.44],[.26,2.44,.69],.14)
 bone([.26,2.44,.69],[.26,2.08,.5],.084)
 bone([.23,3.33,-.45],[.34,3.17,-1.04],.122)
 bone([.34,3.17,-1.04],[.31,2.73,-.79],.073)
 orb(.31*s,2.73,-.79,.071,bronze,1.44)
 bone([.115,4.3,-.92],[.56,4.84,-.7],.055,brass)
 bone([.48,4.76,-.73],[.87,4.99,-.41],.032,brass)
 for(let k=0;k<4;k++)bone([.21+k*.15,4.42+k*.14,-.86+k*.074],[.22+k*.17,4.76+k*.16,-1.09+k*.088],.033,brass)
 for(let i=0;i<10;i++){
 let a=pos(.22,3.53-i*.043,-.41+i*.063),b=pos(.8+.45*cos(i*.18),4.57-.153*i,.95+.041*i)
 let mid=a.clone().lerp(b,.56);mid.y+=.12;
 rod(a,mid,.127,bronze);rod(mid,b,.121,i%3?bronze:brass,true)
 }
 }
}
function fountain(){
 local(-4,9,0,()=>{
 for(let [r,y,h,m] of [[6.82,.21,.29,trim],[6.52,.42,.17,ochre],[6.17,.6,.22,trim],[5.91,1,.83,trim],[6.06,1.41,.18,ochre],[5.99,1.56,.15,trim],[1.68,1.74,.53,trim],[1.53,2.08,.21,ochre],[1.25,2.88,1.44,slab],[1.42,3.67,.28,trim],[1.29,3.88,.21,ochre],[.51,4.28,.68,bronze]])cyl(0,y,0,r,h,m,1,8)
 for(let i=0;i<8;i++)local(0,0,(i+.5)*pi/4,()=>{
 box(0,1.66,5.364,4.51,.35,.41,ochre);box(0,1.83,5.364,4.62,.12,.52,trim);for(let k=-2;k<=2;k++){
 ring(k*.84,1.04,5.48,.293,.076,ochre)
 box(k*.84+.41,1.04,5.49,.101,.77,.1,bronze)
 oval(k*.84,1.91,5.43,.62,rr(.08,.18),.24,frost)
 }
 for(let j of sides)cyl(.37*j,2.98,1.17,.11,1.51,ochre)
 arch(0,3.11,1.18,.39,.45,.083,.14,brass)
 })
 for(let j=0;j<4;j++)local(0,0,pi/4+j*pi/2,()=>{
 box(0,1.31,5.91,1.79,1.44,1.61,trim);box(0,2.03,5.91,1.95,.17,1.81,ochre)
 local(0,5.91,0,stag)
 })
 poolMat=new T.ShaderMaterial({uniforms:{t:{value:0},lake:{value:files['alps.png']}},vertexShader:`
 varying vec3 w;
 void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
 uniform mat4 mirrorVP;uniform sampler2D mirrorTex;uniform float wet;uniform float t;uniform sampler2D lake;varying vec3 w;
 void main(){vec2 p=w.xz-vec2(-4.,9.);
 float d=length(abs(p)-vec2(1.9));float wave=sin(d*23.-t*6.)*exp(-1.7*d);
 float u=sin(p.x*6.+p.y*18.+t)*sin(p.y*23.-t*.71)+wave;
 vec3 r=reflect(normalize(w-cameraPosition),normalize(vec3(.07*u,1.,.1*sin(p.y*27.+t)+wave*.14)));
 vec3 c=texture2D(lake,vec2(.5+r.x*.43,.59+r.y*.29)).rgb*.34+vec3(.016,.048,.069);
 c+=vec3(.74,.31,.066)*exp(-abs(p.x+u*.67)*1.46)*(.69+.48*u);
 vec4 nd=mirrorVP*vec4(w,1.);
 vec2 uvR=nd.xy/nd.w*.5+.5+vec2(.009*u,.018*sin(p.y*22.+t)+.019*wave);
 float edge=smoothstep(.0,.06,min(min(uvR.x,uvR.y),min(1.-uvR.x,1.-uvR.y)));
 c=mix(c,texture2D(mirrorTex,uvR).rgb+vec3(.014,.026,.035),wet*edge*.78);
 c+=.39*abs(wave);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 put(new T.CircleGeometry(5.66,8),poolMat,0,1.644,0,1,1,1,-pi/2)
 })
 gem=new T.Mesh(new T.OctahedronGeometry(.55),crystal);gem.position.set(-4,6.94,9);scene.add(gem);glow(-4,6.94,9,7.5,.86)
 for(let i=0;i<5;i++){
 let g=new T.Group();g.position.copy(gem.position);scene.add(g)
 let r=1.43+i*.242
 let o=new T.Mesh(new T.TorusGeometry(r,i===3?.115:.048,8,96),brass);g.add(o)
 for(let k=0;k<24;k++){let a=tau*k/24,b=new T.Mesh(sphere,k%6?bronze:lit)
 b.position.set(r*cos(a),r*sin(a),0);b.scale.setScalar(k%6?.077:.143);g.add(b)}
 orbits.push(g)
 }
 cyl(-4,9.48,9,.075,.54,brass)
 for(let i=0;i<4;i++)box(-4,9.89,9,.075,1.31,.081,lit,0,i*pi/4)
 glow(-4,9.89,9,2.6)
 let stream=M(0xbddbee,{roughness:.16,transparent:true,opacity:.72,emissive:0x526e79})
 for(let i=0;i<4;i++){
 let a=i*pi/2+pi/4,pts=[]
 for(let k=0;k<=32;k++)pts.push(arcPoint(a,k/32))
 let tube=new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,.044,6)
 put(tube,stream,0,0,0,1,1,1)
 for(let k=0;k<3;k++){
 let circle=new T.Mesh(new T.RingGeometry(.91,1,40),new T.MeshBasicMaterial({color:0xffebb7,transparent:true,side:T.DoubleSide,depthWrite:false}))
 circle.position.copy(pts[32]);circle.position.y=1.66;circle.rotation.x=-pi/2;scene.add(circle);splashes.push(circle)
 }
 }
}
function arcPoint(a,t){
 let r=4.46-1.77*t;return V(-4+r*sin(a),4.04+.22*t-2.62*t*t,9+r*cos(a))
}
function magic(t){
 poolMat.uniforms.t.value=t;thaw(t);gem.rotation.set(t*.14,t*.72,0);gem.scale.setScalar(1+.121*sin(t*2))
 orbits.forEach((g,i)=>g.rotation.set(.15+i*.61+t*.096*(i%2?1:-1),i*1.2+t*.135,t*.19))
 splashes.forEach((s,i)=>{let r=(i/3+t*.78)%1;s.scale.setScalar(.13+r*.81);s.material.opacity=(1-r)*.63})
 for(let g of drops){let p=g.attributes.position;for(let j=0;j<p.count;j++){
 let a=Math.floor(j/90)*pi/2+pi/4,u=(j/90+t*1.23)%1,b=arcPoint(a,u)
 p.setXYZ(j,b.x+.09*sin(17*j)*u,b.y+.1*sin(2*j)*u,b.z+.08*cos(j*7)*u)}p.needsUpdate=true}
}


function blanket(nx,ny,make){
 let v=[],idx=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
 let a=v.length/3,p=make(i/nx,j/ny)
 v.push(p.x,p.y,p.z)
 if(j&&i)idx.push(a-nx-2,a-1,a,a,a-nx-1,a-nx-2)
 }
 put(geometry(v,idx),frost,0,0,0,1,1,1)
}
function roofSnow(w,h,d,y){
 for(let side of sides){
 let phi=rnd()*12,foot=w*.5,tilt=Math.atan2(h,foot)
 let shape=(z,t)=>{
 let q=.34*cos(z*.78+phi+t*13)+.21*sin(z*1.96+t*21)+.13*sin(z*4+t*17)+.07*sin(10*z+t*13)
 let pile=.86*Math.exp(-t*7)+.69*Math.exp(-((1-t)*26))
 let fold=.63*Math.exp(-((t-.39)**2)*74)*Math.pow(.5+.5*sin(z*.58+phi),2)
 return clamp(pile+.32*q+fold-.105,.0,1)
 }
 blanket(Math.ceil(d*6),48,(u,v)=>{
 let z=(u-.5)*(d-.08),t=Math.max(0,(v-.095)/.905),k=shape(z,t),edge=Math.min(1,Math.min(u,1-u)*39)
 let x=foot*(1-t),b=y+t*h+.31/Math.cos(tilt)
 let f=Math.min(v/.095,1)
 let off=k*edge*(.82+.22*f)*(.98+.15*sin(z*.93+phi))
 let bulge=(1-f)*pi
 return V(side*(x+off*(.28+.41*sin(bulge))),b-.095+off*(.24+.52*cos(bulge))+.025*sin(23*z+t*31)+.014*cos(13*z-t*68),z)
 })
 for(let i=0;i<d*3;i++){
 let z=rr(-d*.49,d*.49),k=shape(z,0)
 if(k>.56&&i%3===1){
 let len=.21+.61*(.5+.5*cos(i*45.2));
 cyl(side*(foot+.36),y+.25-len*.5,z,.009,len,ice,8,6)
 }
 if(k>.38)oval(side*(foot+.18),y+.45+k*.12,z,rr(.23,.43),rr(.16,.32),rr(.32,.86),frost,.09,0,-side*.52)
 }
 for(let i=0;i<d*.86;i++){let z=rr(-d*.48,d*.48),k=shape(z,0)
 if(k>.43){let h=rr(.2,1.07);put(taperG,ice,side*(foot+.35),y+.23-h/2,z,.081,h,.081,pi)}}
 }
}
function capSnow(x,y,z,r,h){
 let phi=rnd()*tau
 blanket(168,56,(u,v)=>{
 let a=u*tau,f=Math.min(1,v/.1),t=Math.max(0,(v-.1)/.9)
 let cover=.86*Math.exp(-t*10)+.63*Math.pow(.5+.5*sin(a*3+phi+2*t),4)*Math.pow(1-t,2)
 let noise=(.119*cos(a*18+t*24)+.106*sin(a*11+t*33)+.036*cos(36*a+t*39))*(1-t)
 let d=Math.max(0,cover+noise*.61-.098)
 let rad=r*(1-.988*t)-.065+d*(.56+.23*sin(f*pi))
 return V(x+sin(a)*rad,y+t*h+d*(f-.35),z+cos(a)*rad)
 })
 for(let k=0;k<r*3.6;k++){
 let a=rnd()*tau,l=rr(.24,1.12)
 put(taperG,ice,x+sin(a)*(r+.21),y-l/2,z+cos(a)*(r+.21),rr(.05,.1),l,.064,pi)
 }
}
function dormer(){
 local(-36.12,4.1,pi/2,()=>{
 box(0,18.42,-1.6,3.58,4.21,3.3,stone)
 panel(0,19.28,.091,2.17,2.3,glass)
 for(let i of sides){box(1.4*i,19,.21,.35,4.18,.43,trim);finial(i*1.47,20.88,.32,.27,1.12)
 bar(V(0,23.18,.43),V(i*2.24,20.38,.43),.31,trim)
 for(let j=0;j<19;j++)oval(i*(2.14+rr(-.31,.31)),17.49+j*.212,-j*.18,rr(.45,.8),rr(.27,.48),rr(.62,1.27),frost,.87)
 }
 arch(0,20.27,.34,1.21,1.57,.21,.48,trim)
 local(0,-2.14,0,()=>gable(4.43,2.75,5.04,20.47))
 finial(0,23.28,.31,.38,1.56)
 })
}


function roofDetail(){
 meltwater();
 const tileShades=[0x707685,0x666e7d,0x595e69,0x70707a].map(c=>M(c,{roughness:.61,map:texture('roof_slates_02Diffuse.jpg',.22,.22)}))
 for(let j=0;j<17;j++){
 let t=(j+.49)/17
 for(let i=0;i<42;i++){
 let z=-24+i*.625+(j%2)*.3125
 box(34+6*t-.263,19+7*t+.243,z,.645,.133,.61,tileShades[Math.floor(rnd()*4)],0,.91)
 }
 }
 for(let i=0;i<52;i++){
 let t=rr(.04,.57),z=rr(-9,-4.6)+.92*sin(t*5)
 let amt=clamp(.96-1.24*t-.16*(z+7)**2,.0,1)
 if(amt>.03)oval(34+6*t-.24,19+7*t+.28,z,.92,.48*amt,.82*amt,frost,.08,.04,.861)
 }
 for(let j=0;j<22;j++){
 let t=(j+.43)/22,r=5.148*(1-.988*t),n=Math.max(8,Math.round(10*r))
 for(let i=0;i<n;i++){
 let a=tau*(i+j*.5)/n
 local(35.1,-20.31,a,()=>{box(0,21.6+t*10,r+.042,tau*r/n,.62,.113,tileShades[Math.floor(rnd()*4)],0,0,-.54)})
 }
 }
 frost.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 snowP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 snowP=(instanceMatrix*vec4(position,1.)).xyz;`)
 s.fragmentShader='varying vec3 snowP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float crystal=fract(sin(dot(floor(snowP*68.),vec3(17.9,89.5,33.17)))*437.2);
 float drift=.5+.5*sin(snowP.z*1.47+.65*sin(snowP.x*2.5)+snowP.y*3.1);
 diffuseColor.rgb*=mix(vec3(.72,.82,.98),vec3(.95,.97,1.),drift)*(.9+.14*crystal);
 diffuseColor.rgb+=.35*smoothstep(.982,1.,crystal);
 `)
 }
}


const drips=[]
function meltwater(){
 for(let k=0;k<23;k++){
 let z=rr(-15.9,-4.9),speed=rr(.08,.23),start=rr(0,1)
 let drop=new T.Mesh(sphere,ice);drop.position.set(33.54,19,z);drop.scale.set(.036,.069,.036)
 scene.add(drop);drips.push({drop,start,speed})
 }
}
function thaw(t){for(let {drop,start,speed} of drips){
 let u=(t*speed+start)%1
 drop.visible=u<.19;drop.position.y=19.06-56*u*u;drop.position.x=33.52-.51*u
}}



const roomNames=['学院庭院','圣诞大礼堂','星轨藏书阁','炉火休息室']
let active=0,busy=false,inside=null
const mapDialog=$('invite'),cover=$('entry'),cine=new T.PerspectiveCamera(49,1,.07,115)
const rooms=new Map()
function object(parent,geo,mat,p){
 const o=new T.Mesh(geo,mat);parent.add(o);if(p)o.position.copy(p);return o
}
function unit(parent,p){let g=new T.Group();parent.add(g);if(p)g.position.copy(p);return g}
const orbG=new T.SphereGeometry(1,20,14)
function ball(parent,m,x,y,z,w,h=w,d=w){
 let o=object(parent,orbG,m,V(x,y,z));o.scale.set(w,h,d);return o
}
function cube(parent,m,x,y,z,w,h,d){
 let o=object(parent,base,m,V(x,y,z));o.scale.set(w,h,d);return o
}
function beam(parent,c,p,power,range){let l=new T.PointLight(c,power,range);l.position.copy(p);parent.add(l);return l}
function haze(parent,p,r,color,alpha){
 let s=new T.Sprite(new T.SpriteMaterial({color,map:can,depthWrite:false,opacity:alpha,blending:T.AdditiveBlending}))
 s.position.copy(p);s.scale.setScalar(r);parent.add(s);return s
}

const keys=new Set(),stick={x:0,y:0}
let walkX,walkY,walkZ,heading,tilt,fo,zoomGoal,floorNo=0
function resetRoom(){
 if(!inside)return
 teleport(inside.start)
}
function worldBuilder(id){
 const world=new T.Scene(),events=[],obstacles=[]
 const room={world,start:[],events,obstacles,update(t){for(let f of events)f(t)}}
 const at=(x,y,z)=>pivot?V(x,y,z).applyMatrix4(pivot):V(x,y,z)
 function block(x,z,w,d,level=0){
 let c=at(x,0,z),b=at(x+1,0,z).sub(c)
 obstacles.push([c.x,c.z,w*.5+.23,d*.5+.23,b.x,b.z,level])
 }
 function scaled(x,y,z,s,fn){let p=pivot;pivot=new T.Matrix4().makeScale(s,s,s);pivot.setPosition(x,y,z);if(p)pivot.premultiply(p);fn();pivot=p}
 function sample(x,y){
 let t=texture('Ornaments.png',.488,y?.46:.52);t.offset.set(x*.5+.006,y?.534:.005)
 return M(0xffffff,{map:t,bumpMap:t,bumpScale:.016,roughness:.73,side:T.DoubleSide})
 }
 const rug=sample(0,1),carve=sample(1,1),marble=sample(0,0),night=sample(1,0)
 night.emissiveMap=night.map;night.emissive.set(0xd6deff);night.emissiveIntensity=.51
 marble.roughness=.34
 const oak=M(0xc69a79,{map:texture('walnut.jpg',1.2,.72),roughness:.53}),ebony=M(0x42271f)
 const linen=col=>M(col,{map:texture('weave.jpg',1,1),bumpMap:texture('weave.jpg',2,2),bumpScale:.012})
 const wine=linen(0xe52b48),moss=linen(0x519976),pearl=M(0xffe9ce),litGold=basic(0xffdb83),fireGold=basic(0xff9731)
 const aged=M(0xc39e85,{map:texture('rock_face_03Diffuse.jpg',1.5,4)}),darkGold=M(0xc99044,{roughness:.36,metalness:.27,emissive:0x331803})
 const sea=M(0x173947),rich=M(0xa21627,{roughness:.42}),pale=M(0xe6c28e)
 const silk=[wine,moss,rich,sea],spines=[0xb9603f,0x464151,0x276468,0x703230,0x452322,0x966637,0x7e2235,0x233948].map(c=>M(c))
 const covers=sides.map(s=>{const t=texture('Folios.jpg',.489,.431);t.offset.set(s<0?.005:.505,.565);return M(0xffffff,{map:t})})
 const pages=sides.map(s=>{const t=texture('Folios.jpg',.486,.538);t.offset.set(s<0?.005:.506,.014);return M(0xfff7ed,{map:t})})
 const fade=col=>new T.MeshBasicMaterial({color:col,map:can,transparent:true,opacity:.8,depthWrite:false})
 const contact=fade(0x130805),reflection=fade(0xff9421)
 reflection.blending=T.AdditiveBlending;reflection.opacity=.21
 const flat=(x,y,z,w,d,m,angle=0)=>put(plane,m,x,y,z,w,d,1,-pi/2,angle)
 const foot=(x,z,w,d,y=.015)=>flat(x,y,z,w,d,contact)
 const halo=(x,y,z,r,alpha=.45)=>haze(world,at(x,y,z),r,0xff9923,alpha)
 function lamp(x,y,z,power,range,color=0xffa94f){let l=beam(world,color,at(x,y,z),power,range);l.decay=1.64;return l}
 const shade=new T.HemisphereLight(0xffeee7,0xbb9487,id===2?1.24:1.02)
 world.add(shade)
 const moon=new T.DirectionalLight(0xb0ccff,id===3?.45:.76)
 moon.position.set(-9,15,-7);world.add(moon)
 world.fog=new T.FogExp2(id===2?0x374b61:0x5a3741,id===3?.013:.017)
 const skymap=files['alps.png'].clone();skymap.repeat.set(1,.61);skymap.offset.set(.0,.28)
 let outside=object(world,new T.SphereGeometry(85,64,32),new T.MeshBasicMaterial({map:skymap,side:T.BackSide,color:0x81aaff,fog:false}))
 outside.rotation.y=1.21
 function dust(count,R,height){
 let g=new T.BufferGeometry(),p=new Float32Array(count*3),a=[]
 for(let i=0;i<count;i++)a.push([rr(-R,R),rnd()*height,rr(-R,R),rr(.07,.3)])
 g.setAttribute('position',new T.BufferAttribute(p,3))
 let o=new T.Points(g,new T.PointsMaterial({size:.066,transparent:true,map:can,color:0xffd980,blending:T.AdditiveBlending,depthWrite:false}))
 o.frustumCulled=false;world.add(o)
 events.push(t=>{a.forEach(([x,y,z,v],i)=>p.set([x+sin(t*v+i)*.48,(y+t*v)%height,z],i*3));g.attributes.position.needsUpdate=true})
 }
 function star(x,y,z,r,m=litGold){
 for(let i=0;i<4;i++)oval(x,y,z,.084*r,i%2?.67*r:r,.083*r,m,0,0,i*pi/4)
 orb(x,y,z,r*.15,crystal)
 }
 function candle(x,y,z,h=.34,r=.045,gl=true){
 cyl(x,y+h/2,z,r,h,pearl);cyl(x,y,z,r*1.55,.045,brass)
 orb(x,y+h+.065,z,r*.69,crystal,2.4)
 if(gl)halo(x,y+h+.05,z,r*23,.65)
 }
 function candelabrum(x,y,z,h=1){
 scaled(x,y,z,h,()=>{
 cyl(0,.032,0,.145,.062,bronze,.72);cyl(0,.27,0,.037,.48,brass)
 orb(0,.31,0,.083,bronze);candle(0,.52,0,.32,.04)
 for(let j of sides){
 rod(V(0,.19,0),V(j*.24,.36,0),.018,brass);candle(j*.24,.36,0,.29,.039,false)}
 })
 }
 function swags(x,y,z,w,dip=.5){
 const n=Math.floor(w*12)
 for(let i=0;i<=n;i++){
 let f=i/n,u=x+w*(f-.5),v=y-dip*sin(f*pi)
 oval(u,v,z,.19,.113,.1,i%2?forest:leaf,rr(-.4,.4),0,rr(-.65,.65))
 if(i%4===0)orb(u,v-.059,z+.084,.053,i%8?ruby:brass)
 if(i%3===0)orb(u,v+.017,z+.11,.029,litGold)
 }
 for(let j of sides){
 oval(x+j*.144,y-dip,z+.126,.18,.109,.069,rich,0,0,j*.31)
 box(x+j*.086,y-dip-.195,z+.11,.097,.44,.043,rich,0,.34*j)}
 orb(x,y-dip,z+.169,.069,brass)
 }
 function trunk(x,z,h,r){
 cyl(x,h*.5,z,r,h,aged,.94,16)
 for(let j=0;j<8;j++)local(x,z,pi*j/4,()=>cyl(0,h*.48,r*.89,r*.24,h*.94,trim,1,8))
 for(let [y,w,l] of [[.04,1.65,.08],[.1,1.39,.12],[.16,1.22,.03],[.8,1.25,.021],[.86,1.26,.08],[.91,1.5,.041],[.964,1.65,.057]]){
 cyl(x,h*y,z,r*w,l*h,trim,1,12);cyl(x,h*(y+l*.5),z,r*w+.01,.04,brass,1,12)}
 foot(x,z,r*6,r*6)
 }
 function frontDoor(w=3.3,h=4.3){
 box(0,h/2,0,w,h,.25,oak)
 for(let j of sides){
 for(let k=0;k<2;k++)panel(j*w*.25,h*(.269+k*.456),.137,w*.45,h*.417,carve)
 box(j*w*.51,h*.5,.09,.19,h,.26,brass)
 ring(j*.23,h*.412,.257,.105,.022,brass);orb(j*.23,h*.428,.243,.047,gold)
 }
 box(0,h*.5,.144,.079,h,.062,bronze)
 for(let y of [.12,h*.49,h-.1])box(0,y,.159,w,.137,.077,bronze)
 arch(0,h-.25,.17,w*.53,1.65,.18,.28,trim)
 swags(0,h+.19,.37,w,.36);star(0,h+.57,.33,.49)
 }
 function opening(w,h,baseY,peak,wide){
 // Open window bay, mouldings, moulded arch and leaded diamond panes.
 let r=w/2
 for(let j of sides){
 box(j*(wide+w)/4,(h+baseY)/2,0,(wide-w)/2,h+baseY,.55,stone)
 box(j*r,baseY+h*.5,.21,.165,h,.24,trim)
 }
 box(0,baseY/2,0,w,baseY,.61,stone)
 box(0,baseY,.17,w+.38,.174,.72,aged)
 for(let k=0;k<25;k++){
 let f=k/25,b=(1-f)*r*Math.sqrt(1+f*.45),y=baseY+h+peak*(f+.02)
 for(let j of sides)box(j*(wide+2*b)*.25,y,0,wide/2-b+.006,peak*.041,.52,stone)
 }
 arch(0,baseY+h,.26,r,peak,.15,.25,trim)
 for(let j of sides){box(j*r/3,baseY+h*.5,.17,.081,h,.132,trim);arch(j*r*.5,baseY+h-.22,.19,r*.5,peak*.48,.081,.14,trim)}
 ring(0,baseY+h+peak*.48,.24,peak*.22,.064,brass)
 for(let j=1;j<=3;j++)box(0,baseY+h*j/3,.095,w,.048,.07,bronze)
 for(let k=-15;k<16;k++)for(let s of sides){
 let a=k*w/7,b=h*.71
 let t0=Math.max(0,(-r-a)/b),t1=Math.min(1,(r-a)/b)
 if(t1>t0)rod(V(s*(a+b*t0),baseY+h*t0,.008),V(s*(a+b*t1),baseY+h*t1,.008),.009,lead)
 }
 }
 function shelf(w,h,rows,detail=true){
 box(0,h/2,-.13,w,h,.23,ebony)
 for(let j of sides)box(j*w*.49,h/2,.105,.11,h,.47,oak)
 for(let k=0;k<=rows;k++){
 let y=k*h/rows
 box(0,y,.12,w,.083,.49,oak);box(0,y,.369,w,.018,.025,bronze)
 if(k===rows)break
 for(let u=-w/2+.115;u<w/2-.19;){
 let a=rr(.069,.177),v=(h/rows-.052)*rr(.62,.98),z=rr(.147,.2)
 box(u+a/2,y+.043+v/2,z,a-.007,v,.26,spines[Math.floor(rnd()*8)])
 if(detail||rnd()<.34)for(let d of [.16,.82])box(u+a/2,y+.044+v*d,z+.133,a*.89,.014,.009,darkGold)
 u+=a
 }
 }
 }
 function tome(x,y,z,s){
 scaled(x,y,z,s,()=>{
 for(let j of sides){
 box(j*.27,.091,0,.583,.069,.775,rich,0,.27*j)
 box(j*.27,.14,0,.562,.103,.753,pearl,0,.27*j)
 put(plane,pages[j===1?1:0],j*.268,.203,0,.561,.738,1,-pi/2,0,0,new T.Quaternion().setFromEuler(new T.Euler(-pi/2,0,.27*j,'ZXY')))
 }
 })
 }
 function tree(x,z,h){
 block(x,z,.55*h,.55*h)
 foot(x,z,h*.92,h*.92)
 scaled(x,0,z,h/5,()=>{
 cyl(0,.57,0,.21,1.14,oak)
 for(let i=0;i<16;i++){
 let f=i/16,r=1.43*(1-f)**.85,y=.38+4.17*f
 cyl(0,y+.48,0,.9*r,.97,forest,0,16)
 for(let j=0;j<16;j++)local(0,0,i*.59+j*pi/8,()=>{
 let a=r*rr(.82,1.09)
 oval(0,y+.122,a*.64,.092,.079,a*.52,j%3?forest:leaf,.43)
 for(let s of sides)put(plane,branch,0,y+.126,a*.66,.48,a*1.35,1,-1.17,.157*s,.67*s)
 if(!(j%3)){orb(0,y-.026,a*1.14,.081,j%2?ruby:brass);cyl(0,y+.058,a*1.14,.021,.067,gold)}
 if(j%2)orb(0,y+.047,a*1.17,.038,crystal)
 })
 }
 for(let j=0;j<224;j++){
 let f=j/224,a=f*35,y=.46+4*f,r=1.6*(1-f)**.82+.025
 orb(r*cos(a),y+.084*sin(a*4),r*sin(a),.032,j%3?litGold:lit)
 if(j%15===0)halo(r*cos(a),y,r*sin(a),.44*h/5,.83)
 }
 for(let i=0;i<148;i++){let f=i/148,a=f*tau*3.5,r=1.51*(1-f)**.84+.09
 oval(r*cos(a),.72+3.57*f-.14*sin(4*a),r*sin(a),.049,.044,.169,rich,.25,-a)}
 cyl(0,4.81,0,.028,.68,brass)
 star(0,5,0,.43);halo(0,5,0,h*.44,.69)
 for(let i=0;i<12;i++)local(0,0,i*2.4,()=>{
 let d=rr(.98,1.53),b=rr(.24,.5)
 box(0,b*.5,d,b*1.21,b,b,silk[i%4]);box(0,b*.5,d,.057,b+.023,b+.02,brass);box(0,b*.5,d,b*1.22,b+.02,.049,brass)})
 })
 }
 function globe(x,y,z,r){
 let g=unit(world,at(x,y,z))
 let sun=object(g,new T.OctahedronGeometry(r*.19),crystal)
 halo(x,y,z,r*2.46,.83)
 for(let i=0;i<5;i++){
 let tilt=unit(g),radius=r*(1-.079*i)
 object(tilt,new T.TorusGeometry(radius,r*.019,8,84),brass)
 for(let k=0;k<16;k++){let a=tau*k/16;ball(tilt,k%4?bronze:litGold,radius*cos(a),radius*sin(a),0,r*.029)}
 events.push(t=>tilt.rotation.set(.19+i*.56,t*.072*(i%2?1:-1)+i*.64,.32+i*.26))
 }
 events.push(t=>sun.rotation.y=t*.46)
 }


 function rosette(x,y,z,r,m=rose){
 put(new T.CircleGeometry(1,64),m,x,y,z,r,r,1)
 for(let [f,w,c] of [[1,.068,aged],[.938,.021,brass],[.85,.02,bronze],[.35,.029,bronze],[.21,.024,brass]])ring(x,y,z+.05,f*r,w*r,c)
 for(let i=0;i<14;i++){
 let a=i*tau/14
 ring(x+.633*r*sin(a),y+.633*r*cos(a),z+.052,.137*r,.014*r,bronze,0,0,-a,2.13)
 orb(x+.91*r*sin(a),y+.91*r*cos(a),z+.122,.036*r,brass)
 }
 star(x,y,z+.18,r*.29)
 }
 function lantern(x,y,z,s=1){
 scaled(x,y,z,s,()=>{
 cyl(0,0,0,.125,.37,litGold,1,8)
 for(let i=0;i<6;i++)cyl(.128*cos(i*pi/3),0,.128*sin(i*pi/3),.016,.42,bronze)
 for(let j of sides)cyl(0,j*.21,0,.186,.078,brass,1,8)
 cyl(0,.336,0,.178,.18,bronze,.18,8)
 ring(0,.472,0,.06,.013,brass);halo(0,0,0,2*s,.64)
 })
 }
 function floor(w,d){
 box(0,-.135,0,w,.248,d,slab)
 for(let i=0;i<w;i+=2)for(let j=0;j<d;j+=2){
 let x=1+i-w/2,z=1+j-d/2
 flat(x,0,z,2,2,(id===1&&Math.abs(x)>1.5)?slab:marble)
 }
 if(id===1)for(let j of sides){
 box(2.025*j,.004,0,.086,.016,31.95,brass)
 box(2.128*j,.004,0,.036,.016,31.95,bronze)
 }
 }
 function vault(w,a,z,h,peak){
 for(let j of sides){
 let p=V(j*w,0,0)
 for(let k=1;k<=12;k++){
 let t=k*pi/24,q=V(j*w*(cos(t)*.72+.28*(1-k/12)),peak*sin(t)*(.76+.24*k/12),0)
 let a0=Math.atan2(q.y-p.y,q.x-p.x)
 box((q.x+p.x)/2,h+(q.y+p.y)/2,z,p.distanceTo(q)+.05,.124,a+.03,night,0,a0)
 p=q
 }
 }
 for(let j of sides){
 arch(0,h,z+j*a/2,w,peak,.36,.43,aged)
 arch(0,h,z+j*(a/2-.26),w-.08,peak-.11,.105,.081,brass)
 let ang=Math.atan2(a/2,w)
 local(0,z,ang*j,()=>arch(0,h,0,Math.hypot(w,a/2)-.17,peak-.16,.17,.21,bronze))
 }
 orb(0,h+peak-.26,z,.37,brass);star(0,h+peak-.81,z,.51)
 }
 function banner(x,z,y,s){
 scaled(x,y,z,s,()=>{
 box(0,0,0,1.01,2.32,.065,rich)
 for(let j of sides)box(.46*j,0,.044,.029,2.34,.024,brass)
 box(0,-1.162,0,1.05,.079,.078,brass);star(0,-.18,.072,.44,brass)
 swags(0,1.12,.16,1.38,.33)
 })
 }
 function cup(x,y,z){
 cyl(x,y+.008,z,.07,.015,brass)
 cyl(x,y+.086,z,.017,.15,brass);cyl(x,y+.188,z,.041,.088,brass,2)
 cyl(x,y+.251,z,.082,.052,ruby,.95);ring(x,y+.28,z,.077,.008,brass,pi/2)
 }
 function banquetTable(x,z,n){
 local(x,z,0,()=>{
 let len=n*1.06
 block(0,0,3.11,len);foot(0,0,6.85,len*1.51)
 box(0,.828,0,1.83,.156,len,oak)
 box(0,.913,0,.66,.027,len+.014,wine)
 for(let s of sides){
 box(.92*s,.854,0,.038,.043,len,brass)
 box(0,.64,s*len/2,.652,.55,.038,wine)
 star(0,.588,s*(len/2+.029),.22,brass)
 box(s*1.317,.44,0,.456,.146,len,oak)
 box(s*1.317,.532,0,.41,.054,len-.029,wine)
 box(s*.777,.641,0,.085,.2,len,carve)
 for(let i=0;i<n;i++){
 let z=(i+.5)*1.06-len*.5
 if(!(i%2)||i===n-1){
 for(let [xx,h,r] of [[.735,.778,.097],[1.323,.424,.077]]){
 cyl(s*xx,h/2,z,r,h,oak,.7,8);cyl(s*xx,.072,z,r*1.3,.144,bronze,1,8);orb(s*xx,h*.696,z,r*1.22,oak)}
 }
 let u=s*.618
 cyl(u,.914,z,.231,.029,brass);cyl(u,.936,z,.212,.024,pearl)
 ring(u,.949,z,.187,.006,brass,pi/2)
 if(i%3)box(u,.969,z,.22,.045,.146,wine,.29)
 else oval(u,.99,z,.119,.06,.088,ochre)
 for(let k of sides){box(u,.925,z+k*.267,.286,.022,.029,brass);oval(u-.127*s,.931,z+k*.267,.07,.009,.034,brass)}
 cup(.392*s,.914,z+.306)
 }
 }
 for(let i=0;i<n;i++){
 let z=(i+.5)*1.06-len/2
 if(i%3===0)candelabrum(0,.931,z,1.14)
 else{
 cyl(0,.971,z,.304,.064,brass)
 if(i%3===1){oval(0,1.099,z,.215,.161,.274,wood)
 for(let j of sides){oval(j*.158,1.107,z+.119,.102,.088,.226,ochre,0,-j*.38);orb(j*.242,1.155,z+.332,.048,pearl)}}
 else for(let j=0;j<27;j++){
 let a=j*2.4,r=.241*(1-j/36)
 orb(sin(a)*r,1.05+j*.008,z+r*cos(a),.063,[ruby,ochre,rich,leaf][j%4])}
 }
 }
 })
 }
 if(id===1){
 room.start=[0,1.66,10.8,0,.173];room.limit=[8.42,15.28]
 room.views=[[7.76,1.69,2,1.27,.25],[0,2.51,-13,pi,.17]]
 floor(20,32)
 for(let s of sides)for(let i=0;i<8;i++){
 let z=i*4-14
 local(s*9.6,z,-s*pi/2,()=>{
 opening(3.1,6.19,.97,2.38,4)
 box(0,13,0,4,7,.65,stone)
 arch(0,6.33,.45,1.87,3.48,.23,.31,aged)
 swags(0,4.5,.52,4,.91)
 lantern(-1.96,4.26,1.04,1.43)
 banner(-1.96,.8,2.78,.95)
 })
 trunk(s*8.94,z-2,8.33,.41)
 flat(7.94*s,.023,z-1,1.45,4,reflection)
 }
 for(let i=0;i<8;i++)vault(9.1,4,i*4-14,8.22,6.56)
 for(let j of sides)local(0,16*j,j>0?pi:0,()=>{
 box(0,7.54,-.32,19.5,15.35,.65,stone)
 rosette(0,8.96,.074,3.44,j<0?rose:clockface)
 for(let k of [-8,-5,5,8]){
 trunk(k,.43,8.4,.437);banner(k,.982,4.37,1.5)}
 for(let k=-3;k<=3;k++){
 if(j>0&&Math.abs(k)<2)continue
 let x=k*1.16
 panel(x,3.62,.057,.992,3.69,glass)
 arch(x,5.38,.24,.57,.83,.093,.17,brass)
 for(let u of sides)cyl(x+u*.565,3.619,.21,.079,3.69,trim)
 }
 if(j>0)frontDoor()
 swags(0,6.18,.46,8,.87)
 })
 for(let i=0;i<6;i++)box(0,.071+i*.14,-13.17-i*.194,9,.142+i*.28,5.62-i*.39,aged)
 room.height=(x,z)=>Math.abs(x)<4.51?clamp((-z-10.36)*.392,0,.84):0
 for(let j of sides){
 tree(j*5.91,-11.52,7.16)
 for(let z of [-4.83,5.34])banquetTable(j*3.83,z,8)
 for(let z of [-8,-1,7])lamp(3.38*j,3.38,z,27,9)
 for(let z=-10;z<11;z+=3.5)flat(j*2.26,.024,z,1.04,5,reflection)
 }
 lamp(0,5.1,-13.6,69,10)
 for(let u of [-3.69,-1.58,1.58,3.69])for(let v of [-14.89,-14.21]){
 cyl(u,1.12,v,.086,.583,oak);orb(u,1.161,v,.109,brass)
 }
 box(0,1.119,-14.15,7.826,.486,.11,carve)
 box(0,1.37,-14.54,8,.14,1,oak);block(0,-14.54,8,1.12)
 for(let k=-3;k<=3;k++){
 box(k,1.759,-15.17,.91,1.87,.212,carve)
 candelabrum(k,1.44,-14.24,.94)}
 globe(0,8.51,-2.41,2.72)
 for(let i=0;i<132;i++){
 let x=rr(-7,7),y=rr(4.14,10.6-.42*Math.abs(x)),z=rr(-13,14)
 if(i%6===0){cyl(x,(y+13)*.5,z,.009,13-y,bronze);star(x,y,z,rr(.175,.39))}
 else candle(x,y,z,rr(.187,.4),.036,i%3===1)
 }
 dust(1700,13,13)
 }


 function rail(x,z,a,w,y,stoneRail=false){
 local(x,z,a,()=>{
 box(0,.089,0,w+.06,.178,.214,stoneRail?aged:oak)
 box(0,1,0,w+.07,.13,.19,oak)
 box(0,.912,0,w+.07,.036,.164,brass)
 let n=Math.max(1,Math.round(w/.48))
 for(let i=0;i<n;i++){
 let x=w*((i+.5)/n-.5)
 for(let j of sides)bar(V(x,.32,0),V(x+j*w/n*.47,.759,0),.039,bronze)
 ring(x,.68,0,w/n*.47,.036,stoneRail?aged:darkGold,0,0,0,1.31)
 cyl(x-w/n*.5,.52,0,.043,.9,stoneRail?trim:oak)
 orb(x-w/n*.5,.59,0,.074,brass)
 }
 },y)
 }
 function desk(x,y,z,ang){
 local(x,z,ang,()=>{
 block(0,0,2.64,1.1,Math.round(y/5))
 box(0,.791,0,2.64,.139,1.12,oak)
 for(let j of sides){
 box(0,.742,.56*j,2.65,.029,.035,brass)
 for(let s of sides){
 cyl(j*1.13,.37,s*.416,.103,.74,oak,.74)
 orb(j*1.13,.55,s*.416,.123,bronze)}
 }
 tome(.188,.872,.031,.95)
 for(let i=0;i<5;i++)box(-.918,.92+i*.107,.196,.57,.104,.46,covers[i%2],rr(-.22,.22))
 cyl(-.829,1.33,-.303,.023,.88,brass)
 ring(-.535,1.65,-.309,.289,.022,brass)
 cyl(-.265,1.66,-.305,.236,.214,bronze,.28)
 orb(-.265,1.55,-.31,.091,litGold)
 halo(-.265,1.56,-.31,.85,.68)
 lamp(-.265,1.446,-.31,1,2)
 candle(.874,.866,.1,.38);candle(1.08,.865,-.06,.231)
 },y)
 }
 if(id===2){
 room.start=[1.19,6.66,7.37,.207,.064]
 room.views=[[1.85,1.68,4.21,.4,.43],[1.44,11.69,-6.927,pi-.2,-.392]]
 room.radius=9.63
 floor(22,22)
 for(let f=0;f<3;f++){
 let h=f*5
 if(f){
 let g=new T.RingGeometry(6.64,11,96)
 for(let u of [0,-.36])put(g,marble,0,h+u,0,1,1,1,-pi/2)
 for(let i=0;i<64;i++)local(0,0,tau*i/64,()=>{
 box(0,h-.18,6.68,.665,.38,.117,carve)
 box(0,h-.08,6.61,.672,.046,.074,brass)
 let a=tau*i/64
 if(!((f===1&&Math.abs(a-2.69)<.178)||(f===2&&Math.abs(a-5.83)<.178)||(f===1&&Math.abs(a-3.72)<.178)))rail(0,6.67,0,.656,h)
 })
 }
 for(let i=0;i<16;i++){
 let a=tau*i/16
 local(0,0,a+pi,()=>{
 let win=(i>=10&&i<=12)||(i===8&&f===2)
 local(0,-10.51,0,()=>{
 if(win)opening(3.65,2.87,.65,1.48,4.2)
 else{
 box(0,2.48,-.23,4.25,5.04,.34,stone)
 if(!f&&i===0)frontDoor(2.46,3.12)
 else{
 shelf(3.96,4.27,8,f===1)
 panel(0,4.58,.14,4,.636,carve)
 for(let k of sides)box(1.97*k,2.4,.27,.17,4.89,.35,aged)
 }
 }
 arch(0,3.39,.559,1.964,1.39,.158,.223,trim)
 arch(0,3.38,.69,1.93,1.25,.077,.083,brass)
 })
 local(0,0,pi/16,()=>{
 trunk(0,-9.94,4.84,.247)
 lantern(0,2.812,-9.41,1.05)
 trunk(0,-8.99,4.92,.16)
 })
 arch(0,3.69,-8.77,1.764,1.02,.163,.26,aged)
 if(f){
 swags(0,.084,-6.46,2.62,.441)
 if(i%2)lantern(0,1.247,-6.668,.723)
 if(i%4===2)lamp(0,2.53,-8.5,18,8)
 }
 },h)
 }
 }
 for(let f=0;f<=1;f++){
 let a0=.579+pi*f,da=2.11/32
 for(let i=0;i<32;i++){
 let a=a0+i*da,h=f*5+5*(i+1)/32
 local(0,0,a,()=>{
 box(0,h-.187,5.47,.448,.356,2.26,aged)
 box(0,h-.028,5.48,.439,.081,1.28,wine);box(-.208,h-.111,5.48,.055,.21,1.28,wine)
 box(-.17,h+.016,5.48,.032,.026,1.29,brass)
 for(let r of [4.37,6.51]){
 if(r>5&&((i>26&&f===0)||(i<5&&f===1)||i>26))continue
 cyl(0,h+.434,r,.066,1.14,trim)
 orb(0,h+.71,r,.105,aged)
 rod(V(-r*da/2,h+.89,r),V(r*da/2,h+1.046,r),.076,oak)
 if(i%8===1&&r<5)lantern(0,h+1.29,r,.93)
 }
 })
 }
 }
 // Unbroken spiral vault with individually carved meridians.
 let cap=new T.SphereGeometry(10.85,80,36,0,tau,0,pi/2)
 put(cap,night,0,14.99,0,1,.55,1)
 for(let i=0;i<32;i++)local(0,0,i*pi/16,()=>{
 let p=V(0,15,10.6)
 for(let j=1;j<=24;j++){
 let a=j*pi/48,r=10.6*cos(a),b=.68*sin(a),q=V(r*sin(b),15+5.71*sin(a),r*cos(b))
 rod(p,q,i%2?.044:.14,i%2?brass:aged);p=q
 }
 let y=rr(10.32,15.81)
 cyl(0,(y+18)/2,5,.009,18-y,brass);star(0,y,5,rr(.19,.53))
 })
 local(0,0,0,()=>{let p=pivot;pivot=p.clone().multiply(new T.Matrix4().makeRotationX(pi/2));rosette(0,0,0,2.53,clockface);pivot=p},20.21)
 for(let r of [1.7,2.36,3.44,4.2])ring(0,.017,0,r,.023,brass,pi/2)
 cyl(0,.36,0,1.27,.72,carve,.71,32)
 for(let y of [.11,.69,.79])cyl(0,y,0,1.167,.08,bronze,1,32)
 block(0,0,2,2)
 tome(0,.851,0,1.38)
 desk(-2.48,5,7.12,-.36);desk(3.71,0,-6.81,-.48);desk(-6,10,5.73,-.68)
 tree(-5.63,-5.54,4.2)
 library(world,events);globe(0,14.35,0,1.97)
 for(let k=0;k<3;k++)lamp(0,k*5+3,0,39,9,k===1?0xffce88:0xabcfff)
 lamp(-5.51,9,-3,42,11,0x96dfff)
 lamp(-5.3,3,-4.7,26,8)
 dust(1390,8,19)
 }


 if(id===3){
 room.start=[2.42,1.39,4.11,.442,.047];room.limit=[6.23,5.56]
 room.views=[[-1.68,1.5,-2.24,.667,-.114],[4.37,1.44,-4.23,pi-.59,.045]]
 const round=new T.BoxGeometry(1,1,1,10,10,10),v=round.attributes.position
 for(let i=0;i<v.count;i++){
 let p=V().fromBufferAttribute(v,i),q=p.clone().clampScalar(-.3,.3)
 q.add(p.sub(q).setLength(.2));v.setXYZ(i,q.x,q.y,q.z)
 }
 round.computeVertexNormals()
 const pad=(x,y,z,w,h,d,m,ry=0,rz=0,rx=0)=>put(round,m,x,y,z,w,h,d,rx,ry,rz)
 let plaid=linen(0xffffff)
 plaid.map=procedural(512,(c,n)=>{
 c.fillStyle='#84192a';c.fillRect(0,0,n,n)
 for(let s of sides){for(let i=0;i<n;i+=128){
 for(let [x,w,col] of [[0,52,'#101e22a9'],[68,16,'#151f2799'],[27,3,'#ffb457bb'],[94,3,'#ffdb9a98'],[102,2,'#ffdb9a98']]){
 c.fillStyle=col;c.fillRect(i+x,0,w,n)}
 }c.transform(0,1,1,0,0,0)}
 })
 function sofa(x,z,a,w,m){
 local(x,z,a,()=>{
 block(0,0,w+.24,1.33)
 foot(0,.07,w*1.84,3.1,.045)
 pad(0,.297,0,w,.356,1.16,m)
 pad(0,.747,-.496,w,1.098,.386,m,0,0,-.125)
 for(let i=0;i<Math.round(w*5);i++)for(let j=0;j<3;j++){
 let u=(i+.46+j%2*.44)*.2-w/2
 pad(u,.748+j*.19,-.325-j*.023,.261,.248,.128,m,0,.78)
 orb(u-.078,.66+j*.19,-.267-j*.023,.022,bronze)
 }
 for(let j of sides){
 pad(j*(w/2-.099),.583,.031,.34,.61,1.23,m)
 pad(j*(w/2-.086),.878,.05,.416,.361,1.24,m)
 ring(j*(w/2-.086),.88,.667,.123,.016,brass)
 pad(j*(w/2-.423),.836,.097,.611,.585,.217,j===1?plaid:wine,j*-.53,.203*j,-.2)
 if(j===-1)star(j*(w/2-.439),.854,.215,.173,brass)
 for(let s of sides)cyl(j*(w*.5-.212),.104,.466*s,.063,.207,oak)
 }
 for(let i=0;i<Math.floor(w);i++){
 let wid=(w-.493)/Math.floor(w)
 pad(wid*(i+.5-Math.floor(w)/2),.516,.146,wid,.249,.896,m)
 }
 for(let i=0;i<24;i++)orb(-w*.45+.9*w*i/23,.327,.583,.016,brass)
 pad(.17,.643,.373,.68,.07,.65,plaid)
 for(let i=0;i<7;i++)pad(-.142+i*.102,.422,.681+.034*cos(3*i),.121,.51,.086,plaid,0,.037*sin(i))
 })
 }
 for(let i=0;i<48;i++){
 box(0,-.101,i*.25-5.88,14,.2,.248,oak)
 }
 flat(-.74,.018,.3,7.7,6.51,rug)
 for(let j of sides)for(let i=0;i<4;i++){
 local(j*6.91,4.5-i*3,-j*pi/2,()=>{
 if(i===1&&j===1)opening(2.44,3,.78,1.46,3)
 else{
 box(0,2.66,-.212,3.02,5.34,.47,stone)
 if(i%2===0)shelf(2.91,3.94,8)
 else{panel(0,2.263,.038,2.77,4.26,carve);banner(0,.161,2.632,1.34)}
 }
 trunk(-1.47,.245,4.19,.218)
 lantern(-1.47,2.561,.823,1.1)
 arch(0,3.672,.34,1.426,1.48,.151,.178,aged)
 box(0,6.752,0,3.01,3.1,.53,stone)
 })
 }
 for(let i=0;i<4;i++){
 local(0,4.5-i*3,0,()=>vault(6.73,3,0,4.11,3.99))
 }
 local(0,6,pi,()=>{
 box(0,4.16,-.22,14,8.32,.46,stone);frontDoor(2.9,3.4)
 rosette(0,5.666,.08,1.23)
 for(let j of sides)local(j*4.13,.06,0,()=>{
 shelf(4.52,4.24,8);swags(0,4.371,.535,4.29,.636)
 arch(0,4.28,.38,2.26,1.49,.237,.2,aged)
 lantern(0,4.29,.68,1.17)})
 })
 box(-2.485,4.18,-6.22,9.03,8.36,.453,stone)
 box(4.515,6.884,-6,4.98,2.99,.5,stone)
 local(4.51,-6,0,()=>{
 opening(4.08,2.99,.836,1.574,5)
 arch(0,3.83,.483,2.245,1.878,.234,.332,trim)
 for(let j of sides){
 trunk(2.237*j,.49,3.92,.222)
 lantern(1.99*j,1.265,.688)
 pad(j*1.39,1,.729,.73,.594,.388,wine,0,j*.13)
 }
 box(0,.344,.698,4.16,.682,1.03,carve)
 pad(0,.752,.72,4.11,.185,.961,pale);block(0,.62,4.32,1.04)
 })
 local(.469,-5.99,0,()=>{shelf(2.82,4.855,9);swags(0,4.78,.38,2.76,.69)})
 local(-3.726,-5.84,0,()=>{
 block(0,.649,5.12,2.05)
 box(0,1.199,0,4.88,2.42,.374,black)
 box(0,3.711,.618,4.89,2.99,1.419,stone)
 for(let j of sides){
 box(j*1.989,1.27,.68,1.39,2.54,1.44,stone)
 trunk(j*1.869,1.393,2.72,.276)
 trunk(j*1.454,1.363,2.16,.136)
 arch(j*1.04,3.16,1.42,1.129,1.91,.14,.182,trim)
 }
 for(let i=0;i<19;i++){
 let a=(i+.5)*pi/19
 box(1.334*cos(a),1.521+.81*sin(a),1.412,.279,.332,.241,aged,0,a-pi/2)}
 for(let [y,w,d] of [[.132,5.41,1.92],[2.64,5,.289],[2.84,5.3,.399],[3,5.56,.548]]){
 box(0,y,y<1?.818:1.297,w,.184,d,trim)
 box(0,y+.101,y<1?1.759:1.314+d/2,w,.047,.066,brass)}
 rosette(0,4.109,1.351,.955,carve);star(0,4.121,1.65,.774)
 for(let x of [-2.219,-1.55,1.55,2.219])candelabrum(x,3.14,1.35,.95)
 swags(-1.31,3.25,1.678,2.59,.435);swags(1.31,3.25,1.678,2.59,.435)
 for(let x of [-1.78,-1.212,.979,1.613]){
 let m=x===-1.212?pale:wine
 pad(x,2.524,1.73,.309,.722,.176,m,0,-.116)
 pad(x-.127,2.191,1.723,.494,.273,.19,m,0,-.119)
 pad(x+.024,2.808,1.74,.352,.182,.217,pearl)
 star(x,2.452,1.83,.123,brass)
 }
 for(let i=0;i<13;i++){
 let a=i*2.4
 rod(V(-.845,.338+.25*rnd(),.78+.409*sin(a)),V(.851,.353+.291*rnd(),.747+.43*cos(a)),.094,i%2?ebony:wood)
 }
 for(let i=-6;i<=6;i++){
 cyl(i*.168,.506,1.396,.029,.53,iron)
 orb(i*.168,.776,1.396,.045,bronze,1.7)}
 box(0,.515,1.412,2.122,.053,.05,bronze)
 let fire=lamp(0,1.056,1.712,15,6.8,0xff7b22)
 halo(0,.981,1.162,4.4,.69)
 let flame=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
 uniforms:{tick:{value:0}},
 vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;uniform mat4 modelMatrix;uniform float tick;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){
 vec3 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 k=vec2(0.,1.);
 return mix(mix(mix(hash(q),hash(q+k.yxx),f.x),mix(hash(q+k.xyx),hash(q+k.yyx),f.x),f.y),
 mix(mix(hash(q+k.xxy),hash(q+k.yxy),f.x),mix(hash(q+k.xyy),hash(q+k.yyy),f.x),f.y),f.z);}
 void main(){
 vec3 d=normalize(cameraPosition-modelMatrix[3].xyz-p);
 vec3 v=p+d*.023;vec3 c=vec3(0.);
 for(int i=0;i<34;i++){
 if(any(greaterThan(abs(v),vec3(1.,.85,.51))))break;
 float y=(v.y+.85)*.588;
 vec3 q=v*vec3(5.,2.6,5.)+vec3(0.,-tick*2.5,0.);
 float n=noise(q)+.47*noise(q*2.08+vec3(.6,tick*.86,3.))+.21*noise(q*4.72);
 float h=n*.99-.094-y*.976-length(vec2(v.x*.64,v.z*2.1))*.814;
 float a=smoothstep(.018,.25,h)*smoothstep(0.,.15,y)*(1.-smoothstep(.69,1.,y));
 c+=vec3(1.,.129+.547*smoothstep(.111,.41,h),.008+.178*smoothstep(.32,.61,h))*a*.233;
 v+=d*.062;
 }
 gl_FragColor=vec4(c,1.);
 }`
 })
 object(world,new T.BoxGeometry(2,1.7,1.02),flame,at(0,1.14,.844))
 events.push(t=>flame.uniforms.tick.value=t)

 for(let i=0;i<54;i++){
 let o=ball(world,litGold,0,0,0,.01,.03,.01)
 events.push(t=>{let f=(i*.618+t*.577)%1;o.position.set(-3.73+.68*sin(i*8)+.115*cos(t*5+i),.69+f*1.379,-4.69+.16*sin(i));o.scale.setScalar(.017*(1-f))})
 }
 events.push(t=>fire.intensity=14+1.71*sin(t*6.5)+1.24*sin(t*11.4))
 })
 tree(1.046,-3.546,4.221)
 sofa(-4.108,.918,1.341,2.99,wine)
 sofa(-1.873,3.377,pi+.029,3.333,rich)
 sofa(2.728,-.477,-1.229,1.894,moss)
 sofa(5.392,2.131,-2.292,1.68,wine)
 local(-.631,.156,-.163,()=>{
 block(0,0,2.678,1.514);foot(0,0,4.51,3.235,.042)
 box(0,.452,0,2.68,.164,1.548,oak)
 box(0,.391,0,2.695,.029,1.571,brass)
 for(let j of sides)for(let s of sides){
 cyl(s*1.138,.198,j*.629,.095,.391,oak,1.3)
 orb(s*1.138,.252,j*.629,.119,bronze)}
 for(let j of sides){
 cyl(-.797,.661,j*.314,.117,.231,pearl)
 cyl(-.797,.779,j*.314,.102,.011,ebony)
 ring(-.672,.662,j*.314,.071,.019,pearl)
 ring(-.797,.77,j*.314,.115,.009,brass,pi/2)
 }
 tome(.726,.544,.261,.805)
 lantern(.681,.836,-.484,.983)
 for(let i=0;i<64;i++){
 let x=(i%8-3.5)*.106,z=(Math.floor(i/8)-3.5)*.106
 box(x,.548,z,.106,.045,.106,(i+Math.floor(i/8))%2?ebony:pale)
 if((i<14||i>49)&&rnd()<.72){
 let m=i<14?black:pearl,h=rr(.063,.151)
 cyl(x,.571+h*.5,z,.039,h,m,.47);orb(x,.576+h,z,.032,m)}
 }
 })
 for(let i=0;i<2;i++){
 let x=i?3:-2,z=i?2:-1
 cyl(x,6.54,z,.016,2.786,brass)
 for(let r of [.712,.978])ring(x,4.982,z,r,.043,brass,pi/2)
 for(let k=0;k<12;k++){
 let a=k*pi/6,u=x+.957*sin(a),v=z+.957*cos(a)
 candle(u,5.015,v,.224,.039,false)
 if(k%3===0)rod(V(u,4.982,v),V(x,6.356,z),.022,bronze)}
 lamp(x,4.611,z,18,7)
 }
 lamp(.244,2.318,-2.121,11,5)
 lamp(.069,1.624,.116,4,4);lamp(3.81,2.43,1.31,6,5)
 lamp(4.548,2.6,-4.89,14,7,0x91bcff)
 lamp(-3.24,2.74,3,9,6)
 dust(490,6,6)
 }

 // Snowy treeline, neighbouring turrets and snow beyond the mullions.
 skymap.offset.y=.229
 const snowBlue=M(0x9eb5d6,{emissive:0x142035})
 for(let i=0;i<20;i++)local(0,0,tau*i/20+.071,()=>{
 let r=rr(22,36),h=rr(6,18)
 if(i%3){
 fir(0,r,h+4,false,-4)
 fir(4,r+1,h+3,false,-6)
 }else{
 cyl(0,h/2-4,r,2.4,h+8,slab,.96,20)
 cyl(0,h-.21,r,2.68,.399,trim)
 cyl(0,h+4.32,r,3.11,8.74,slate,.016,24)
 cyl(0,h+.1,r,3.21,.36,snowBlue,.94,24)
 cyl(0,h+6.72,r,1.479,4.35,snowBlue,.004,20)
 for(let k=0;k<12;k++)local(0,r,k*pi/6,()=>{
 for(let j=1;j<4;j++){
 let y=h-j*3.06
 box(0,y,2.365,.481,1.381,.128,rnd()<.66?lit:ebony)
 box(0,y,2.446,.044,1.381,.057,bronze)
 box(0,y+.18,2.442,.496,.069,.067,bronze)
 box(0,y-.72,2.419,.718,.114,.324,snowBlue)
 }
 })
 }
 })
 let driftSnow=new T.BufferGeometry(),flakes=[]
 for(let i=0;i<3600;i++){
 let a=rnd()*tau,r=rr(id===1?12:10.9,31)
 flakes.push(V(sin(a)*r,rr(-3,22),cos(a)*r))
 }
 driftSnow.setFromPoints(flakes)
 let weather=new T.Points(driftSnow,new T.PointsMaterial({color:0xb5d9ff,map:can,size:.12,transparent:true,depthWrite:false}))
 world.add(weather)
 events.push(t=>{let p=driftSnow.attributes.position
 flakes.forEach((v,i)=>p.setXYZ(i,v.x+.42*sin(i+t),22-((v.y+3+t*(.49+.32*sin(i)))%25),v.z));p.needsUpdate=true})


 flush(world)
 return room
}


let stair=-1
function teleport(p){
 ;[walkX,walkY,walkZ,heading,tilt]=p
 floorNo=Math.floor(walkY/5);stair=-1
 fo=zoomGoal=active===3?60:67;keys.clear();stick.x=stick.y=0;wake()
}
function tryStep(x,z){
 let r=Math.hypot(x,z),a=(Math.atan2(x,z)+tau)%tau
 if(inside.limit&&(Math.abs(x)>inside.limit[0]||Math.abs(z)>inside.limit[1]))return
 if(inside.radius){
 if(r>inside.radius)return
 if(r>8.42&&Math.abs(Math.cos(a*8))<.385)return
 if(r>9.27&&Math.cos(a*8)**2<.34)return
 if(stair>=0){
 let u=a-.579-pi*stair
 if(r<4.65||u<-.094||u>2.22)return
 if(r>6.36){
 if(u>2.2||(u>.204&&u<1.915)||u<-.09)return
 if(u<.26&&stair===0)return
 floorNo=stair+(u>1?1:0);stair=-1
 }else if(stair===0&&u<-.065){stair=-1;floorNo=0}
 }else if(floorNo){
 if(r<6.93){
 if(r>=6.36){
 if(Math.abs(a-2.634-pi*(floorNo-1))>.145&&!(floorNo===1&&Math.abs(a-3.77)<.152))return
 }else if(Math.abs(a-2.634-pi*(floorNo-1))<.145)stair=floorNo-1
 else if(floorNo===1&&Math.abs(a-3.77)<.152)stair=1
 else return
 }
 }else if(r>=4.169&&r<=6.746&&a>.52&&a<2.71){
 if(a>.725||r<4.63||r>6.26)return
 stair=0
 }
 }
 for(let [cx,cz,w,d,c,s,n] of inside.obstacles){
 if(n!==floorNo||stair>=0)continue
 if(Math.abs((x-cx)*c+(z-cz)*s)<w&&Math.abs((z-cz)*c-(x-cx)*s)<d)return
 }
 walkX=x;walkZ=z
}
function walking(){
 const pad=$('walk'),dot=pad.firstChild
 let id
 function drag(e){
 if(e.pointerId!==id)return
 const b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2
 let d=Math.max(Math.hypot(x,y),b.width*.31)
 stick.x=x/d;stick.y=-y/d
 dot.style.transform='translate('+stick.x*b.width*.31+'px,'+-stick.y*b.height*.31+'px)'
 }
 pad.onpointerdown=e=>{id=e.pointerId;pad.setPointerCapture(id);drag(e)}
 pad.onpointermove=drag
 pad.onpointerup=pad.onlostpointercapture=pad.onpointercancel=()=>{id=null;stick.x=stick.y=0;dot.style.transform=''}
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>{keys.clear();pad.onpointerup()})
 for(let k=0;k<3;k++)$('spot'+k).onclick=()=>teleport(k===0?inside.start:inside.views[k-1])
}
function renderInside(dt){
 if(!paused){time+=dt;inside.update(time)}
 if(!mapDialog.open&&!busy){
 const down=k=>Number(keys.has(k))
 let sx=stick.x+down('KeyD')-down('KeyA'),sz=stick.y+down('KeyW')-down('KeyS')
 heading+=dt*1.52*(down('ArrowLeft')-down('ArrowRight'))
 tilt=clamp(tilt+dt*1.19*(down('ArrowUp')-down('ArrowDown')),-1.52,1.52)
 if(sx||sz){
 wake()
 let v=dt*(down('ShiftLeft')?4.32:2.26)/Math.max(1,Math.hypot(sx,sz))
 let n=Math.ceil(v/.055)
 for(let i=0;i<n;i++){
 tryStep(walkX+(sx*cos(heading)-sz*sin(heading))*v/n,walkZ)
 tryStep(walkX,walkZ-(sz*cos(heading)+sx*sin(heading))*v/n)
 }
 }
 let h=floorNo*5+(active===3?1.39:1.67)+(inside.height?.(walkX,walkZ)||0)
 if(stair>=0)h=1.67+5*(stair+clamp(((Math.atan2(walkX,walkZ)+tau)%tau-.579-pi*stair)/2.11,0,1))
 walkY+=(h-walkY)*(1-Math.exp(-16*dt))
 }
 cine.position.set(walkX,walkY,walkZ)
 cine.rotation.set(tilt,heading,0,'YXZ')
 fo+=(zoomGoal-fo)*(1-Math.exp(-10*dt))
 cine.fov=fo;cine.aspect=cam.aspect;cine.updateProjectionMatrix()
 if(target)engine.setRenderTarget(target)
 engine.render(inside.world,cine)
 if(target){engine.setRenderTarget(null);engine.render(screen,cine)}
}

function library(parent,events){
 function folio(right,upper){
 const t=texture('Folios.jpg',.488,upper?.429:.541)
 t.offset.set(right?.505:.006,upper?.567:.013)
 return t
 }
 const covers=[false,true].map(side=>{
 let t=folio(side,true)
 return M(0xf2e4cb,{map:t,bumpMap:t,bumpScale:.008,roughness:.54,emissiveMap:t,emissive:0x71451f})
 })
 const pages=[false,true].map(side=>M(0xded6bd,{side:T.DoubleSide,map:folio(side,false),roughness:.95}))
 const gild=M(0xeac173,{metalness:.25,roughness:.52}),edges=M(0xe8ba72,{map:procedural(256,c=>{c.fillStyle='#ffecc3';c.fillRect(0,0,256,256);for(let i=0;i<256;i+=3){c.fillStyle='#9050245c';c.fillRect(0,i,256,1)}})})
 beam(parent,0xffdeb0,V(0,2,-3.4),9,9)
 const books=[[-.35],[.47],[-.22,1],[-.65],[.47],[-.61],[.46,1],[.17,1],[.53],[-.24],[.42,1]]
 books.forEach(([roll,opened],i)=>{
  let a=unit(parent,V(0,2.26+i*.936,0)),init=a.position.clone(),mat=covers[i%2]
 a.scale.setScalar(.69+i%3*.123)
 if(!opened){
 for(let k of sides){cube(a,mat,0,0,.113*k,.8,1.034,.033)}
 cube(a,edges,.007,0,0,.735,1.02,.206);cube(a,mat,-.39,0,0,.068,1.034,.252)
 for(let k of [-.48,-.37,.37,.48])cube(a,gild,-.396,k,0,.088,.018,.272)
 
 }else{
 for(let k of sides){
 let wing=unit(a);wing.rotation.z=k*.37
 cube(wing,mat,k*.327,0,0,.659,.049,.89)
 cube(wing,edges,k*.32,.078,0,.624,.124,.86)
 for(let j=0;j<4;j++){
 let sheet=unit(wing),geo=new T.PlaneGeometry(.63,.844,18,4);geo.rotateX(-pi/2);geo.translate(.315*k,0,0)
 let p=geo.attributes.position
 for(let m=0;m<p.count;m++)p.setY(m,.123+.066*sin(Math.abs(p.getX(m))*pi/.63))
 geo.computeVertexNormals();object(sheet,geo,pages[k<0?0:1])
 events.push(t=>{sheet.rotation.z=k*(.036+j*.069+(j===3?.74*Math.pow(.5+.5*sin(t*1.21+i+k*1.44),4):.023*sin(t*1.32+j*1.3+i)))})
 }
 }
 }
 events.push(t=>{
 let ph=t*.43+i*2.23
 a.position.set(1.72*cos(.112*t+i*2.38),init.y+.118*sin(ph*1.37),1.72*sin(.112*t+i*2.38))
 a.rotation.set((opened?.61:.19)+.116*sin(ph),-.18+.57*sin(.73*ph),roll+.12*cos(.86*ph),'ZXY')
 })
 })
 const trail=new T.BufferGeometry(),p=new Float32Array(1320*3)
 trail.setAttribute('position',new T.BufferAttribute(p,3))
 let dust=new T.Points(trail,new T.PointsMaterial({map:can,color:0xffc175,blending:T.AdditiveBlending,depthWrite:false,transparent:true,size:.059}))
 dust.frustumCulled=false;parent.add(dust)
 events.push(t=>{for(let k=0;k<1320;k++){
 let f=(k/1320+.026*t)%1,a=4.4*pi*f+t*.18+sin(11*k)*.11,r=1.58+.242*sin(123*k),h=12.7*f
 p[k*3]=r*cos(a);p[k*3+1]=h+1.13+.063*sin(k*3.21);p[k*3+2]=r*sin(a)
 }trail.attributes.position.needsUpdate=true})
}
const showChart=()=>{
 wizard?.exit();
 if(busy||mapDialog.open)return
 if(!preference)audio()
 keys.clear();wake();document.body.classList.remove('clean');$('outside').hidden=false
 unfold();mapDialog.showModal();mapDialog.scrollTop=0
}
function closeChart(){mapDialog.close();wake()}
function routeError(){
 cover.textContent='场景未能载入，点击重试';cover.className='busy'
 cover.onclick=()=>{cover.onclick=null;cover.className='';busy=false;showChart()}
}
async function visit(id){
 if(busy)return
 closeChart()
 if(active===id&&id){resetRoom();return}
 busy=true
 cover.textContent='✧　'+roomNames[id]+'　✧'
 let promise
 if(id&&!rooms.has(id)){
 promise=Promise.all(['walnut.jpg','weave.jpg','Ornaments.png','Folios.jpg'].map(n=>files[n]||get(n))).then(()=>worldBuilder(id)).catch(e=>{console.error(e);batches.clear();pivot=null;return null})
 }
 if(active===0&&id){focus(4);await new Promise(r=>setTimeout(r,820))}
 cover.className='busy'
 await new Promise(r=>setTimeout(r,600))
 if(promise){let set=await promise;if(!set){routeError();return}rooms.set(id,set)}
 active=id;cue(active);inside=id?rooms.get(id):null;document.querySelector('.brand small').textContent=id?'魔法学院 · 平安夜':'魔法学院 · 暮金时刻'
 document.body.classList.toggle('inside',!!id)
 $('roomLabel').textContent=roomNames[id]
 $('mailTitle').textContent=id?'学院地图':'圣诞请柬'
 $('mail').title=id?'展开学院地图':'打开圣诞请柬'
 $('reset').title=id?'恢复室内视角':'回到全景';$('reset').setAttribute('aria-label',$('reset').title)
 $('world').setAttribute('aria-label',roomNames[id]+' · 拖动环视，双指或滚轮缩放，双击复位')
 resetRoom()
 if(id)['','中廊 侧廊 高台','回廊 书井 顶层','全景 炉边 窗座'][id].split(' ').forEach((name,i)=>$('spot'+i).textContent=name)
 if(post)post.uniforms.lens.value.set(id?.07:.16,id?115:500)
 if(!id){focus(2);now=presets[2].slice()}
 else {inside.update(time);renderInside(0)}
 requestAnimationFrame(()=>requestAnimationFrame(()=>{cover.className='';wake();busy=false}))
}
function letter(){
 $('atlas').src=window.files?.['Chart.jpg']||'Chart.jpg'
 $('mail').onclick=showChart;$('dismiss').onclick=closeChart
 mapDialog.onclick=e=>{if(e.target===mapDialog)closeChart()}
 mapDialog.onclose=wake
 $('translate').onclick=()=>{
 const [en,zh]=mapDialog.querySelectorAll('section')
 en.hidden=!en.hidden;zh.hidden=!en.hidden
 $('translate').textContent=en.hidden?'English':'读中文'
 }
 for(let btn of $('dest').children)btn.onclick=()=>{if(!preference)audio();visit(+btn.dataset.place)}
 $('outside').onclick=()=>visit(0)
}
let messengerFlight,sendAgain
function messenger(){
 scene.add(cam)
 const owl=unit(cam),body=unit(owl),head=unit(body,V(0,.295,.065)),eyes=[],wings=[],paws=[],tails=[]
 const cream=M(0xfff6f1,{emissive:0x635153,roughness:.72}),milk=M(0xfffafa,{emissive:0x706061}),cherry=M(0xb6162a,{emissive:0x420310}),foot=M(0xe19445,{emissive:0x572608}),beak=M(0x442322,{emissive:0x1d0b03})
 const sphere6=new T.SphereGeometry(1,52,36)
 function soft(g,m,x,y,z,w,h,d,a=0){
 let o=object(g,sphere6,m,V(x,y,z));o.scale.set(w,h,d);o.rotation.z=a;return o
 }
 function shape(g,m,fn,n=96,k=64){
 let geo=new T.PlaneGeometry(1,1,n,k),p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(i%(n+1)/n,Math.floor(i/(n+1))/k))
 geo.computeVertexNormals();m.side=T.DoubleSide;return object(g,geo,m)
 }
 const pow=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k)
 soft(body,cream,0,-.101,-.033,.402,.332,.356)
 for(let j of sides)soft(body,milk,j*.067,-.151,.303,.085,.088,.032,-j*.26)
 soft(body,milk,.005,-.177,.324,.073,.096,.031,-.58)
 // Rounded mask sculpted with two shallow eye sockets and a soft heart-shaped brow.
 shape(head,cream,(u,v)=>{
 let a=u*tau-pi,b=(.5-v)*pi,x=.383*pow(sin(a)*cos(b),.89),y=.333*pow(sin(b),.89),z=.322*pow(cos(a)*cos(b),.89)
 let f=Math.max(0,cos(a)*cos(b)),r=Math.hypot(Math.abs(x)-.151,y+.051)
 z+=f*(.047*Math.exp(-(((y-.05-.68*Math.abs(x))/.084)**2))-.035*Math.exp(-((r/.088)**4))+.012*Math.exp(-(((y+.148)/.091)**2)))
 return [x,y,z]
 },160,112)
 let iris=new T.MeshBasicMaterial({map:procedural(128,(c,n)=>{
 let g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'#150f1a');g.addColorStop(.56,'#110912');g.addColorStop(.79,'#552f22');g.addColorStop(1,'#b87942');c.fillStyle=g;c.fillRect(0,0,n,n)
 })})
 for(let j of sides){
 let eye=unit(head,V(j*.151,-.051,.278));eyes.push(eye);eye.rotation.y=.31*j
 soft(eye,iris,0,0,.004,.082,.086,.049)
 soft(eye,basic(0xfffbf3),-.021,.039,.044,.015,.015,.006)
 let arm=unit(body,V(.315*j,-.015,-.045));wings.push([arm,j])
 // One smoothly lobed wing, each horizontal section has an elliptical cross-section.
 let wing=shape(arm,cream,(u,v)=>{
 let t=cos(v*pi),r=sin(v*pi),a=u*tau
 let reach=.321*r*(1-Math.max(0,cos(a))*.32*Math.exp(-(((t-.12)/.172)**2)))
 let x=.275+reach*cos(a),y=.16*t+.33*x*x-.096
 return [x,y,.108*r*sin(a)*(1-.59*x)-.12*x]
 })
 wing.scale.x=j
 let paw=unit(body,V(j*.153,-.436,.122));paws.push([paw,j])
 soft(paw,foot,0,.018,-.018,.095,.058,.098)
 for(let k of sides)soft(paw,foot,.044*k,-.039,.051,.049,.076,.066,.145*k)
 }
 shape(head,beak,(u,v)=>{
 let b=pi*v,s=sin(b)*(.86+.29*cos(b))
 return [.051*s*cos(tau*u),-.133+.061*cos(b),.325+.054*s*sin(tau*u)+.011*v]
 },48,32)
 shape(body,cherry,(u,v)=>{
 let a=u*tau,b=v*tau,r=.338+.052*pow(cos(b),.79)
 return [r*sin(a),.043+.061*pow(sin(b),.79)-.019*cos(a)+.019*sin(a),r*cos(a)+.023]
 })
 const knot=unit(body,V(.228,.018,.365))
 for(let i=0;i<2;i++){
 let tail=unit(knot);tails.push(tail)
 let mesh=shape(tail,cherry,(u,v)=>{
 let a=u*tau,s=Math.min(1,Math.sqrt((1-v)*5.9)),x=v*(i?.147:.299),y=-v*(i?.244:.116)
 return [x+cos(a)*s*(i?.072:.022),y+sin(v*pi)*-.035+cos(a)*s*(i?.033:.069),.081*sin(pi*v)+.033*sin(a)*s]
 },36,60)
 mesh.geometry.clearGroups()
 for(let k=0;k<60;k++)mesh.geometry.addGroup(k*216,216,(k>=35&&k<39)||(k>=43&&k<47)?1:0)
 mesh.material=[cherry,milk]
 }
 soft(knot,cherry,0,0,0,.079,.069,.068,.47)
 soft(knot,cherry,-.046,-.012,.051,.043,.049,.035)

 let letter=$('gift'),post=$('mail'),anchor=unit(body,V(0,-.495,.192))
 let start=0,done=false,released=false,settled=false,finish=false,px=0,py=0,sw=0,angle=0
 const minMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
 const smooth=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)
 const lerp=(a,b,k)=>a+(b-a)*k
 const mark=()=>{try{localStorage.setItem('aerwyn-delivered-6','yes')}catch{}}
 function dock(flash){
 done=true;post.classList.remove('target');owl.visible=false;letter.hidden=true;post.hidden=false;mark()
 document.body.classList.remove('arrival')
 if(flash&&!minMotion)post.animate([{filter:'brightness(2.5)',transform:'scale(1.12)'},{filter:'brightness(1)',transform:'none'}],{duration:860})
 wake()
 }
 sendAgain=()=>{
 receivedTone=false;start=time;done=released=settled=finish=false;post.hidden=true;letter.hidden=true
 letter.className='';letter.disabled=true;document.body.classList.add('arrival')
 if(paused)$('pause').click()
 }
 let seen=false;try{seen=localStorage.getItem('aerwyn-delivered-6')==='yes'}catch{}
 if(seen)dock(false);else sendAgain()
 const unlock=()=>{if(!done&&!preference)audio()}
 C.addEventListener('pointerdown',unlock)
 letter.onclick=()=>{if(!letter.disabled){dock(true);showChart();chime()}}
 const receive=()=>{if(!done)dock(false)}
 $('replay').onclick=async()=>{
 closeChart()
 if(active){await visit(0);while(busy)await new Promise(r=>requestAnimationFrame(r))}
 document.body.classList.remove('clean');focus(0);sendAgain()
 }
 
 const pos=V()
 return t=>{
 if(done)return
 if(spellMode||mapDialog.open||busy||paused){receive();return}
 let u=minMotion?5.04+Math.max(0,t-start):t-start
 let w=innerWidth,h=innerHeight,span=Math.min(h*.306,w*.391,286),arrive=smooth(u,.54,3.72),leave=smooth(u,4.68,6.36)
 if(u<.53){owl.visible=false;return}
 let x=lerp(-w*.061,w*.5,arrive)+sin(arrive*pi)*w*.064+leave*w*.677
 let y=h*(.219+.155*arrive-.151*sin(arrive*2*pi)-.567*leave)+span*.034*sin(u*9.85)
 let size=span*(.113+.887*arrive)*(1-.77*leave),d=4.45,fh=2*d*Math.tan(cam.fov*pi/360)
 owl.visible=u<6.23&&!minMotion
 owl.position.set((x-w/2)*fh/h,(h/2-y)*fh/h,-d)
 owl.scale.setScalar(size*fh/h)
 owl.rotation.set(.027-.17*leave,.31+.34*(1-arrive)+.93*leave,.136*sin(pi*2*arrive)-.41*leave)
 head.rotation.z=.09*sin(3.11*u)+.08*smooth(u,3.39,4.27)
 head.rotation.y=-.27*(1-arrive)+.082*sin(u*3.56)
 let blink=1-.855*Math.exp(-((u-3.87)**2)/.0038)
 for(let e of eyes)e.scale.y=blink
 for(let [arm,j] of wings){
 let phase=u*10.23+.84*sin(2*u)
 arm.rotation.z=j*(.086+.425*sin(phase));arm.rotation.x=.15*cos(phase)
 }
 tails.forEach((o,i)=>o.rotation.set(.13*sin(u*9+i),.14*sin(u*7+i),.17*sin(u*8+i*.85)))
  for(let [paw,j] of paws){paw.position.x=j*(.138+.083*smooth(u,3.96,4.35));paw.rotation.x=-smooth(u,4.12,4.5)*.79}
 if(!released){
 anchor.getWorldPosition(pos);pos.project(cam)
 px=(.5+pos.x*.5)*w;py=(.5-pos.y*.5)*h
 sw=size*.976;angle=-owl.rotation.z*57+.9*cos(u*7)
 if(u>=4.14){released=true;
 if(!minMotion)for(let k=0;k<22;k++){
 const spark=document.createElement('i'),a=k*2.4,r=sw*(.55+.35*Math.sin(k)**2)
 spark.textContent='✦';spark.style.cssText='position:fixed;z-index:4;color:#fff2b2;text-shadow:0 0 8px #ffac24;pointer-events:none;left:'+px+'px;top:'+py+'px;font-size:'+(9+k%5*3)+'px'
 document.body.appendChild(spark)
 spark.animate([{transform:'scale(.3)'},{opacity:1,offset:.24},{transform:'translate('+r*cos(a)+'px,'+r*sin(a)+'px) rotate(160deg)',opacity:0}],{duration:740+30*k,easing:'ease-out'}).onfinish=()=>spark.remove()
 }
 letter.disabled=false;letter.className='caught';chime()}
 }
 let open=smooth(u,4.14,4.99),float=smooth(u,4.95,5.5),close=smooth(u,9.46,10.55)
 if(minMotion){open=1;float=0;close=u>9.46?1:0}
 if(u>4.99&&!settled){settled=true;wake();mark()}
 if(close&&!finish){finish=true;letter.className='collect';post.hidden=false;post.classList.add('target')}
 let rect=finish?post.firstElementChild.getBoundingClientRect():null
 let W=lerp(lerp(sw,Math.min(w*.59,307,h*.446),open),rect?.width||42,close)
 let X=lerp(lerp(px,w*.5,open),rect?rect.left+rect.width*.5:w*.9,close)
 let Y=lerp(lerp(py+sw*.297,h*.555,open)+5*float*sin(2.24*u),rect?rect.top+rect.height*.5:92,close)-sin(close*pi)*h*.106
 letter.hidden=false;letter.style.transform='translate('+X+'px,'+Y+'px) rotate('+lerp(lerp(angle,-4,open),-9,close)+'deg) scale('+W/300+') translate(-50%,-50%)'
 if(close===1){post.classList.remove('target');dock(true)}
 }
}




// Reflection camera clipped to the horizontal surface. Two planes at different heights.
let spellMode='', wizard, lightRig;
const glide=Array(6).fill(0);
function winterLight(){
 const sun=sky.sun,fill=sky.fill,day=sun.color.clone(),hemi=fill.color.clone(),fog=scene.fog.color.clone();
 const blue=new T.Color(0x92baff),indigo=new T.Color(0x8bade7),mist=new T.Color(0x23365a)
 const pool=new T.PerspectiveCamera(),bounds=new T.Vector2(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4();
 const make=()=>{let rt=new T.WebGLRenderTarget(innerWidth<720?384:640,innerWidth<720?384:384,{colorSpace:T.SRGBColorSpace});
 return {rt,uniforms:{mirrorTex:{value:rt.texture},mirrorVP:{value:new T.Matrix4()},wet:{value:0}},valid:false}}
 const water=make(),ground=make()
 Object.assign(poolMat.uniforms,water.uniforms)
 paving.roughness=.44
 paving.onBeforeCompile=s=>{
 Object.assign(s.uniforms,ground.uniforms)
 s.vertexShader='varying vec3 pavingP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 pavingP=(instanceMatrix*vec4(position,1.)).xyz;`)
 s.fragmentShader='uniform mat4 mirrorVP;uniform sampler2D mirrorTex;uniform float wet;varying vec3 pavingP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec4 projected=mirrorVP*vec4(pavingP,1.);
 vec2 uvR=projected.xy/projected.w*.5+.5;
 float coverage=smoothstep(.0,.04,min(min(uvR.x,uvR.y),min(1.-uvR.x,1.-uvR.y)));
 vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
 float slick=smoothstep(.07,.56,diffuseColor.r)*(.5+.5*abs(nWorld.y));
 vec2 d=.007*nWorld.xz+vec2(0.,.009*sin(pavingP.z*43.));
 vec3 reflection=texture2D(mirrorTex,uvR+d).rgb;
 float edge=1.-abs(dot(normal,normalize(vViewPosition)));
 outgoingLight=mix(outgoingLight,reflection,coverage*wet*slick*(.12+.47*edge));
 #include <opaque_fragment>`)
 }
 let last=-1,slot=0
 function reflect(surface,height){
 const eye=cam.position,dir=cam.getWorldDirection(V())
 pool.position.set(eye.x,2*height-eye.y,eye.z)
 pool.up.set(0,-1,0)
 pool.lookAt(pool.position.clone().add(dir.setY(-dir.y)));pool.updateMatrixWorld()
 const proj=pool.projectionMatrix.copy(cam.projectionMatrix),e=proj.elements
 plane.setComponents(0,1,0,-height).applyMatrix4(pool.matrixWorldInverse)
 clip.set(...plane.normal.toArray(),plane.constant)
 q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
 clip.multiplyScalar(2/clip.dot(q));e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
 pool.projectionMatrixInverse.copy(proj).invert()
 surface.uniforms.mirrorVP.value.multiplyMatrices(proj,pool.matrixWorldInverse)
 const prev=engine.getRenderTarget()
 paving.visible=poolMat.visible=false
 try{engine.setRenderTarget(surface.rt);engine.render(scene,pool);surface.valid=true}
 finally{engine.setRenderTarget(prev);paving.visible=poolMat.visible=true}
 }
 return (night,flash,dt)=>{
 sky.uniforms.dusk.value=night;sky.uniforms.flash.value=flash
 sun.color.copy(day).lerp(blue,night);sun.intensity=3.94-2.30*night+flash*.38
 fill.color.copy(hemi).lerp(indigo,night);fill.color.r+=sky.tint.x;fill.color.g+=sky.tint.y;fill.color.b+=sky.tint.z;fill.intensity=1.29-.29*night+flash*.62
 scene.fog.color.copy(fog).lerp(mist,night);scene.fog.density=.00215+.0011*night
 glass.emissiveIntensity=.79+.03*sin(time*2)+.72*night
 rose.emissiveIntensity=.84+.04*sin(time)+night*.48
 clockface.emissiveIntensity=.83+.46*night
 if(post)post.uniforms.goldHour.value=1-night
 const close=(view===2||view===3||view===4)&&cam.position.y>2
 if(close&&time-last>(innerWidth<720?.17:.106)){
 last=time;slot^=1
 if(slot&&view!==4)reflect(water,1.644);else reflect(ground,.074)
 }
 for(const s of [ground,water])s.uniforms.wet.value=close&&s.valid?Math.min(1,s.uniforms.wet.value+dt*3):0
 }
}


// Every star is a world-space point. The depth buffer hides the far side of each spiral.
function setupMagic(){
 const sm=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,root=unit(scene)
 const ripple=sky.uniforms.ripple.value;
 const limit=17000,geo=new T.BufferGeometry()
 const attribute=(name,n)=>{const a=new T.BufferAttribute(new Float32Array(limit*n),n).setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a}
 const pos=attribute('position',3),shade=attribute('tint',3),radius=attribute('diameter',1)
 const sparkMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{pixels:{value:720}},
 vertexShader:`attribute vec3 tint; attribute float diameter; uniform float pixels; varying vec3 hue; varying float flare;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(abs(diameter)*pixels/max(.15,-p.z),1.3,180.);
 flare=step(diameter,0.);hue=tint;}`,
 fragmentShader:`varying vec3 hue;varying float flare;
 void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;
 vec2 d=abs(p);float a=exp(-r*4.)*.65+1.8*exp(-r*r*17.);
 float star=exp(-min(d.x,d.y)*72.)+exp(-abs(d.x-d.y)*74.)*.49;
 a=mix(a,exp(-r*6.)*.67+2.7*exp(-r*41.)+star*(1.-r)*(1.-r)*2.,flare);
 gl_FragColor=vec4(hue*a*(1.-smoothstep(.83,1.,r)),1.);
 #include <colorspace_fragment>
 }`})
 const sparks=new T.Points(geo,sparkMat);sparks.frustumCulled=false;sparks.renderOrder=8;root.add(sparks)
 const honey=[1,.42,.075],ivory=[1,.79,.43],pink=[1,.16,.32],pearl=[.65,.83,1]
 let count=0
 function shine(x,y,z,size,k=1,c=honey){
 if(count>=limit||k<.005)return
 pos.setXYZ(count,x,y,z);shade.setXYZ(count,c[0]*k,c[1]*k,c[2]*k);radius.setX(count++,size)
 }
 const treeP=star.position,fireLight=beam(scene,0xffb45d,V(),0,223),warm=beam(scene,0xffae43,V(),0,23),tip=beam(scene,0xffc76c,V(),0,14)
 const clockRoot=unit(root,V(32,36,6));clockRoot.rotation.y=-.37
 const disk=unit(clockRoot,V(0,0,8.47))
 const wheels=[]
 function filigree(index){
 let pts=[],at=(r,a)=>[r*cos(a),r*sin(a)],line=(a,b)=>pts.push(...a,0,...b,0)
 function ring(x,y,r,n=200){
 for(let i=0;i<n;i++){let a=i*tau/n,b=(i+1)*tau/n;line([x+cos(a)*r,y+sin(a)*r],[x+cos(b)*r,y+sin(b)*r])}}
 for(let r of [[5.78,6.08,6.21,8.42,8.52,10.4,10.52],[7.4,7.5,9.74],[6.65,9.1]][index])ring(0,0,r)
 if(!index){
 for(let j=0;j<240;j++)line(at(10.39,j*tau/240),at(j%10?j%2?10.26:10.16:9.77,j*tau/240))
 for(let j=0;j<12;j++){
 let a=j*tau/12,[x,y]=at(8.48,a)
 ring(x,y,.52,32);ring(x,y,.62,32)
 for(let k of sides){line(at(7.69,a),at(8.48,a+k*.045));line(at(8.48,a+k*.045),at(9.26,a))}
 line(at(9.26,a),at(10.47,a))
 let b=a+pi/12
 for(let k of sides){line(at(6.23,b),at(7.45,b+k*.09));line(at(7.45,b+k*.09),at(9.72,b))}
 }}
 if(index===1)for(let i=0;i<16;i++){
 let a=i*pi/8;line(at(9.75,a),at(9.75,a+pi*.5));line(at(7.46,a),at(9.75,a+pi*.125))
 }
 if(index===2)for(let i=0;i<8;i++){
 let a=i*pi/4;ring(cos(a)*7.94,sin(a)*7.94,1.23,64)
 line(at(9.08,a),at(9.08,a+pi/2))
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const o=new T.LineSegments(geometry,new T.LineBasicMaterial({color:index===2?0x96dfff:0xffd696,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 o.position.z=index*.08;wheels.push(o);disk.add(o)
 }
 for(let i=0;i<3;i++)filigree(i)
 const dialLight=beam(scene,0xffa33a,V(28.35,36,16.9),0,19)
 const sample=V()
 function astrolabe(k){
 disk.visible=k>.001;if(!disk.visible)return
 disk.scale.setScalar(.56+.44*k)
 wheels.forEach((o,i)=>{o.rotation.z=time*[.047,-.083,.12][i];o.material.opacity=k*[.79,.48,.36][i]})
 disk.updateWorldMatrix(true,false)
 for(let i=0;i<12;i++){
 let a=i*pi/6+wheels[0].rotation.z
 sample.set(cos(a)*8.48,sin(a)*8.48,.24).applyMatrix4(disk.matrixWorld)
 shine(sample.x,sample.y,sample.z,i%3?-1.92:-3.78,k*1.7,ivory)
 shine(sample.x,sample.y,sample.z,2,k*.24)
 }
 for(let i=0;i<490;i++){
 let a=i*2.39996+time*.112,r=10.48+sin(i*279.2)*(.1+1.57*(i%5===0))
 sample.set(cos(a)*r,sin(a)*r,sin(a*4)*.4).applyMatrix4(disk.matrixWorld)
 shine(sample.x,sample.y,sample.z,.17,k*(.55+.47*sin(i*7+time*2.4)),i%4?ivory:pearl)
 }
 }
 function coil(f){
 let a=f*7.1*pi-.8,r=5.78*Math.pow(1-f,.83)+.29
 return V(treeP.x+sin(a)*r,1+15.16*f,treeP.z+cos(a)*r)
 }
 const wreath=Array.from({length:1600},(_,i)=>coil(i/1599))
 const wire=object(root,new T.TubeGeometry(new T.CatmullRomCurve3(wreath),480,.033,5),new T.MeshBasicMaterial({color:0xffe69a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 function christmas(age){
 let f=sm(age,0,2.65),top=sm(age,2.24,2.71),wave=clamp((age-2.42)/2.3,0,1)
 wire.visible=f>0;wire.geometry.setDrawRange(0,30*Math.floor(480*f))
 wire.material.opacity=.86+.14*cos(time*2.2)
 if(f<=0)return 0
 for(let j=0;j<wreath.length*f;j++){
 let {x,y,z}=wreath[j],t=j*16.27+time*1.2
 shine(x,y,z,.31,.46)
 if(!(j%7))shine(x,y,z,1.6,.046)
 let u=(j*.637+time*.29)%1,r=.09+.62*u
 shine(x+sin(t)*r,y+cos(t*3)*r,z+r*cos(t),j%47?.132:-1.2,(1-u)*1.28,ivory)
 }
 if(f<1){let p=coil(f);shine(p.x,p.y,p.z,-3.9,2,ivory);warm.position.copy(p)}
 else warm.position.set(-15,7,1.8)
 const {x,y,z}=treeP
 shine(x,y,z+.54,-8.8,top*(1.88+.38*sin(time*3)),ivory);shine(x,y,z+.55,7,top*.47)
 if(wave>0&&wave<1)for(let j=0;j<1550;j++){
 let a=j*2.39996,r=5+wave*19+.89*sin(67*j)*cos(j*137),p=x+cos(a)*r,q=z+sin(a)*r
 shine(p,.23+.53*(1-wave)*sin(a*128)**2,q,j%32?.18:-1.54,sin(wave*pi)*1.26,ivory)
 }
 return f
 }
 const scriptPath=new T.CatmullRomCurve3([V(-4,6,-23),V(-6,7,-16),V(-1,7.5,-12),V(-5,8.2,-5),V(-14,10.5,2),V(-17,12,4),V(-7,13,6),V(2,14.6,2),V(5,19.4,-6),V(17,24,-10)])
 const ribbon=scriptPath.getSpacedPoints(1110)
 let ink=[],lastInk=null
 function trace(x,y){
 if(shotActive())return
 if(lastInk&&time-lastChime>.37&&time-lastInk.t<.18){
 let p=lastInk.p.clone().project(cam)
 if(Math.hypot(x*2-1-p.x,1-2*y-p.y)>.108){fx.play('star',.046,x*1.4-.7,.9+rnd()*.45);lastChime=time}
 }
 let depth=clamp(now[3]*.39,5,22)
 let p=V((x*2-1)*depth/cam.projectionMatrix.elements[0],(1-y*2)*depth/cam.projectionMatrix.elements[5],-depth).applyMatrix4(cam.matrixWorld)
 let a=lastInk&&time-lastInk.t<.23&&lastInk.p.distanceTo(p)<depth*.6?lastInk.p:p
 let n=Math.min(125,Math.ceil(a.distanceTo(p)/(.002*depth))+1)
 for(let j=1;j<=n;j++)ink.push({p:a.clone().lerp(p,j/n),t:time,r:depth*.016,seed:rnd()*100})
 lastInk=ink[ink.length-1];if(ink.length>2000)ink.splice(0,ink.length-2000)
 }
 function write(age){
 tip.intensity=0
 let f=sm(age,.05,2.95)
 if(age>=0&&age<7.5){
 for(let j=0;j<ribbon.length*f;j++){
 let {x,y,z}=ribbon[j],u=age-2.6*j/ribbon.length,k=1-sm(u,3.2,4.55)
 shine(x,y,z,.28,k*.86,ivory)
 if(!(j%4))shine(x,y,z,1.61,k*.047)
 for(let m=0;m<2;m++){
 let a=j*123.72+m*57,r=(.26+.62*Math.max(u,0))*sin(a*11)
 shine(x+r*sin(a),y+r*cos(a)-.09*u*u,z+.5*r*sin(a*3),j%57?.16:-1.42,k*(.66+.61*sin(a+time*4)))
 }}
 let p=ribbon[Math.floor(1110*f)]
 let b=1-sm(age,6.3,7.4);tip.position.copy(p);tip.intensity=b*78
 shine(p.x,p.y,p.z,-5.8,2.51*b,ivory);shine(p.x,p.y,p.z,3,.47*b)
 }
 while(ink.length&&time-ink[0].t>1.64)ink.shift()
 for(let {p,t,r,seed} of ink){
 let u=time-t,k=1-sm(u,.09,1.64),x=p.x+r*u*sin(seed)*2,y=p.y-r*u*u
 shine(x,y,p.z,r,k*.88,ivory)
 shine(x+r*(u+.21)*cos(17*seed),y+r*(u+.21)*sin(seed*16),p.z,seed<4?-r*6:r*.64,k*.83)
 }
 if(lastInk&&time-lastInk.t<.39){
 let {p,r}=lastInk
 shine(p.x,p.y,p.z,-r*9,1.68,ivory);shine(p.x,p.y,p.z,r*5,.3);tip.position.copy(p);tip.intensity=17
 }
 }

 // The distant stage stays anchored to the lake when the viewer looks around.
 const fx=soundstage(),stage=unit(root),events=[],shells=[]
 let configured='',lastChime=-2,wish=null
 const wind=sky.uniforms.plumes.value
 const tintGold=[1,.305,.042],silver=[.85,.91,1],roseGold=[1,.074,.26],violet=[.53,.215,1],iceBlue=[.3,.56,1]
 const uniforms={at:{value:0},px:{value:1}}
 function makeTrail(dots){
 return new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms,
 vertexShader:`
 attribute vec3 launch,velocity,col;
 attribute vec4 data;
 uniform float at,px;
 varying vec3 light;
 void main(){
 float t=at-data.x,seed=data.y,life=data.z;
 float style=data.w;
 float u=position.x;
 float tail=style==1.?2.18:style==2.?1.18:style==3.?1.46:1.24;
 float back=u*min(tail,max(0.,t));
 float q=max(0.,t-back);
 float grow=1.-exp(-(style==1.?1.96:2.42)*q);
 vec3 p=launch+velocity*grow;
 p.x+=(.33+seed*.24)*q*q;
 p.y-=(style==1.?max(6.,min(20.,abs(velocity.x)*.081+12.)):style==2.?8.:5.3)*q*q;
 if(style==1.)p.y+=min(26.,length(velocity)*.31)*q*exp(-q*1.45);
 float pulse=.64+.36*sin(u*137.+seed*976.+t*11.);
 float fade=(1.-smoothstep(life*.57,life,t))*(1.-smoothstep(.56,1.,u))*smoothstep(.0,.105,q);
 vec3 hue=mix(col,vec3(1.,.79,.48),.27*(1.-u)*exp(-q));
 ${dots?`
 float b=fract(seed*3153.3+u*137.21);
 p+=vec3(sin(b*79.),cos(b*93.),sin(b*114.))*u*(.28+seed*.62);
 p.y-=back*back*1.98;
 float hot=1.-step(.01,u);
 light=hue*fade*(.77+b*pulse*1.73+hot*1.6);
 gl_PointSize=clamp(px*(2.15+2.1*b+3.6*hot),1.,13.);
 `:`
 light=hue*fade*(.67+.91*pulse)*(style==1.?1.08:.87);
 `}
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec3 light;
 void main(){
 ${dots?'float d=length(gl_PointCoord*2.-1.);float a=exp(-d*d*4.3)*(1.-smoothstep(.6,1.,d));':'float a=1.;'}
 gl_FragColor=vec4(light*a,1.);
 #include <colorspace_fragment>
 }`})
 }
 const streamMat=makeTrail(false),glintMat=makeTrail(true)
 const shellStage=unit(stage)
 function sound(t,kind,vol,x,rate=1){events.push({t,kind,vol,pan:(x-.5)*1.65,rate})}
 // x,y are normalized positions in the locked premiere shot. All calculations thereafter are in 3D.
 function burst(at,x,y,r,style,c,n,volume=1){
 let lead=style===2?0:r>.15?1.18:.68
 const shell={at,x,y,r,style,c,n,lead,volume}
 shells.push(shell)
 if(!volume)return
 let delay=.31+.22*Math.abs(x-.5)+.08*(1-volume)
 if(lead)sound(at-lead,'lift',volume*.34,x,1.21/lead)
 sound(at+delay,'boom',volume*.79,x,(r>.2?.84:1.09)+.14*rnd())
 sound(at+delay+.18,'crackle',volume*.69,x,.84+rnd()*.35)
 }
 function fan(at,scale=1){
 for(let sign of [-1,1])burst(at,.5+.394*sign,.561,.106*scale,2,tintGold,54,.34)
 }
 function program(){
 burst(2.05,.336,.218,.282,1,tintGold,324)
 burst(4.53,.81,.236,.105,0,silver,104,.55)
 fan(5.24)
 burst(5.55,.16,.255,.146,0,roseGold,125,.61)
 burst(6.38,.52,.172,.161,3,iceBlue,142,.61)
 burst(6.92,.865,.201,.129,0,violet,118,.64)
 burst(7.59,.33,.238,.102,0,tintGold,104,.54)
 burst(8.47,.687,.147,.096,0,tintGold,95,.48)
 burst(8.84,.51,.216,.135,3,iceBlue,161,.59)
 burst(8.96,.246,.228,.164,0,roseGold,244,.86)
 burst(9.12,.246,.228,.091,0,tintGold,139,0)
 burst(9.21,.796,.253,.124,0,violet,169,.61)
 burst(9.39,.913,.289,.086,0,roseGold,109,.46)
 fan(9.48,1.11)
 burst(10.66,.645,.231,.119,3,silver,116,.58)
 burst(11.23,.12,.197,.168,1,tintGold,187,.69)
 burst(11.83,.864,.174,.175,1,tintGold,196,.68)
 burst(12.32,.45,.13,.185,3,silver,212,.78)
 for(let j=0;j<9;j++)burst(13+j*.211,.094+.101*j,.31+.061*cos(j*pi/4),.05,0,j%2?tintGold:silver,47,j%2?.24:0)
 fan(14.3,1.2)
 for(let i=0;i<8;i++)burst(15.19+i*.084,.067+i*.124,.23+.057*cos(i*1.79),.086,3,silver,75,i%3===0?.32:0)
 for(let i=0;i<3;i++){
 let x=[.19,.81,.5][i],t=[16.45,16.62,16.85][i]
 burst(t,x,i===2?.152:.216,i===2?.28:.232,1,tintGold,252,.84)
 burst(t+.12,x,i===2?.152:.216,i===2?.25:.207,1,silver,87,0)
 }
 for(let j=0;j<16;j++)burst(17.07+.33*Math.abs(j-7.5)/8,.046+.061*j,.363+.034*cos(j*2.9),.039+j%3*.008,0,j%3?silver:tintGold,46,j%5===0?.25:0)
 fan(17.35,1.28);fan(17.68,.98)
 sound(20.04,'star',.19,.5,.75)
 }
 program()
 function backdrop(x,y,d=183){
 const width=2*d*Math.tan(cam.fov*pi/360)*cam.aspect,H=width/cam.aspect
 const tilt=.185,dist=110*(1+Math.max(0,1.14-cam.aspect)*.89)
 let top=(.5-y)*H
 return V(1+(x-.5)*width,34+(dist-d)*sin(tilt)+top*cos(tilt),1+(dist-d)*cos(tilt)+top*sin(tilt))
 }
 function buildShow(){
 const key=innerWidth+'x'+innerHeight
 if(configured===key)return
 configured=key
 for(let mesh of shellStage.children)mesh.geometry.dispose()
 shellStage.clear()
 const mobile=innerWidth<720,steps=mobile?28:42
 const path=new T.BufferAttribute(new Float32Array(Array.from({length:steps},(_,i)=>[i/(steps-1),0,0]).flat()),3)
 let localSeed=8706
 const R=()=>((localSeed=Math.imul(localSeed,1664525)+1013904223>>>0)/4294967296)
 for(let s of shells){
 let depth=178+R()*28,origin=backdrop(s.x,s.y,depth),width=depth*2*Math.tan(cam.fov*pi/360)*Math.min(1.87,cam.aspect),r=width*s.r
 let willow=s.style===1,fan=s.style===2,stars=s.style===3
 let count=Math.floor(s.n*(mobile?.63:1)),attrs={launch:[],velocity:[],col:[],data:[]}
 s.origin=origin;s.worldSize=r;s.nodes=[]
 for(let j=0;j<count;j++){
 let a=j*2.39996+R()*.24,q=R(),b=q*2-1
 let radial=willow?.24+.79*Math.sqrt(q):Math.sqrt(1-b*b)*(.84+.26*R())
 let dx=sin(a)*radial,dy=cos(a)*radial,dz=b*.45
 if(willow){
 dx=sin(a)*radial;dz=cos(a)*radial*.49;dy=.54*(1-radial)+R()*.39-.164
 }else if(fan){
 a=(j%9-4)*.239+.048*(R()-.5)
 dx=1.25*sin(a);dy=1.84*cos(a)+R()*.12;dz*=.2
 }
 let life=willow?2.12+.87*R():fan?1.17+R()*.73:stars?1.74+R()*1.08:1.44+R()*.84
 let c=stars&&j%3===0?silver:s.c
 attrs.launch.push(origin.x,origin.y,origin.z)
 attrs.velocity.push(dx*r,dy*r*(willow||fan?1:.91),dz*r)
 attrs.col.push(...c.map(v=>v*(.59+.55*R())))
 attrs.data.push(s.at+R()*.08,R(),life,s.style)
 }
 const shared=Object.entries(attrs).map(([k,a])=>[k,new T.InstancedBufferAttribute(new Float32Array(a),k==='data'?4:3)])
 for(let dots of [false,true]){
 let geo=new T.InstancedBufferGeometry();geo.setAttribute('position',path);geo.instanceCount=count
 for(let [k,attr] of shared)geo.setAttribute(k,attr)
 let mesh=dots?new T.Points(geo,glintMat):new T.Line(geo,streamMat)
 mesh.frustumCulled=false;mesh.renderOrder=6;shellStage.add(mesh);s.nodes.push(mesh)
 }
 }
 }
 // Rasterize system calligraphy only to sample target coordinates. Each speck flies independently.
 function greeting(age){
 if(!$('wish').checked||age<19.05||age>22.15)return
 if(!wish){
 let c=document.createElement('canvas');c.width=1100;c.height=180
 let g=c.getContext('2d',{willReadFrequently:true})
 g.font='italic 130px "Snell Roundhand", "Apple Chancery", Georgia, serif';g.textAlign='center'
 g.fillText('Merry Christmas',550,125,1030)
 let pixels=g.getImageData(0,0,c.width,c.height).data;wish=[]
 for(let y=0;y<180;y+=2)for(let x=0;x<1100;x+=2)if(pixels[(y*1100+x)*4+3]>110&&rnd()>.18)wish.push([x/1100-.5,y/1100-.083,rnd(),rnd()])
 }
 let form=sm(age,19.05,20.13),fade=sm(age,21.32,22.15),width=Math.min(.84,.94/cam.aspect)
 for(let [x,y,u,v] of wish){
 let p=backdrop(.5+width*x,.162+y*cam.aspect*width)
 let da=1-form+fade
 shine(p.x+da*(u-.45)*146+fade*29,p.y+da*(v-.33)*52,p.z+da*31*u,.83,(1-fade)*form*(.84+.46*sin(u*137+age*5)),ivory)
 }
 }
 function salvos(age){
 buildShow()
 stage.visible=age>=0&&age<=22.2
 uniforms.at.value=age;uniforms.px.value=clamp(engine.domElement.height/760,.72,2)
 let flash=0,lit=[],tint=V()
 for(let s of shells){
 let t=age-s.at
 for(let o of s.nodes)o.visible=t>=0&&t<4.05
 if(t< -s.lead||t>4.03)continue
 let {x,y,z}=s.origin
 if(t<0){
 for(let j=0;j<98;j++){
 let f=1+(t-j*.0031)/s.lead;if(f<0)break
 let Y=y-(1-f)*(y+8)*(1-.28*f)
 shine(x+sin(f*7)*.44,Y,z,j?.75:-4.8,(1-j/98)*.93,ivory)
 }
 continue
 }
 let f=Math.exp(-2.94*t),w=clamp(s.r*5,.12,1)
 shine(x,y,z,-s.worldSize*1.58,(2.76*f+.67*(1-sm(t,.62,1.98)))*w,ivory)
 shine(x,y,z,s.worldSize*1.68,(.51*f+.13*(1-sm(t,.7,2))),s.c)
 let power=w*(f+.24)*(1-sm(t,1.07,3.48))
 if(s.volume>0&&power>.012)lit.push({s,power,t})
 if(power>flash){flash=power;fireLight.position.set(x*.44,y,z*.59);fireLight.intensity=power*34200;fireLight.color.setRGB(...s.c)}
 }
 lit.sort((a,b)=>b.power-a.power)
 for(let i=0;i<Math.min(6,lit.length);i++){
 let {s,power,t}=lit[i],p=sample.copy(s.origin).project(cam)
 let X=p.x*.5+.5,id=s.c===silver||s.c===iceBlue?2:s.c===roseGold||s.c===violet?1:0
 ripple[i].set(X<.5?clamp(X*.31,.034,.045):clamp(.82+X*.15,.915,.957),power*1.93,id)
 wind[i].set(X+t*.009,.5+.5*p.y-t*.046,s.r*(.31+sm(t,0,2)),power*.63)
 tint.addScaledVector(V(...s.c),power)
 }
 sky.tint.copy(tint).multiplyScalar(.46/Math.max(1,tint.length()))
 greeting(age)
 return Math.min(1.35,flash)
 }

 const book=$('spellbook'),keys7=[...$('powers').querySelectorAll('button')],hint=$('spellHint'),brand=document.querySelector('.brand small')
 let night=0,dark=false,chosen=-1,started=-99,tree=-99,clockAt=-99,salvo=-99,inkAt=-99
 let prior=0,session=0,worker,feed,video,ready=false,busyFrame=false,prev=0,timer,trackTime=-1,holding=false
 let notifyUntil=0
 const say=(s,d=0)=>{if(d||performance.now()>notifyUntil){if(hint.textContent!==s)hint.textContent=s;notifyUntil=performance.now()+d}}
 function notes(i){
 if(!audioCtx||!wantsMusic)return
 const ctx=audioCtx
 ;[[1174,1568,2349],[523,659,784,1046,1319,1568,2093],[196,294,392,587,784],[523,784,1046,1568]][i].forEach((hz,k)=>{
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.21+k*(i===1?.36:.17)
 o.frequency.value=hz;o.connect(g);g.connect(bus);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+2.1);o.start(t);o.stop(t+2.2)
 })
 }
 function cast(i){
 if(!spellMode)return
 if(paused)$('pause').click()
 fx.reset();charge=null;document.body.classList.remove('spectacle')
 chosen=i;focus([3,2,1,0][i]);started=time;ink.length=0;lastInk=null
 clockAt=salvo=inkAt=-99
 if(i===0)inkAt=time+.37
 if(i===1)tree=time+.49
 if(i===2){clockAt=time+.19;dark=!dark}
 if(i===3){salvo=time;dark=true;if(tree<0)tree=time-5;input.reset()}
 if(i===2)fx.play('bell',.55)
 if(i<2)notes(i);wake()
 keys7.forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'))
 say(['星光轨迹  ·  随指尖写下星光','圣诞树  ·  看星光爬上树梢',dark?'午夜魔法阵  ·  再比 V 回到黄昏':'晨曦初现  ·  暮金时刻','烟花绽放  ·  献给你的平安夜'][i],2700)
 }
 function step(dt){
 for(let p of ripple)p.y=0;fireLight.intensity=0;sky.tint.setScalar(0);for(let p of wind)p.w=0
 stage.visible=false;sky.uniforms.gala.value+=(Number(shotActive())-sky.uniforms.gala.value)*(1-Math.exp(-dt*3.3))
 document.body.classList.toggle('spectacle',shotActive()&&time-salvo>1.18&&performance.now()-wakeTime>650)
 if(ready&&!paused&&!shotActive())capture()
 let delta=Number(dark)-night
 night+=Math.sign(delta)*Math.min(Math.abs(delta),dt*(chosen===3?.98:.49))
 root.visible=!!spellMode
 let flash=0
 if(spellMode){
 count=0;sparkMat.uniforms.pixels.value=engine.domElement.height*cam.projectionMatrix.elements[5]*.5
 let age=time-clockAt,k=sm(age,0,1.32)*(1-sm(age,10,12))
 astrolabe(k);dialLight.intensity=k*146
 let f=christmas(tree===-99?-1:time-tree)
 warm.intensity=f>0?147+34*f+15*sin(time*3):0
 write(inkAt===-99?-1:time-inkAt)
 if(salvo!==-99){
 let a=time-salvo
 fx.tick(a,events)
 if(a<=22.2)flash=salvos(a)
 else{salvo=-99;wake();input.reset();say('再放一场  ·  双手靠近后展开，或按 4',3200)}
 }else drawCharge()
 if(clockAt!==-99&&age<3.1)for(let {g,rate} of hands)g.rotation.z-=(rate<-.05?5:rate<-.001?2:1)*tau*sm(age,0,2.8)
 
 geo.setDrawRange(0,count);for(let a of [pos,shade,radius])a.needsUpdate=true
 const title=night>.58?'魔法学院 · 午夜星河':'魔法学院 · 暮金时刻';if(brand.textContent!==title)brand.textContent=title
 if(spellMode==='pointer'&&!shotActive())say('移动描星  ·  轻点钟面、圣诞树或夜空')
 }
 lightRig(night,flash,dt)
 }
 function frame(v){
 if(!spellMode)return
 if(view===0&&chosen===3){v[1]=34;v[3]=110;v[4]=0;v[5]=.185}
 if(view===1&&chosen===2){v[1]=35.33;v[4]=-.51;v[5]=.105;v[3]=43}
 if(view===3&&chosen===0){v[1]=19;v[3]=54;v[5]=.106}
 }
  // Gesture confirmation is rendered in the same world as the light trails.
 let charge=null
 function feedback(kind,f,...xy){charge=kind?{kind,f,xy,at:time}:null}
 function inFront(x,y){
 return V((x*2-1)*7/cam.projectionMatrix.elements[0],(1-y*2)*7/cam.projectionMatrix.elements[5],-7).applyMatrix4(cam.matrixWorld)
 }
 function drawCharge(){
 if(!charge||time-charge.at>.23)return
 let {kind,f,xy}=charge,[x,y]=xy,c=kind==='V'?pearl:honey
 let o=inFront(x,y),r=.32+.09*sin(time*4)
 if(kind==='V'){
 for(let i of [2,4]){let p=inFront(xy[i],xy[i+1]);shine(p.x,p.y,p.z,-.44,1.48,c)}
 }else{
 shine(o.x,o.y,o.z,1.42,.39*f,c);shine(o.x,o.y,o.z,-1.16,.58+f,c)
 }
 for(let i=0;i<126*f;i++){
 let a=tau*i/126,p=V(sin(a)*r,cos(a)*r,0).applyQuaternion(cam.quaternion).add(o)
 shine(p.x,p.y,p.z,.047,.88,c)
 }
 if(kind==='fist'||kind==='pair')for(let i=0;i<208;i++){
 let q=(i*.618+time*.72)%1,a=i*4.5+q*2.3
 let p=V(sin(a),cos(a),0).multiplyScalar(.91*(1-q)).applyQuaternion(cam.quaternion).add(o)
 shine(p.x,p.y,p.z,.047,f*q,ivory)
 if(kind==='fist')shine(-15+cos(a)*10*(1-q),4+q*11+2*sin(a),-4+sin(a)*10*(1-q),.25,f*q*1.3)
 }
 }
 function tap(e){
 if(spellMode!=='pointer'||paused||document.body.classList.contains('clean'))return
 let u=2*e.clientX/innerWidth-1,v=1-2*e.clientY/innerHeight
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(u,v),cam)
 let treeHit=ray.ray.intersectBox(new T.Box3(V(-20,.5,-9),V(-10,17.5,1)),V())
 const face=V(29.3,36,12.92)
 if(treeHit){cast(1);return}
 if(ray.ray.distanceToPoint(face)<6.9){cast(2);return}
 if(v>.37&&ray.ray.direction.y>-.045&&time-salvo>22.15)cast(3)
 }
 let down=null
 C.addEventListener('pointerdown',e=>{down=px.size===1&&!document.body.classList.contains('clean')?[e.x,e.y,performance.now()]:null})
 C.addEventListener('pointerup',e=>{if(down&&performance.now()-down[2]<420&&Math.hypot(e.x-down[0],e.y-down[1])<6)tap(e);down=null})
 

 const input=spellInput(i=>{if(!shotActive())cast(i)},trace,say,feedback)
 function shotActive(){return salvo!==-99&&time-salvo<22.16}
 
 function stop(){
 ++session;clearTimeout(timer);ready=busyFrame=false;trackTime=-1
 worker?.terminate();worker=null
 feed?.getTracks().forEach(t=>t.stop());feed=null
 if(video){video.pause();video.srcObject=null;video=null}
 input.reset()
 }
 function fallback(){
 stop();spellMode='pointer';$('magicMode').textContent='指尖模式'
 say('相机不可用，已切换至鼠标和触屏',5000)
 }
 async function capture(){
 const ts=performance.now(),id=session
 if(!video||busyFrame||ts-prev<61||video.readyState<2||video.currentTime===trackTime)return
 busyFrame=true;prev=ts;trackTime=video.currentTime
 try{
 let frame=await createImageBitmap(video)
 if(id!==session){frame.close();return}
 worker.postMessage({frame,ts},[frame])
 }catch{if(id===session)fallback()}
 }
 async function startCamera(){
 const id=session
 try{
 let stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:24}},audio:false})
 if(id!==session){stream.getTracks().forEach(t=>t.stop());return}
 feed=stream;stream.getVideoTracks()[0].onended=()=>{if(id===session)fallback()}
 video=document.createElement('video');video.muted=true;video.playsInline=true;video.srcObject=stream;await video.play()
 if(id!==session)return
 say('正在唤醒魔法  ·  首次加载约 9 MB',30000)
 worker=new Worker('hands.js?v=7')
 timer=setTimeout(()=>{if(id===session)fallback()},35000)
 worker.onerror=()=>{if(id===session)fallback()}
 worker.onmessage=({data})=>{
 if(id!==session)return
 if(data.error)return fallback()
 if(data.ready){ready=true;clearTimeout(timer);say('伸出食指，在空中画一道星光',1600);return}
 busyFrame=false
 if(!paused&&!shotActive()){if(data.palms.length)wake();input.hands(data.palms,performance.now())}
 }
 worker.postMessage({init:true})
 }catch{if(id===session)fallback()}
 }
 function exit(){
 if(!spellMode)return
 fx.reset();stop();spellMode='';document.body.classList.remove('casting','clean','spectacle')
 for(let l of [warm,tip,dialLight,fireLight])l.intensity=0
 dark=false;tree=salvo=clockAt=inkAt=-99;chosen=-1;holding=false
 brand.textContent='魔法学院 · 暮金时刻';focus(prior);wake()
 }
 function begin(mode){
 book.close();if(!preference)audio();prior=view;spellMode=mode;document.body.classList.add('casting')
 $('magicMode').textContent=mode==='pointer'?'指尖模式':'手势模式'
 cast(0)
 if(mode==='camera'){say('请允许使用摄像头  ·  仅在本机识别',30000);startCamera()}
 }
 $('wand').onclick=()=>{if(spellMode)exit();wake();book.showModal()}
 $('spellClose').onclick=()=>book.close()
 $('finger').onclick=()=>begin('pointer');$('recognize').onclick=()=>begin('camera')
 $('clearView').onclick=()=>document.body.classList.add('clean')
 $('leaveSpell').onclick=exit;$('magicMode').onclick=$('wand').onclick
 keys7.forEach((b,i)=>b.onclick=()=>cast(i))
 addEventListener('pagehide',exit)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&spellMode==='camera')exit()})
 function pointer(e){
 if(spellMode!=='pointer'||paused||e.shiftKey||e.buttons>1||px.size>1||(e.pointerType==='mouse'&&e.buttons))return
 if(e.pointerType!=='mouse'&&!holding)return
 input.point(e.clientX/innerWidth,e.clientY/innerHeight,performance.now(),innerWidth/innerHeight)
 }
 C.addEventListener('pointerdown',e=>{holding=true;pointer(e)})
 C.addEventListener('pointermove',e=>{if(spellMode==='pointer'&&e.pointerType!=='mouse'&&holding&&px.size===1&&!e.shiftKey){e.stopImmediatePropagation();px.set(e.pointerId,e)}pointer(e)},true)
 for(let evt of ['pointerup','pointercancel'])C.addEventListener(evt,()=>{holding=false})
 function key(e){
 if(book.open)return true
 if(!spellMode)return false
 if(shotActive()&&['5','6','0','Home'].includes(e.key))return true
 if(e.key.toLowerCase()==='h'){document.body.classList.toggle('clean');return true}
 if(e.key==='Escape'){exit();return true}
 if(/^[1-4]$/.test(e.key)){if(!e.repeat)cast(Number(e.key)-1);return true}
 return false
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)fx.cut()})
 return {key,frame,step,exit,silence:fx.cut}
}


// Original procedural foley. Each cue is fired by the same clock as the particles.
function soundstage(){
 let cache=new Map(),channel,compress,echo,wet,sources=new Set(),last=-10,duck=false,suspended=false
 const active=()=>audioCtx&&wantsMusic&&bus&&!document.hidden
 function prepare(){
 if(channel)return
 const ctx=audioCtx
 channel=ctx.createGain();compress=ctx.createDynamicsCompressor()
 compress.threshold.value=-13;compress.knee.value=13;compress.ratio.value=6;compress.attack.value=.005;compress.release.value=.26
 channel.connect(compress);compress.connect(bus)
 echo=ctx.createDelay(1);echo.delayTime.value=.395
 let filter=ctx.createBiquadFilter();filter.frequency.value=1450
 wet=ctx.createGain();wet.gain.value=.26
 channel.connect(echo);echo.connect(filter);filter.connect(wet);wet.connect(compress);wet.connect(echo)
 }
 function sampleBuffer(type){
 if(cache.has(type))return cache.get(type)
 const rate=32000,length=({lift:1.21,boom:2.6,crackle:2.35,bell:4,star:.89})[type]
 let b=audioCtx.createBuffer(1,Math.ceil(rate*length),rate),out=b.getChannelData(0),low=0,mid=0,sub=0,pop=0,phase=0,hi=0
 for(let i=0;i<out.length;i++){
 let t=i/rate,u=t/length,r=Math.random()*2-1,v=0
 sub+=.014*(r-sub);low+=.054*(r-low);mid+=.35*(r-mid)
 if(type==='lift'){
 phase+=tau*(510+970*u+34*sin(t*23))/rate
 v=(.29*sin(phase)+.39*(r-mid)+.88*mid)*Math.pow(sin(pi*u),1.5)*(.75+.24*sin(46*t))
 }else if(type==='boom'){
 phase+=tau*(45+132*Math.exp(-33*t))/rate
 v=.76*sin(phase)*Math.exp(-9*t)+1.72*r*Math.exp(-49*t)+1.24*mid*Math.exp(-11*t)+3.8*low*Math.exp(-4.3*t)+6.2*sub*Math.exp(-1.94*t)
 v=Math.tanh(v*1.25)
 }else if(type==='crackle'){
 if(Math.random()<.0055*(1-u))pop=Math.random()**3
 pop*=.987
 v=((r-mid)*pop*1.8+.089*mid)*(1-u)**.61
 }else if(type==='bell'){
 for(const [f,w] of [[146.83,.41],[294,.33],[352,.21],[437,.19],[590,.12],[801,.07],[1161,.067]])v+=w*sin(tau*f*t)*Math.exp(-t*(.86+f*.0018))
 v+=mid*.31*Math.exp(-21*t)
 }else v=(sin(tau*1319*t)+.6*sin(tau*1976*t)+.23*sin(tau*2643*t))*Math.exp(-6.7*t)
 out[i]=v*Math.min(1,t*640,(length-t)*20)
 }
 cache.set(type,b);return b
 }
 function play(type,volume,pan=0,speed=1){
 if(!active()||paused)return
 prepare()
 const src=audioCtx.createBufferSource(),g=audioCtx.createGain(),stereo=audioCtx.createStereoPanner()
 src.buffer=sampleBuffer(type);src.playbackRate.value=speed
 g.gain.value=volume;stereo.pan.value=clamp(pan,-1,1)
 src.connect(g);g.connect(stereo);stereo.connect(channel)
 sources.add(src);src.onended=()=>{sources.delete(src);src.disconnect();g.disconnect();stereo.disconnect()}
 src.start()
 }
 function lower(on){
 if(duck===on)return
 duck=on
 if(musicBus)musicBus.gain.setTargetAtTime(on?.38:1,audioCtx.currentTime,on?.34:.72)
 }
 function cut(){
 for(let s of sources)s.stop()
 if(channel){channel.disconnect();compress.disconnect();echo.disconnect();wet.disconnect();channel=null}
 sources.clear()
 }
 function reset(){cut();last=-10;lower(false)}
 function tick(age,events){
 if(age<0)return
 lower(age<20.4&&active()&&!paused)
 if(paused||!active()){
 if(!suspended)cut()
 suspended=true;last=age;return
 }
 suspended=false
 for(let e of events)if((e.kind!=='star'||$('wish').checked)&&e.t>last&&e.t<=age&&age-e.t<.25)play(e.kind,e.vol,e.pan,e.rate)
 last=age
 }
 return {play,reset,tick,cut}
}

// Distinct poses, with timed confirmation and neutral release.
function spellInput(cast,trace,say,feedback=()=>{}){
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 let pose='',start=0,last=-1,seen=0,armed=0,together=0,latch=false,neutral=0,lock=0,sx,sy,frames=0,lastTip=0
 function clear(){pose='';frames=0;armed=together=0;sx=undefined;feedback('',0)}
 function reset(){clear();last=-1;latch=false;lock=neutral=0}
 function fire(i,t){
 clear();latch=true;neutral=0;lock=t+1050;cast(i)
 }
 function hands(list,t){
 if(last>=0&&t-last>300){clear();if(t-last>530)latch=false}
 if(!list.length){
 if(t-last>200){clear();say('把手举到镜头前  ·  食指描星，V 字切换昼夜')}
 if(t-last>450)latch=false
 return
 }
 last=t
 const h=list[0],base=dist(h[0],h[9]),up=[8,12,16,20].map(k=>
 dist(h[k],h[0])>dist(h[k-2],h[0])+base*.21&&dist(h[k],h[k-3])>dist(h[k-2],h[k-3])*1.36)
 const n=up.filter(Boolean).length,p=h[8],m=h[12],facing=up[0]&&up[1]&&dist(p,m)>base*.42
 let both=list.length===2,gap=both?dist(h[9],list[1][9]):0
 const name=both?'pair':base<.04?'none':n===1&&up[0]?'point':n===2&&facing?'V':n>=3?'open':n===0?'fist':'none'
 if(latch){
 if(name==='V'||name==='pair'&&gap>.3)neutral=0
 else if(!neutral)neutral=t
 else if(t-neutral>250)latch=false
 }
 if(t<lock||latch)return
 if(name!==pose){
 if(name==='none'&&t-seen<120)return
 start=t;pose=name;frames=0;feedback('',0)
 }
 frames++;seen=t
 const held=t-start,x=u=>Math.max(.02,Math.min(.98,(.905-u.x)*1.235)),y=u=>Math.max(.02,Math.min(.98,(u.y-.055)*1.13))
 if(both){
 armed=0
 if(gap<.305&&frames>=2)together=t+1900
 if(together>t&&gap>.54)return fire(3,t)
 let other=list[1][9]
 feedback('pair',together>t?.97:.23,(x(h[9])+x(other))/2,(y(h[9])+y(other))/2)
 say(together>t?'向两侧展开双手，释放烟花':'双手先靠拢')
 return
 }
 if(name==='open'&&armed>t&&frames>=2)return fire(1,t)
 if(name==='fist'){
 if(held>=450&&frames>=4)armed=t+1500
 feedback('fist',Math.min(1,held/450),x(h[9]),y(h[9]))
 say(armed>t?'现在张开手掌':'握拳蓄力  ·  稍等片刻');return
 }
 if(name==='V'){
 armed=0
 feedback('V',Math.min(1,held/950),(x(p)+x(m))/2,(y(p)+y(m))/2,x(p),y(p),x(m),y(m))
 say('保持 V 字，直到星环闭合')
 if(held>=950&&frames>=6)fire(2,t)
 return
 }
 if(name==='point'&&frames>=2){
 if(t-lastTip>220||sx===undefined){sx=x(p);sy=y(p)}
 let d=Math.hypot(x(p)-sx,y(p)-sy),alpha=Math.min(.87,.24+5.8*d)
 if(d>.002){sx+=(x(p)-sx)*alpha;sy+=(y(p)-sy)*alpha}
 lastTip=t;trace(sx,sy);say('食指描星  ·  比 V 保持一秒切换昼夜');return
 }
 say('伸出食指描星  ·  握拳再张开点亮圣诞树')
 }
 return {hands,reset,point:trace}
}
