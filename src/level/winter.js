import * as T from 'three'
import {center,ice,ground,base} from './trail.js'
import {mulberry32} from '../core/math.js'

function grain(){
 const rand=mulberry32(89),size=512,bytes=new Uint8Array(size*size*4)
 for(let i=0;i<bytes.length;i++)bytes[i]=rand()*256
 const map=new T.DataTexture(bytes,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
function fractures(){
 const c=document.createElement('canvas')
 c.width=c.height=2048
 const ctx=c.getContext('2d'),rand=mulberry32(394)
 function crack(x,y,angle,width,count){
  for(let i=0;i<count;i++){
   angle+=.55*(rand()-.5)
   const l=4+rand()*33, X=x+Math.cos(angle)*l,Y=y+Math.sin(angle)*l
   ctx.strokeStyle='rgba(209,238,255,'+(.25+.62*rand())+')'
   ctx.lineWidth=width*(.6+.8*rand())
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
   if(width>1&&rand()<.15)crack(x,y,angle+rand()*2-1,width*.46,7)
   x=X;y=Y
  }
 }
 for(let i=0;i<160;i++)crack(2048*rand(),2048*rand(),rand()*6.28,.45+2*rand()**4,5+38*rand())
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=8
 return map
}

// An angular field shared by the sky and the specular layer under the ice.
const air=`
uniform sampler2D grain;
uniform float winterTime;
float nn(vec2 p){return texture2D(grain,(p+.5)/512.,-10.).r;}
float f(vec2 p){return .54*nn(p)+.28*nn(2.07*p)+.13*nn(4.33*p)+.05*nn(p*9.75);}
float star(vec2 p,float limit){
 vec2 q=floor(p);
 vec3 a=texture2D(grain,(q+.5)/512.,-9.).rgb;
 float r=length(fract(p)-(.22+.56*a.yz));
 return smoothstep(limit,1.,a.x)*exp(-r*r*125.);
}
vec3 polar(vec3 ray){
 float h=max(0.,ray.y);
 vec2 dir=normalize(ray.xz+.00001);
 float t=winterTime*.065;
 vec3 sky=mix(vec3(.025,.052,.106),vec3(.001,.003,.014),smoothstep(0.,.58,h));
 vec2 p=dir*(3.-2.*h);
 sky+=vec3(.006,.011,.027)*f(p*4.);
 sky+=vec3(.026,.006,.034)*pow(max(0.,1.-h*2.),2.);
 vec2 st=ray.xy/(.65+abs(ray.z)) * 165.+ray.zy*41.;
 float stars=star(st,.948)*.67+star(st*1.95,.92)*.22+star(st*.48,.985)*2.;
 sky+=stars*vec3(.86,.91,1.)*smoothstep(.045,.38,h);
 vec3 glow=vec3(0.);
 // Ripple the footprint of each sheet and integrate the luminous rays above it.
 for(int i=0;i<3;i++){
  float k=float(i);
  vec2 a=normalize(dir+vec2(.34*h+.08*sin(3.*h+t),.12*h))*(1.93+.39*k)+vec2(8.*k,t*.23);
  float loop=sin(3.6*a.x+.24*t+1.85*sin(a.x*1.9-k+t*.12));
  float warp=f(a*1.8+2.6*f(a*1.3+t*.25));
  float floorH=.172+.129*k+.129*sin(3.35*dir.x+.37*t+k*3.55)+.125*(warp-.46)+.069*loop;
  float beam=f(a*55.+warp*3.8+vec2(.8*t,.3*t));
  float curtain=.045+1.17*smoothstep(.28,.8,f(a*1.1+.32*t));
  float height=h-floorH;
  float v=height/(.10+.175*warp);
  float core=exp(-max(v,0.)*1.88)*smoothstep(-.065,.033,height);
  float veil=exp(-abs(v)*1.4);
  float strands=.36+.46*beam*beam+.025*nn(a*173.+t);
  vec3 light=mix(vec3(.06,1.,.41),vec3(.023,.42,.33),smoothstep(.035,.245,height));
  glow+=curtain*(light*(.54*core*strands+.072*veil)+vec3(.86,.029,.295)*exp(-abs(height+.028)*83.)*(.065+.19*beam)+vec3(.071,.009,.068)*exp(-abs(height-.24)*5.));
 }
 return sky+glow*smoothstep(.022,.145,h)*(1.-smoothstep(.65,1.,h));
}
`
export function winter(scene){
 const uniforms={winterTime:{value:0},grain:{value:grain()},fracture:{value:fractures()}}
 const sky=new T.Mesh(new T.SphereGeometry(1080,48,24),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;
  void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:air+`
  varying vec3 ray;
  void main(){
   gl_FragColor=vec4(polar(normalize(ray)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=5
 scene.add(sky)
 const moon=new T.DirectionalLight(0xb1c9ff,.96)
 moon.castShadow=true
 moon.shadow.mapSize.set(2048,2048)
 Object.assign(moon.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:2,far:99})
 moon.shadow.normalBias=.012;moon.shadow.bias=-.00009;moon.shadow.radius=2
 // Cool skylight and snow bounce keep the shaded side of the team readable.
 const fill=new T.HemisphereLight(0x91afea,0x849bc6,1.28)
 const head=new T.SpotLight(0xfff4d8,126,31,1.24,.998,1.56)
 const rim=new T.DirectionalLight(0x9bc7ff,.62)
 rim.position.set(7,3,-6)
 scene.add(moon,moon.target,fill,head,head.target,rim)
 scene.fog=new T.FogExp2(0x233857,.008)
 const mat=new T.MeshStandardMaterial({roughness:.94})
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='attribute vec3 road;varying vec3 R;varying vec3 W;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nR=road;W=position;')
  shader.fragmentShader=air+'uniform sampler2D fracture; varying vec3 R;varying vec3 W;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec2 uvw=W.xz;
   float wind=f(uvw*vec2(.38,1.4));
   vec3 grit=texture2D(grain,uvw*.23).rgb;
   float fine=texture2D(grain,uvw*.73).r;
   float edge=abs(R.x+.095*(wind-.5));
   float track=1.-smoothstep(1.55,2.48,edge+.86*wind);
   float rut=abs(edge-.37-.06*sin(W.z*.6));
   float ski=1.-smoothstep(.02,.066+fwidth(edge),rut);
   float powder=f(uvw*.14)+.32*wind;
   float lake=R.y*smoothstep(.46,.66,1.22-powder+track*.14);
   float fissure=texture2D(fracture,uvw*.041+wind*.003).a;
   fissure+=.34*texture2D(fracture,uvw*.027+wind*.0035,1.7).a+texture2D(fracture,uvw*.058+wind*.0025,1.).a*.37;
   float density=.78+wind*.22+(grit.x+grit.y+fine-1.5)*.29-.15*track-.18*ski;
   density+=track*(texture2D(grain,uvw*vec2(.045,.006)).r-.5)*.25;
   diffuseColor.rgb*=mix(vec3(.78,.855,1.)*density,vec3(.058,.15,.235)+fissure*.44,lake);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(normal+vec3(grit.xy-.5,0.)*(.12-.032*lake));`).replace('#include <opaque_fragment>',`
   if(lake>.005){
    vec3 eye=normalize(W-cameraPosition);
    vec3 ray=reflect(eye,normalize(vec3((wind-.5)*.043,1.,(fine-.5)*.014)));
    outgoingLight+=lake*(vec3(.007,.024,.041)+polar(ray)*(.135+.38*pow(1.-abs(eye.y),4.))+.073*fissure);
   }
   outgoingLight+=vec3(.002,.005,.007)*wind*(.8+.2*sin(winterTime*.25+W.x*.11));
   #include <opaque_fragment>`)
 }
 for(let part=-2;part<14;part++){
  const verts=[],road=[],idx=[],sides=[]
  for(let i=-60;i<=60;i++)sides.push(Math.sign(i)*(.205*Math.abs(i)+.0026*Math.max(Math.abs(i)-21,0)**3))
  for(let k=0;k<=120;k++){
   const d=part*50+k*50/120
   for(let i=0;i<sides.length;i++){
    const a=sides[i],x=center(d)+a,j=verts.length/3
    verts.push(x,ground(x,d),-d)
    road.push(a,ice(d),base(d))
    if(k*i>0)idx.push(j-122,j-121,j,j-122,j,j-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('road',new T.Float32BufferAttribute(road,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  const patch=new T.Mesh(geo,mat);patch.receiveShadow=true;scene.add(patch)
 }
 return (s,camera)=>{
  const {x,d}=s.at(0),y=base(d)
  sky.position.copy(camera.position)
  moon.target.position.set(x,y,-d-5);moon.position.copy(moon.target.position).add(new T.Vector3(-27,26,21))
  const lead=s.at(7.5)
  head.position.set(x,y+1.68,-d-.19);head.target.position.set(lead.x,base(lead.d)+.21,-lead.d-1)
  head.intensity=24*(s.crash?.23:1)
  uniforms.winterTime.value=s.clock
 }
}
