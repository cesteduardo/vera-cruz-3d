import {J} from './figura.js';
// WGSL. O relevo da praia (alt, costa) existe também em lugares/praia.js: as duas versões têm de andar juntas.
export const COMUM=/*wgsl*/`
struct G{vp:mat4x4f,vpN:mat4x4f,vpP:mat4x4f,inv:mat4x4f,sh:mat4x4f,cam:vec4f,sol:vec4f,cSol:vec4f,cZen:vec4f,cHor:vec4f,cSom:vec4f,cReb:vec4f,nev:vec4f,ag1:vec4f,ag2:vec4f,par:vec4f,pos:vec4f,jit:vec4f,ext:vec4f}
@group(0) @binding(0) var<uniform> g:G;
@group(0) @binding(1) var ruido:texture_2d<f32>;
@group(0) @binding(2) var amL:sampler;
@group(0) @binding(3) var mapaS:texture_depth_2d;
@group(0) @binding(4) var amS:sampler_comparison;
@group(0) @binding(5) var<storage,read> oc:array<vec4f>;
@group(0) @binding(6) var pegadas:texture_2d<f32>;
@group(0) @binding(7) var<storage,read> ossos:array<vec4f>;
fn costa(x:f32)->f32{return 12.+1.6*sin(x*.045+.6)+.7*sin(x*.11+2.1);}
fn alt(x:f32,z:f32)->f32{let s=costa(x)-z;var b=0.;if(s>0.){b=2.*(1.-exp(-s*.035))+smoothstep(26.,46.,s)*(.75+.45*sin(x*.13)+.25*sin(x*.31+1.));}else{b=s*.055-.0005*s*s;}
 let u=.05*sin(x*.35+z*.22)+.035*sin(x*.8-z*.55+1.3)+.02*sin(x*1.7+z*1.1);return b+u*smoothstep(1.,8.,abs(s));}
fn nivel(x:f32)->f32{let t=g.cam.w;return .05+.05*sin(t*.55+x*.06)+.016*sin(t*.92+x*.21+1.);}
fn onda(x:f32,z:f32)->vec2f{let t=g.cam.w;let q=z-costa(x);let ph=q*.62+t*1.05+sin(x*.07+t*.1)*1.5+sin(x*.19+1.)*.55;let c=.5+.5*sin(ph);let k=c*c*c;
 let e=smoothstep(.5,5.,q)*mix(.27,.06,smoothstep(7.,30.,q));let y=nivel(x)*exp(-max(q,0.)/7.)+k*e;
 let fr=smoothstep(.72,1.,.5+.5*sin(ph+.5))*smoothstep(1.,4.,q)*(1.-smoothstep(8.,15.,q));return vec2f(y,fr);}
fn qd(x:f32)->f32{return x*x;}
fn hash(p:vec2f)->f32{return fract(sin(dot(p,vec2f(127.1,311.7)))*43758.5453);}
fn ceuBase(d:vec3f)->vec3f{let h=max(d.y,0.);var c=mix(g.cHor.rgb,g.cZen.rgb,1.-exp(-h*g.cHor.w));let s=max(dot(d,g.sol.xyz),0.);
 c+=g.cSol.rgb*(pow(s,5.)*g.ext.x+pow(s,48.)*g.ext.y);return c;}
fn ceu(d:vec3f)->vec3f{var c=ceuBase(d);if(d.y>.015){let q=d.xz/(d.y+.12);let t=g.cam.w*.0012;let a=textureSampleLevel(ruido,amL,q*.045+vec2f(t,0.),1.).r;let b=textureSampleLevel(ruido,amL,q*.13-vec2f(t*1.7,.3),0.).b;
  let m=smoothstep(g.ext.z,g.ext.z+.3,a*.72+b*.28)*smoothstep(.015,.2,d.y);let s=max(dot(d,g.sol.xyz),0.);c=mix(c,c*1.06+g.cSol.rgb*(.10+.22*pow(s,4.)),m*g.ext.w);}
 return c;}
fn neblina(c:vec3f,p:vec3f)->vec3f{let v=p-g.cam.xyz;let d=length(v);let u=v/max(d,.001);let f=1.-exp(-max(d-g.nev.z,0.)*g.nev.x*exp(-max(p.y,0.)*g.nev.y));
 return mix(c,ceuBase(normalize(vec3f(u.x,max(u.y,.0)*.6+.02,u.z))),clamp(f,0.,1.));}
fn sombra(p:vec3f,n:vec3f,r:f32)->f32{let q=g.sh*vec4f(p+n*.035+g.sol.xyz*.02,1.);let uv=q.xy*vec2f(.5,-.5)+.5;if(any(uv<vec2f(.005))||any(uv>vec2f(.995))||q.z>1.){return 1.;}
 let a=r*6.2832;let k=vec2f(cos(a),sin(a))*g.nev.w;let l=vec2f(-k.y,k.x);var s=textureSampleCompareLevel(mapaS,amS,uv,q.z-.0006);
 s+=textureSampleCompareLevel(mapaS,amS,uv+k,q.z-.0006)+textureSampleCompareLevel(mapaS,amS,uv-k,q.z-.0006)+textureSampleCompareLevel(mapaS,amS,uv+l*1.6,q.z-.0006)+textureSampleCompareLevel(mapaS,amS,uv-l*1.6,q.z-.0006);let bo=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));return mix(1.,s*.2,smoothstep(.01,.16,bo));}
/* luz em massas: passagem do claro ao escuro mais curta que a física, sombra tingida */
fn luz(alb:vec3f,n:vec3f,s:f32,env:f32)->vec3f{let l=dot(n,g.sol.xyz);let d=smoothstep(-env,.72,l);let dd=mix(d,smoothstep(.12,.62,d),.45);
 let am=mix(g.cReb.rgb,g.cSom.rgb,smoothstep(-.7,.75,n.y));return alb*(g.cSol.rgb*dd*s+am);}
`;
export const AREIA=/*wgsl*/`
struct V{@builtin(position) c:vec4f,@location(0) p:vec3f}
@vertex fn vs(@location(0) q:vec2f)->V{var o:V;o.p=vec3f(q.x,alt(q.x,q.y),q.y);o.c=g.vp*vec4f(o.p,1.);return o;}
@fragment fn fs(i:V)->@location(0) vec4f{let p=i.p;let e=.12;let dist=distance(p,g.cam.xyz);
 let hx=alt(p.x+e,p.z)-alt(p.x-e,p.z);let hz=alt(p.x,p.z+e)-alt(p.x,p.z-e);var n=normalize(vec3f(-hx,2.*e,-hz));
 let a=textureSample(ruido,amL,p.xz*.031);let b=textureSample(ruido,amL,p.xz*.17+.37);let c=textureSample(ruido,amL,p.xz*.9);
 let lv=nivel(p.x);let sec=p.y-.045;let mol=1.-smoothstep(.05,.19,sec+(a.r-.5)*.09);let per=exp(-dist*.05);
 let rip=(a.ba-.5)*.30*(1.-mol)+(b.ba-.5)*.62*(1.-mol)+(c.ba-.5)*.50*per*(1.-mol*.85);let sl=mix(.22,1.,smoothstep(.08,.62,g.sol.y));n=normalize(n+vec3f(rip.x,0.,rip.y)*sl);
 /* pegadas: relevo gravado na areia, apagado aos poucos pela língua de água */
 let uv=(p.xz+20.)/40.;var pg=0.;let h=textureSample(pegadas,amL,uv).r;let cau=textureSample(ruido,amL,p.xz*.22+g.cam.w*vec2f(.012,.009)).g*textureSample(ruido,amL,p.xz*.27-g.cam.w*vec2f(.011,-.013)).g;if(all(uv>vec2f(.001))&&all(uv<vec2f(.999))){let t=1./2048.;let gx=textureSampleLevel(pegadas,amL,uv+vec2f(t,0.),1.1).r-textureSampleLevel(pegadas,amL,uv-vec2f(t,0.),1.1).r;let gz=textureSampleLevel(pegadas,amL,uv+vec2f(0.,t),1.1).r-textureSampleLevel(pegadas,amL,uv-vec2f(0.,t),1.1).r;
  let ap=smoothstep(.06,.2,p.y+(a.r-.5)*.06-g.par.w);pg=h*ap;n=normalize(n+vec3f(gx,0.,gz)*2.4*sl*ap*exp(-dist*.035));}
 let lav=textureSample(ruido,amL,p.xz*.011+.2);var alb=mix(vec3f(.70,.655,.575),vec3f(.90,.87,.80),smoothstep(.22,.78,a.r*.45+b.r*.25+lav.r*.35));alb*=.90+.15*c.r;
 alb=mix(alb,vec3f(.40,.375,.33),mol*.62);alb*=1.-pg*.26;
 let trx=p.x+9.5-(p.z+30.)*.16-.35*sin(p.z*.42);let tri=exp(-qd(trx/(.72+.35*b.r)))*(1.-smoothstep(-9.,-1.,p.z));let li=smoothstep(.62,.70,b.g)*smoothstep(12.,34.,costa(p.x)-p.z)*.5*(1.-tri);alb=mix(alb,vec3f(.40,.32,.22),tri*.82);alb=mix(alb,vec3f(.52,.46,.36),li*c.g);
 /* linha da última maré: sargaço seco e cacos de concha, em pinceladas soltas */
 let sm=costa(p.x)-p.z-4.7+(a.r-.5)*2.6;let sar=exp(-sm*sm*7.)*smoothstep(.55,.68,b.g*.55+c.g*.5)+exp(-qd(sm+1.5)*3.)*smoothstep(.70,.78,b.r*.4+c.g*.62)*.6;alb=mix(alb,vec3f(.26,.19,.12),clamp(sar,0.,1.)*.72);
 let con=smoothstep(.86,.90,c.g)*smoothstep(.45,.75,b.r)*per;alb=mix(alb,vec3f(.95,.86,.80),con*.6);n=normalize(n+vec3f(con*.3,0.,con*.2));
 /* sombra de contato das figuras e dos cascos */
 var ao=1.;let N=u32(oc[0].x);for(var k=1u;k<=N;k++){let q=oc[k];let d=p.xz-q.xy;ao*=1.-q.w*exp(-dot(d,d)/(q.z*q.z));}
 let r=hash(i.c.xy+fract(g.jit.z)*61.);let s=sombra(p,n,r);var col=luz(alb,n,s,.10);col*=mix(1.,ao,.85);
 let v=normalize(g.cam.xyz-p);
 /* areia molhada espelha o céu */
 let f=.03+.97*pow(1.-max(dot(v,vec3f(0.,1.,0.)),0.),5.);let rf=ceu(normalize(reflect(-v,normalize(mix(vec3f(0.,1.,0.),n,.35)))));let esp=mol*smoothstep(-.02,.03,p.y);col=mix(col,rf*.92,clamp(f*1.5+.05,0.,.8)*esp*mix(.45,1.,s));
 /* sob a água: absorção e cáusticas */
 if(p.y<lv+.02){let w=max(lv-p.y,0.);let ca=cau;col*=exp(-w*vec3f(1.5,.33,.36))*(1.+smoothstep(.16,.5,ca)*1.1*smoothstep(0.,.3,w)*exp(-w*.6)*s);}
 let gl=pow(max(dot(n,normalize(v+g.sol.xyz)),0.),24.)*c.a*(1.-mol);col+=g.cSol.rgb*gl*.05*s;
 return vec4f(neblina(col,p),1.);}
`;
export const MAR=/*wgsl*/`
struct V{@builtin(position) c:vec4f,@location(0) p:vec3f}
@vertex fn vs(@location(0) q:vec2f)->V{var o:V;let z=q.y+costa(q.x)*exp(-max(q.y,0.)*.02);o.p=vec3f(q.x,onda(q.x,z).x,z);o.c=g.vp*vec4f(o.p,1.);return o;}
@fragment fn fs(i:V)->@location(0) vec4f{let p=i.p;let v0=g.cam.xyz-p;let dist=length(v0);let v=v0/dist;let t=g.cam.w;let e=.22+dist*.004;
 let w=onda(p.x,p.z);let hx=onda(p.x+e,p.z).x-onda(p.x-e,p.z).x;let hz=onda(p.x,p.z+e).x-onda(p.x,p.z-e).x;
 let a=textureSample(ruido,amL,p.xz*.045+t*vec2f(.004,-.012));let b=textureSample(ruido,amL,p.xz*.16+t*vec2f(-.014,-.020));let c=textureSample(ruido,amL,p.xz*.55+t*vec2f(.03,-.045));
 let fz=1./(1.+dist*.012);var n=normalize(vec3f(-hx/(2.*e)*fz,1.,-hz/(2.*e)*fz)+vec3f(a.b-.5,0.,a.a-.5)*.20+vec3f(b.b-.5,0.,b.a-.5)*.30*fz+vec3f(c.b-.5,0.,c.a-.5)*.34*fz*fz);
 if(dot(n,v)<.02){n=normalize(n+v*(.03-dot(n,v)));}
 let fun0=w.x-alt(p.x,p.z);let fun=fun0+(b.r-.5)*.045*exp(-abs(fun0)*26.)+(c.r-.5)*.016*exp(-abs(fun0)*30.);let lon=smoothstep(26.,170.,p.z-12.);let prof=max(fun,0.)+lon*7.;
 let T=exp(-prof*.95/max(v.y,.25)*.55);let F=.02+.98*pow(1.-max(dot(n,v),0.),5.);
 var r=reflect(-v,n);r.y=abs(r.y)+.02;let rf=ceu(normalize(r));
 let sr=sombra(p,vec3f(0.,1.,0.),hash(i.c.xy));
 var cor=mix(g.ag1.rgb,g.ag2.rgb,smoothstep(.15,4.5,prof+(a.r-.5)*1.6));cor*=mix(.72,1.,sr);cor+=g.ag1.rgb*smoothstep(.08,.26,w.x)*.35;
 var o=cor*(1.-T)*(1.-F)+rf*F;var al=1.-T*(1.-F);
 let hv=normalize(v+g.sol.xyz);let br=pow(max(dot(n,hv),0.),260.)*9.+pow(max(dot(n,hv),0.),40.)*.16;o+=g.cSol.rgb*br*sr*smoothstep(.02,.2,fun);
 /* espuma: renda atrás da crista e franja na beira */
 let rn=b.g*.55+c.g*.45;let bei=1.-smoothstep(.004,.020+.040*a.r*b.r,fun);let q=p.z-costa(p.x);let rst=(1.-smoothstep(1.5,9.,q))*smoothstep(.0,.05,fun)*smoothstep(.80,.93,1.-abs(b.r*2.-1.)*1.05+.10*c.r)*.7;
 var es=clamp(w.y*smoothstep(.46,.72,rn+w.y*.26)+bei*smoothstep(.28,.55,rn+.16)*.95+rst*.62,0.,1.);es*=smoothstep(-.012,.004,fun);es*=1.-smoothstep(20.,42.,q);
 let ce=luz(vec3f(.93,.95,.94),normalize(n+vec3f(0.,.8,0.)),sr,.3);o=mix(o,ce,es*.92);al=mix(al,1.,es*.92);
 let fio=smoothstep(-.016,.020,fun);al*=fio;o*=fio;
 let m=1.-exp(-max(dist-g.nev.z,0.)*g.nev.x*.62);let u=-v;let hz2=ceuBase(normalize(vec3f(u.x,.02,u.z)));o=mix(o,hz2*al,clamp(m,0.,1.));
 return vec4f(o,al);}
`;
export const OBJ=/*wgsl*/`
struct V{@builtin(position) c:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) k:vec3f,@location(3) m:vec3f}
@vertex fn vs(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) k:vec3f,@location(3) m:vec3f)->V{var o:V;var q=p;if(m.y<-.5){q.y+=.045*sin(g.cam.w*1.05+p.x*.3);}o.p=q;o.n=n;o.k=k;o.m=m;o.c=g.vp*vec4f(q,1.);return o;}
@vertex fn vsS(@location(0) p:vec3f)->@builtin(position) vec4f{return g.sh*vec4f(p,1.);}
@fragment fn fs(i:V,@builtin(front_facing) ff:bool)->@location(0) vec4f{let p=i.p;var n=normalize(i.n);let v=normalize(g.cam.xyz-p);if(dot(n,v)<-.15){n=-n;}
 let a=textureSample(ruido,amL,p.xy*.7+p.zz*.43);let b=textureSample(ruido,amL,vec2f(p.x*.35+p.z*.35,p.y*4.));
 n=normalize(n+vec3f(a.b-.5,(a.r-.5)*.6,a.a-.5)*.45*i.m.x);var alb=i.k*(1.+(a.r*.6+b.r*.4-.5)*.75*i.m.x);
 let s=sombra(p,n,hash(i.c.xy+fract(g.jit.z)*61.));var col=luz(alb,n,s,.15);
 let am=smoothstep(.02,.5,p.y-alt(p.x,p.z));if(i.m.y<=.0){col*=mix(.62,1.,am);}
 let mo=1.-smoothstep(.0,.35,p.y+.05);if(i.m.z>.5){col=mix(col,col*.55,mo);}
 col+=g.cSol.rgb*pow(1.-max(dot(n,v),0.),4.)*.05*s;
 if(i.m.y>0.){let u=-v;let h=ceuBase(normalize(vec3f(u.x,.03+u.y*.4,u.z)));let l=dot(normalize(i.n),g.sol.xyz)*.5+.5;let bx=select(i.m.y,mix(i.m.y,1.,.62*(1.-smoothstep(0.,330.,p.y))),i.m.y>.45);let q2=textureSampleLevel(ruido,amL,p.xy*vec2f(.10,.12)+p.zz*.31,0.);let q3=textureSampleLevel(ruido,amL,vec2f(p.x*.055,p.y*.004+p.z*.13),0.);let de=select(0.,1.,i.m.y<.30);let kk=i.k*mix(1.,.45+1.9*smoothstep(.40,.72,q2.g)+3.2*smoothstep(.66,.74,q3.g)*smoothstep(7.5,2.,p.y-3.),de);let fun=mix(kk*mix(g.cSom.rgb*1.1,g.cSol.rgb*.55,l),h,bx);return vec4f(select(fun,neblina(fun,p),i.m.y<.30),1.);}
 return vec4f(neblina(col,p),1.);}
`;
export const FOLHA=/*wgsl*/`
const D:u32=40u;
struct V{@builtin(position) c:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) k:vec4f,@location(4) @interpolate(flat) e:f32}
fn pinc(vi:u32,ii:u32,a:vec4f,b:vec4f,olho:vec3f,sm:bool)->V{var o:V;let k=vi/6u;let c=vi%6u;let esp=floor(abs(b.w)*.1);let s=f32(ii)*1.618+b.w*7.;let fk=f32(k);o.e=esp;
 let q=vec2f(f32((0x1Au>>c)&1u),f32((0x34u>>c)&1u))*2.-1.;let ve=g.cam.w*1.1+a.x*.21+a.z*.13;
 if(esp>1.5&&esp<3.5){/* palma de juçara ou folha de bromélia: raque em arco, meia lâmina de cada lado */
  let br=esp>2.5;let fr=floor(fk/6.);let sg=floor(fk/2.)-fr*3.;let la=select(1.,-1.,k%2u==0u);let hh=fract(sin(fr*12.9898+s*4.1414)*43758.5453);let az=fr*.8976+s+(hh-.5)*.6;let di=vec3f(cos(az),0.,sin(az));
  let t=(sg+q.y*.5+.5)/3.;let el=select(select(.95,.25,hh<.5),1.1,br)*(.8+.4*hh);let ca=select(1.15+.35*hh,.95,br);let bl=sin(ve+hh*4.)*.05+.5*sin(ve*2.3+fr)*.04;
  let P=a.xyz+a.w*(di*(t*(1.-.16*t))+vec3f(bl*t,el*t-ca*t*t,bl*.6*t));let u=q.x*.5+.5;let T=normalize(di+vec3f(0.,el-2.*ca*t,0.));let pe=vec3f(-di.z,0.,di.x)*la;
  let w=a.w*select(.27*sin(min(1.,t*.80+.17)*3.1),.10*(1.05-t),br);o.p=P+(pe*.72+vec3f(0.,select(-.62,.35,br),0.)+T*.28)*w*u;o.uv=vec2f(u,sg+q.y*.5+.5);o.n=normalize(vec3f(0.,.8,0.)+pe*.35+di*.4);o.k=vec4f(hh,abs(b.w),t*1.4-.3,hh);return o;}
 let em=esp>.5&&esp<1.5;let y=1.-(fk+.5)/select(f32(D),18.,em)*1.45;let r=sqrt(max(1.-y*y,0.));let f=fk*2.39996+s;let d=vec3f(cos(f)*r,y,sin(f)*r);
 let h=fract(sin(fk*12.9898+s*4.1414)*43758.5453);let h2=fract(h*57.31+s);
 let tr=select(.80,.34,b.w<0.);var ce=a.xyz+d*vec3f(1.,.82*tr,1.)*a.w*(.72+.34*h);
 let bal=(sin(ve)+.5*sin(ve*2.3+h*6.))*.035*a.w*(1.2+y);ce.x+=bal;ce.z+=bal*.6;
 let cv=normalize(olho-ce);let nn=normalize(mix(d,cv,select(.55,.30,em)));let up=normalize(d*.9+vec3f(h-.5,h2*.8-.55,h2-.5));var x=cross(up,nn);x/=max(length(x),.01);let w=cross(nn,x);
 var t=a.w*(.25+.22*h2);if(em){t=select(0.,a.w*(.42+.16*h2),k<18u);}
 o.p=ce+(x*q.x*select(.62,1.,em)+w*q.y)*t;o.uv=q;let ar=normalize(a.xyz-b.xyz+vec3f(0.,.01,0.));o.n=normalize(d*.75+ar*.9+vec3f(0.,.25,0.));o.k=vec4f(h,abs(b.w),y,h2);return o;}
@vertex fn vs(@builtin(vertex_index) vi:u32,@builtin(instance_index) ii:u32,@location(0) a:vec4f,@location(1) b:vec4f)->V{var o=pinc(vi,ii,a,b,g.cam.xyz,false);o.c=g.vp*vec4f(o.p,1.);return o;}
@vertex fn vsS(@builtin(vertex_index) vi:u32,@builtin(instance_index) ii:u32,@location(0) a:vec4f,@location(1) b:vec4f)->V{var o=pinc(vi,ii,a,b,a.xyz+g.sol.xyz*50.,true);o.c=g.sh*vec4f(o.p,1.);return o;}
fn fora(uv:vec2f,h:f32,e:f32)->bool{
 if(e>2.5&&e<3.5){return false;}
 if(e>1.5&&e<2.5){return uv.x>.07&&abs(fract(uv.y*3.3-uv.x*.35)-.5)*2.>.98-.62*uv.x;}
 if(e>.5&&e<1.5){let r=length(uv);return r>.36+.62*sqrt(abs(cos(atan2(uv.x,uv.y)*4.5+h)));}
 let r=length(uv*vec2f(1.+.35*uv.y,1.));let z=textureSampleLevel(ruido,amL,uv*vec2f(.13,.085)+h*vec2f(3.1,7.7),0.).g;return r+z*.72>1.12;}
@fragment fn fsS(i:V){if(fora(i.uv,i.k.x,i.e)){discard;}}
@fragment fn fs(i:V)->@location(0) vec4f{if(fora(i.uv,i.k.x,i.e)){discard;}let p=i.p;let v=normalize(g.cam.xyz-p);let n=normalize(i.n);
 let tom=i.k.y-floor(i.k.y);let gr=fract(tom*7.3);var bas=mix(vec3f(.034,.088,.046),vec3f(.150,.200,.052),clamp(tom*.85+i.k.w*.25,0.,1.));bas=mix(bas,vec3f(.055,.125,.095),step(.72,gr)*.75);
 var bri=mix(.34,1.18,smoothstep(-.45,.85,i.k.z));
 if(i.e>3.5){bas=mix(bas,vec3f(.27,.085,.30),step(.42,i.k.w)*step(-.1,i.k.z));}
 else if(i.e>2.5){bas=mix(vec3f(.42,.050,.045),vec3f(.12,.19,.075),smoothstep(-.05,.45,i.k.z+i.k.x*.2));bri=1.;}
 else if(i.e>1.5){bas=mix(vec3f(.085,.170,.045),vec3f(.165,.235,.065),i.k.x);bri=mix(1.25,.75,i.uv.x);}
 else if(i.e>.5){bas=mix(vec3f(.155,.205,.150),vec3f(.070,.150,.060),step(.45,i.k.w)*step(.0,i.k.z));bri=.75+.45*i.k.x;}
 var alb=bas*(.62+.75*i.k.x)*(.78+.30*i.k.z);let s=sombra(p,n,hash(i.c.xy+fract(g.jit.z)*61.));
 var col=luz(alb,n,s,.30)*bri;
 let tr=pow(max(dot(-v,g.sol.xyz),0.),3.);col+=g.cSol.rgb*mix(vec3f(.30,.10,.035),vec3f(.30,.36,.10),smoothstep(.12,.45,g.sol.y))*alb*5.*tr*s*(.4+.6*i.k.x);
 return vec4f(neblina(col,p),1.);}
`;
export const FIG=/*wgsl*/`
struct V{@builtin(position) c:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) r:vec3f,@location(3) @interpolate(flat) f:u32,@location(4) @interpolate(flat) m:f32,@location(5) @interpolate(flat) k:u32}
const L:u32=56u;
const PENAS=array<vec3f,6>(vec3f(.40,.030,.018),vec3f(.026,.042,.078),vec3f(.68,.40,.050),vec3f(.70,.65,.55),vec3f(.060,.150,.060),vec3f(.58,.17,.030));
const JU=array<vec3f,17>(${J.map(j=>`vec3f(${j.map(c=>c.toFixed(4))})`)});
const PAI=array<u32,17>(0u,0u,1u,2u,3u,2u,5u,6u,2u,8u,9u,0u,11u,12u,0u,14u,15u);
/* mistura as rotações em torno da junta, e não as posições: o cotovelo dobra sem afinar */
fn pele(p:vec3f,n:vec3f,w:f32,b:vec4u,f:u32)->array<vec3f,2>{let i=f*L+b.x*3u;let j=f*L+b.y*3u;
 let a0=ossos[i]*w+ossos[j]*(1.-w);let a1=ossos[i+1u]*w+ossos[j+1u]*(1.-w);let a2=ossos[i+2u]*w+ossos[j+2u]*(1.-w);let c=max(b.x,b.y);
 if(b.x==b.y||w>.998||PAI[c]!=min(b.x,b.y)){let q=vec4f(p,1.);return array<vec3f,2>(vec3f(dot(a0,q),dot(a1,q),dot(a2,q)),vec3f(dot(a0.xyz,n),dot(a1.xyz,n),dot(a2.xyz,n)));}
 let k=length(ossos[i].xyz);let o=vec4f(JU[c],1.);let d=p-o.xyz;var r0=a0.xyz/k;var r1=a1.xyz/k;var r2=a2.xyz/k;
 for(var t=0;t<4;t++){let c0=cross(r1,r2);let c1=cross(r2,r0);let c2=cross(r0,r1);let e=1./max(dot(r0,c0),1e-3);r0=.5*(r0+c0*e);r1=.5*(r1+c1*e);r2=.5*(r2+c2*e);}
 return array<vec3f,2>(vec3f(dot(a0,o),dot(a1,o),dot(a2,o))+k*vec3f(dot(r0,d),dot(r1,d),dot(r2,d)),vec3f(dot(r0,n),dot(r1,n),dot(r2,n)));}
/* a manga do jogador faz bico onde os dedos a tomam */
const PIN=vec3f(-.446,1.036,-.011);
fn tenda(p:vec3f,f:u32)->vec3f{let u=ossos[f*L+52u].w-8.;if(u<=.02){return p;}let d=p-PIN;return p+vec3f(-.985,.0,.12)*(u*.040*exp(-dot(d,d)/.0011));}
fn bo(d:f32)->f32{return smoothstep(-.007,.007,d);}
@vertex fn vs(@location(0) p:vec3f,@location(1) n:vec4f,@location(2) b:vec4u,@builtin(instance_index) f:u32)->V{var o:V;let r=pele(tenda(p,f),n.xyz,n.w,b,f);o.p=r[0];o.n=r[1];o.r=p;if(b.x==7u||b.x==10u){o.r+=vec3f(select(-.476,.476,b.x==7u),.948,-.008);}o.f=f;o.k=b.w;o.m=f32(b.z);o.c=g.vp*vec4f(o.p,1.);return o;}
@vertex fn vsS(@location(0) p:vec3f,@location(1) n:vec4f,@location(2) b:vec4u,@builtin(instance_index) f:u32)->@builtin(position) vec4f{return g.sh*vec4f(pele(tenda(p,f),n.xyz,n.w,b,f)[0],1.);}
@fragment fn fs(i:V)->@location(0) vec4f{let k=i.f*L+51u;let c0=ossos[k];let c1=ossos[k+1u];let c2=ossos[k+2u];let c3=ossos[k+3u];
 let p=i.p;var n=normalize(i.n);let v=normalize(g.cam.xyz-p);let r=i.r;let z=textureSample(ruido,amL,r.xy*1.1+vec2f(r.z*.9,c0.w*3.7));let y=textureSample(ruido,amL,r.xy*vec2f(5.,1.4)+r.z*3.);
 var alb=c0.rgb;var env=.30;var br=.10;var face=0.;var fos=1.;var met=vec3f(0.);let f=i.f;var m=i.m;if(c2.w>.5&&r.y>1.2&&r.y<1.56&&abs(r.x)<.3&&(m<.5||(m>1.5&&m<2.5))){let gola=1.444+.018*sin(atan2(r.z+.02,r.x)*2.+1.6);m=select(2.,0.,r.y>gola);}
 /* ofiício: 5 mestre, 6 homem de armas, 7 remador, 8 jogador */
 let ofi=c1.w;let la0=abs(r.x);let bs=select(0.,dot(vec2f(la0-.172,r.y-1.385),vec2f(.571,-.820)),la0>.17&&r.y<1.42);
 if(ofi>6.5&&ofi<7.5){if((m>1.5&&m<2.5&&(bs>.285||(r.z>.0&&r.y>1.315+la0*1.7&&r.y<1.5&&la0<.09)))||(m>2.5&&m<3.5&&r.y<.455)||(m>3.5&&m<4.5)){m=0.;}}
 /* o aço é recortado pela forma, não pela malha */
 var bor=0.;if(ofi>5.5&&ofi<6.5&&((m>1.5&&m<2.5)||(m>8.5&&m<9.5))&&r.y>.5&&r.y<1.50){let q6=pow(la0/.150,2.6)+pow(abs(r.y-1.240)/.176,2.6);m=select(2.,9.,(q6<1.&&r.y>1.075)||(r.y<1.082&&r.y>.915&&la0<.235));bor=smoothstep(.86,.90,q6)*step(1.082,r.y);}
 /* linha do cabelo traçada na superfície, não na malha */
 if(m<1.5&&r.y>1.536&&c3.w>.5){let fio2=textureSampleLevel(ruido,amL,vec2f(atan2(r.z,r.x)*2.6,.3),0.).g;let li=select(1.537+max(0.,r.z+.012)*1.1,1.594+max(0.,r.z-.02)*.42,c3.w<1.5)+(fio2-.5)*.003;m=select(0.,1.,r.y>li);}
 if(m<.5){alb*=.90+.20*z.r;/* pintura do corpo: só massas de vermelho e preto, de borda firme e desigual, com pele à mostra entre elas */
  let g1=textureSampleLevel(ruido,amL,vec2f(r.x*.8+r.z*.5,r.y*.6)+c0.w*2.3,0.);let g2=textureSampleLevel(ruido,amL,vec2f(r.x*4.+r.z*3.,r.y*.8)+c0.w*5.1,0.);
  /* a borda é de dedo arrastado: riscos compridos no sentido do corpo */
  let ris=textureSampleLevel(ruido,amL,vec2f(r.x*7.+r.z*5.,r.y*.35)+c0.w*3.7,0.).g-.5;let e=(g1.r-.5)*.34+(z.r-.5)*.06+ris*.13;let el=(g1.g-.5)*.10+(z.r-.5)*.04;
  let braco=smoothstep(.160,.195,abs(r.x))*step(r.y,1.33);let tr=1.-braco;let t=c1.w;var cv=0.;var cp=0.;let q3=fract(c0.w*7.3);let la=select(-1.,1.,fract(c0.w*3.1)>.5);let X=r.x*la;
  if(t>.5){
   /* ancas: massa preta contínua, que sobe para um lado e desce para o outro */
   cp=bo(1.005+X*(.75+.6*q3)-r.y+e*.55)*bo(r.y-(.665-.12*q3)-X*1.15+e*.75)*tr;cp=max(cp,bo(.985-r.y+e*.12)*bo(r.y-.775+e*.12)*tr);
   if(t<1.5){/* metade do tronco em vermelho, a outra em pele */cv=bo(X-.004+el)*bo(1.455-r.y+e*.08)*bo(r.y-.93+e*.3)*(1.-braco*bo(1.02-r.y+e*.6));cv=max(cv,bo(-X+.02+el)*bo(.36-r.y+e*.5)*bo(r.y-.13+e*.2));}
   else if(t<2.5){/* quartejado: preto de um lado, vermelho na perna do outro */cp=max(cp,bo(X-.006+el)*bo(1.448-r.y+e*.08)*bo(r.y-.9));cv=bo(-X+.01+el)*bo(.70-r.y+e*.6)*bo(r.y-.24+e*.5);}
   else if(t<3.5){/* braços pretos, vermelho atravessado no peito */cp=max(cp,braco*bo(1.17+X*.12-r.y+e*.6));cv=tr*bo(r.y-1.215-X*.95+e*.7)*bo(1.375+X*.75-r.y+e*.5)*bo(1.455-r.y);}
   else{/* vermelho antigo, gasto, só nos ombros */cv=bo(r.y-1.335+abs(r.x)*.42+e*.7)*bo(1.455-r.y+e*.1)*.80;}
   cv*=1.-cp;}
  let mao2=.80+.20*smoothstep(.25,.60,g2.r);alb=mix(alb,vec3f(.40,.082,.042)*(.86+.28*z.g),cv*mao2*.92);
  let bac=smoothstep(.74,.80,r.y)*(1.-smoothstep(.955,.99,r.y))*tr;alb=mix(alb,vec3f(.026,.022,.024)*mix(.8+.4*z.g,1.,bac),cp*mix(mao2,1.,bac)*.95);
  n=normalize(mix(n,normalize(vec3f(dot(ossos[f*L].xyz,vec3f(r.x*1.3,0.,r.z)),dot(ossos[f*L+1u].xyz,vec3f(r.x*1.3,0.,r.z)),dot(ossos[f*L+2u].xyz,vec3f(r.x*1.3,0.,r.z)))+vec3f(0.,.0001,0.)),bac*.92));
  if(t<4.5&&t>.5){let ba=step(.17,la0)*(1.-smoothstep(.010,.012,abs(bs-.128)));let jo=step(r.y,.6)*step(.4,q3)*(1.-smoothstep(.009,.011,abs(r.y-.428)));let fa=max(ba,jo);alb=mix(alb,mix(vec3f(.60,.53,.40),vec3f(.42,.075,.04),step(.5,fract(r.z*38.))),fa);}
  /* rosto: órbita, base do nariz e boca em sombra curta; o resto é a luz nos planos */
  face=smoothstep(.0,.040,r.z)*smoothstep(1.475,1.505,r.y)*(1.-smoothstep(1.625,1.65,r.y))*(1.-smoothstep(.06,.085,abs(r.x)));let ax=abs(r.x);
  /* olho de pálpebra baixa: um traço em arco e o vinco acima dele; sobrancelha, sopro do nariz e boca serena */
  let xo=(ax-.0292)/.0135;let yo=1.5792+.0030*(1.-xo*xo);let den=1.-smoothstep(.85,1.15,abs(xo));let orb=exp(-qd((ax-.0285)/.0185)-qd((r.y-1.5865)/.0085));let fen=den*exp(-qd((r.y-yo)/.0017));let vin=den*exp(-qd((r.y-yo-.0068)/.0013));
  let xs=(ax-.0300)/.0190;let sob=(1.-smoothstep(.75,1.1,abs(xs)))*exp(-qd((r.y-1.5985-.0035*(1.-xs*xs))/.0026));let xb=r.x/.0195;let ris0=select(.0006,.0058,fract(c3.w)>.2);let boc=(1.-smoothstep(.75,1.05,abs(xb)))*exp(-qd((r.y-1.5262-ris0*xb*xb)/.0015));let nar=exp(-qd(r.x/.0115)-qd((r.y-1.5450)/.0036));let lab=(1.-smoothstep(.5,1.05,abs(xb)))*exp(-qd((r.y-1.5262)/.0068));
  var vel=0.;if(c1.r>.2){let nl0=ax-.017-(1.5520-r.y)*.62;vel=(1.-smoothstep(.0,.0030,abs(nl0)))*smoothstep(1.518,1.526,r.y)*(1.-smoothstep(1.546,1.553,r.y))*.55+(1.-smoothstep(.035,.05,ax))*(exp(-qd((r.y-1.6130-.002*cos(ax*70.))/.0012))+exp(-qd((r.y-1.6225-.002*cos(ax*70.))/.0012)))*.45+exp(-qd((ax-.030)/.013)-qd((r.y-1.5690)/.0022))*.35;}
  alb=mix(alb,alb*vec3f(1.06,.80,.76),lab*face*.8);alb=mix(alb,c1.rgb*.8+alb*.12,sob*face*.62);alb*=1.-face*clamp(.17*orb+.74*fen+.24*vin+.50*boc+.30*nar+.55*vel,0.,.82);br=.05*(1.-bac)*(1.-cp*.8);env=.24;fos=1.-.85*cp;alb*=1.-.35*bac*cp;
  let k3=f*L+12u;let nl=normalize(vec3f(r.x*1.1,(r.y-1.55)*.75,r.z+.05));n=normalize(mix(n,normalize(vec3f(dot(ossos[k3].xyz,nl),dot(ossos[k3+1u].xyz,nl),dot(ossos[k3+2u].xyz,nl))),face*.42));}
 else if(m<1.5){let fi=textureSampleLevel(ruido,amL,vec2f(atan2(r.z,r.x)*2.2,r.y*.9),0.);let gris=step(.08,c1.r);alb=mix(c1.rgb*(.86+.28*fi.g),c1.rgb*mix(.42,1.,smoothstep(.18,.62,fi.g+(z.g-.5)*.4)),gris);if(r.y<1.60&&r.z>.0){let bb=smoothstep(1.538,1.556,r.y+(fi.g-.5)*.026-abs(r.x)*.26);let bo2=exp(-qd(r.x/.020)-qd((r.y-1.5255-select(0.,.0060,fract(c3.w)>.2)*qd(r.x/.0195))/.0045));alb=mix(alb,c0.rgb*.82,max(bb*.9,bo2*.55));}n=normalize(n+vec3f(fi.b-.5,0.,fi.a-.5)*.5);br=.0;env=.25;}
 else if(m<2.5){alb=c2.rgb*(.80+.40*z.r);n=normalize(n+vec3f(y.b-.5,(z.r-.5)*.3,y.a-.5)*.55);env=.22;br=.03;let linho=vec3f(.70,.66,.58)*(.86+.28*z.r);
  if(ofi>4.5&&ofi<5.5){/* gibão acolchoado, mangas golpeadas que deixam sair a camisa */
   let cos0=(1.-smoothstep(.0015,.0035,abs(fract(la0*17.+.5)-.5)/17.))*step(1.0,r.y)*step(bs,.001);alb*=1.-.45*cos0;let ab=step(.0,r.z)*step(1.02,r.y)*step(r.y,1.43);alb=mix(alb,alb*.25,ab*(1.-smoothstep(.003,.006,la0)));alb=mix(alb,vec3f(.62,.47,.20),ab*(1.-smoothstep(.0045,.0065,length(vec2f(la0,(fract(r.y*24.)-.5)/24.)))));
   let an=atan2(r.z+.022,(la0-.172-bs*.571)*.82+(r.y-1.385+bs*.82)*.571);let go=step(.055,bs)*step(bs,.185)*smoothstep(.30,.42,abs(fract(an*1.11)-.5))*step(.12,abs(fract(bs*7.7)-.5)+.12);alb=mix(alb,linho,go);if(bs>.462||r.y>1.432){alb=linho;}}
  else if(ofi<6.5&&ofi>5.5){/* saio de lã sob o aço, saia de couro em tiras */if(r.y<.94&&la0<.24){alb=vec3f(.150,.085,.048)*(.8+.4*z.r)*(1.-.55*(1.-smoothstep(.02,.07,abs(fract(atan2(r.z,r.x)*3.6)-.5))));}}
  else if(ofi<7.5&&ofi>6.5){/* camisa gasta, faixa na cintura */alb*=.82+.30*smoothstep(.35,.65,z.g);let fx=abs(r.y-1.005+.010*sin(r.x*14.))-.027;if(fx<0.&&la0<.21){alb=mix(vec3f(.36,.055,.035),vec3f(.10,.13,.20),step(.5,fract(c0.w*5.7)))*(.72+.5*y.r);}if(bs>.262){alb*=.70;}}
  else if(ofi>7.5){/* camisa de linho: punho franzido, costura do ombro e o vinco do puxão */
   let an=atan2(r.z+.022,(la0-.172-bs*.571)*.82+(r.y-1.385+bs*.82)*.571);let e0=vec3f(-sin(an)*.82*sign(r.x),-sin(an)*.571,cos(an));let fr=smoothstep(.36,.455,bs)*(1.-step(.462,bs));let on=sin(an*15.+sin(bs*31.)*.8);
   n=normalize(n+e0*cos(an*15.+sin(bs*31.)*.8)*fr*.42);alb*=1.-.30*fr*smoothstep(.1,.95,-on);alb*=1.-.42*(1.-smoothstep(.0012,.0030,abs(bs-.463)))-.28*(1.-smoothstep(.0008,.0022,abs(bs-.492)));if(bs>.463){alb*=1.05;}
   let u=ofi-8.;if(u>.02&&r.x<0.){let d=r-PIN;let q=vec2f(dot(d,vec3f(.571,.820,0.)),d.z);let ra=length(q);let vi=sin(atan2(q.y,q.x)*7.+1.)*exp(-ra*ra/.0042)*smoothstep(.004,.02,ra)*u;n=normalize(n+vec3f(vi*.3,vi*.25,vi*.5));alb*=1.-.26*max(0.,-vi);}}
  if(c2.w>.5&&ofi!=7.&&abs(r.y-1.0+.012*sin(r.x*20.))<.014&&la0<.21){alb=vec3f(.06,.04,.03);if(la0<.018&&r.z>0.){alb=vec3f(.52,.40,.18);}}}
 else if(m<3.5){alb=c3.rgb*(.8+.4*z.r);br=.03;}
 else if(m<4.5){alb=vec3f(.075,.050,.036)*(.8+.4*z.r);br=.14;}
 else if(m<5.5){alb=vec3f(.58,.53,.43);br=.08;}
 else if(m<6.5){let h=fract(c0.w*9.1);alb=select(select(mix(vec3f(.075,.095,.12),vec3f(.24,.055,.035),step(.55,h)),vec3f(.21,.022,.020),ofi<5.5),vec3f(.052,.060,.085),i.k==1u)*(.82+.36*z.r);n=normalize(n+vec3f(y.b-.5,0.,y.a-.5)*.4);br=.03;}
 else if(m<7.5){/* algodão cru, fiado à mão; barra tingida de urucum */alb=vec3f(.66,.585,.445)*(.80+.40*y.r)*(.92+.16*z.r);if(i.k==1u&&abs(r.y-.715)<.017){alb=vec3f(.44,.085,.045);}if(i.k==0u){alb=mix(vec3f(.58,.50,.37),vec3f(.42,.075,.040),step(.5,fract(atan2(r.x,r.z)*3.5)));}env=.26;br=.02;}
 else if(m<8.5){let pl=u32(fract(c0.w*7.31)*4.);let id=array<u32,24>(0u,3u,0u,1u,0u,3u, 2u,1u,3u,1u,4u,2u, 0u,1u,5u,3u,1u,0u, 3u,1u,0u,3u,1u,1u)[pl*6u+min(i.k,5u)];let fio=textureSampleLevel(ruido,amL,vec2f(atan2(r.x,r.z)*9.,r.y*3.),0.).g;alb=PENAS[id]*(.60+.50*fio)*(.80+.20*f32(i.k!=1u));env=.24;br=.05;}
 else if(m<9.5){/* aço polido à mão: o céu e a areia fazem a cor */let e0=normalize(reflect(-v,normalize(n+vec3f(z.b-.5,0.,z.a-.5)*.25)));alb=vec3f(.105,.110,.115);br=.9;env=.12;fos=0.;alb*=1.-.6*bor;met=(1.-.55*bor)*mix(g.cReb.rgb*.20,ceuBase(e0)*.30,smoothstep(-.25,.45,e0.y))*(.50+.45*z.r);}
 else{alb=PENAS[(array<u32,3>(3u,1u,0u))[min(i.k,2u)]]*vec3f(1.05);br=.35;}
 let s=sombra(p,n,hash(i.c.xy+fract(g.jit.z)*61.))*(1.-face*.18);var col=luz(alb,n,s*g.ag2.w,env)+met;
 /* terminador quente na pele e contorno de céu */
 let l=dot(n,g.sol.xyz);if(m<.5){col+=alb*vec3f(1.,.32,.14)*g.cSol.rgb*exp(-qd((l-.02)*5.))*.10*s;}
 let hv=normalize(v+g.sol.xyz);let nh=max(dot(n,hv),0.);col+=g.cSol.rgb*pow(nh,26.)*br*.55*s;
 let fr=pow(1.-max(dot(n,v),0.),3.);col+=ceuBase(normalize(reflect(-v,n)+vec3f(0.,.2,0.)))*fr*.085*fos*(.35+.65*smoothstep(-.4,.5,n.y+.3));
 let h=p.y-alt(p.x,p.z);col*=mix(.55,1.,smoothstep(-.02,.42,h));if(p.y<.05){col*=mix(.6,1.,smoothstep(-.3,.05,p.y));}
 return vec4f(neblina(col,p),1.);}
`;
export const CEU=/*wgsl*/`
struct V{@builtin(position) c:vec4f,@location(0) uv:vec2f}
@vertex fn vs(@builtin(vertex_index) i:u32)->V{var o:V;let p=vec2f(f32((i<<1u)&2u),f32(i&2u))*2.-1.;o.c=vec4f(p,0.,1.);o.uv=p;return o;}
@fragment fn fs(i:V)->@location(0) vec4f{let a=g.inv*vec4f(i.uv,.5,1.);let d=normalize(a.xyz/a.w-g.cam.xyz);var c=ceu(d);if(d.y<.0){c=ceuBase(normalize(vec3f(d.x,.01,d.z)));}
 let s=dot(d,g.sol.xyz);c+=g.cSol.rgb*smoothstep(.99965,.9998,s)*8.;return vec4f(c,1.);}
`;
const TELA=/*wgsl*/`
struct V{@builtin(position) c:vec4f,@location(0) uv:vec2f}
@vertex fn vs(@builtin(vertex_index) i:u32)->V{var o:V;let p=vec2f(f32((i<<1u)&2u),f32(i&2u));o.c=vec4f(p*2.-1.,0.,1.);o.uv=vec2f(p.x,1.-p.y);return o;}
`;
/* reconstrução temporal: a imagem interna menor vira imagem cheia ao longo dos quadros */
export const TEMPO=COMUM.split('@group(0) @binding(1)')[0]+TELA+/*wgsl*/`
@group(1) @binding(0) var cor:texture_2d<f32>;@group(1) @binding(1) var prf:texture_depth_2d;@group(1) @binding(2) var his:texture_2d<f32>;@group(1) @binding(3) var am:sampler;
fn cp(c:vec3f)->vec3f{return c/(1.+max(c.r,max(c.g,c.b)));}
fn dc(c:vec3f)->vec3f{return c/max(1.-max(c.r,max(c.g,c.b)),.002);}
@fragment fn fs(i:V)->@location(0) vec4f{let R=g.par.xy;let q=i.uv*R+g.jit.xy;let b=vec2i(floor(q));let lim=vec2i(R)-1;
 var s=vec3f(0.);var w=0.;var m1=vec3f(0.);var m2=vec3f(0.);var pd=0.;var mx=0.;
 for(var y=-1;y<=1;y++){for(var x=-1;x<=1;x++){let t=clamp(b+vec2i(x,y),vec2i(0),lim);let c=cp(textureLoad(cor,t,0).rgb);let d=vec2f(t)+.5-q;let k=exp(-dot(d,d)*2.2);s+=c*k;w+=k;m1+=c;m2+=c*c;mx=max(mx,k);let z=textureLoad(prf,t,0);if(z>pd){pd=z;}}}
 s/=w;m1/=9.;let sd=sqrt(max(m2/9.-m1*m1,vec3f(0.)));
 let ndc=vec4f(i.uv.x*2.-1.,1.-i.uv.y*2.,max(pd,1e-6),1.);let P=g.inv*ndc;let a=g.vpP*vec4f(P.xyz/P.w,1.);let u=vec2f(a.x/a.w*.5+.5,.5-a.y/a.w*.5);
 if(g.jit.w<.5||any(u<vec2f(0.))||any(u>vec2f(1.))){return vec4f(s,1.);}
 let S=vec2f(textureDimensions(his));let pp=u*S;let c0=floor(pp-.5)+.5;let f=pp-c0;let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let wm=w1+w2;let t0=(c0-1.)/S;let t3=(c0+2.)/S;let tm=(c0+w2/wm)/S;
 var h=textureSampleLevel(his,am,vec2f(tm.x,t0.y),0.).rgb*wm.x*w0.y+textureSampleLevel(his,am,vec2f(t0.x,tm.y),0.).rgb*w0.x*wm.y+textureSampleLevel(his,am,tm,0.).rgb*wm.x*wm.y+textureSampleLevel(his,am,vec2f(t3.x,tm.y),0.).rgb*w3.x*wm.y+textureSampleLevel(his,am,vec2f(tm.x,t3.y),0.).rgb*wm.x*w3.y;
 h/=wm.x*w0.y+w0.x*wm.y+wm.x*wm.y+w3.x*wm.y+wm.x*w3.y;h=clamp(h,m1-sd*1.35,m1+sd*1.35);let mv=length((u-i.uv)*S);
 return vec4f(mix(max(h,vec3f(0.)),s,clamp(mix(.05,.13,mx)+mv*.012,.04,.35)),1.);}
`;
export const BRILHO=TELA+/*wgsl*/`
@group(0) @binding(0) var a:texture_2d<f32>;@group(0) @binding(1) var am:sampler;
@fragment fn desce(i:V)->@location(0) vec4f{let t=1./vec2f(textureDimensions(a));var c=textureSampleLevel(a,am,i.uv,0.).rgb*.25;for(var k=0;k<4;k++){let o=vec2f(f32(k&1)*2.-1.,f32(k>>1)*2.-1.);c+=textureSampleLevel(a,am,i.uv+o*t,0.).rgb*.125;c+=textureSampleLevel(a,am,i.uv+o.yx*vec2f(1.,0.)*t*2.*f32(1-(k&1))+o*vec2f(0.,1.)*t*2.*f32(k&1),0.).rgb*.0625;}return vec4f(c,1.);}
@fragment fn sobe(i:V)->@location(0) vec4f{let t=1.2/vec2f(textureDimensions(a));var c=textureSampleLevel(a,am,i.uv,0.).rgb*.25;c+=(textureSampleLevel(a,am,i.uv+vec2f(t.x,0.),0.).rgb+textureSampleLevel(a,am,i.uv-vec2f(t.x,0.),0.).rgb+textureSampleLevel(a,am,i.uv+vec2f(0.,t.y),0.).rgb+textureSampleLevel(a,am,i.uv-vec2f(0.,t.y),0.).rgb)*.125;c+=(textureSampleLevel(a,am,i.uv+t,0.).rgb+textureSampleLevel(a,am,i.uv-t,0.).rgb+textureSampleLevel(a,am,i.uv+vec2f(t.x,-t.y),0.).rgb+textureSampleLevel(a,am,i.uv+vec2f(-t.x,t.y),0.).rgb)*.0625;return vec4f(c,.62);}
`;
export const TOM=COMUM.split('@group(0) @binding(1)')[0]+TELA+/*wgsl*/`
@group(1) @binding(0) var a:texture_2d<f32>;@group(1) @binding(1) var b:texture_2d<f32>;@group(1) @binding(2) var am:sampler;
fn dc(c:vec3f)->vec3f{return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
@fragment fn fs(i:V)->@location(0) vec4f{var c=dc(textureSampleLevel(a,am,i.uv,0.).rgb);let h=dc(min(textureSampleLevel(b,am,i.uv,0.).rgb,vec3f(.97)));c=mix(c,h,g.pos.z)*g.pos.x;
 let q=i.uv-.5;c*=1.-dot(q,q)*.42;
 let l=dot(c,vec3f(.2126,.7152,.0722));c=mix(vec3f(l),c,g.pos.y);
 /* curva suave: preto levantado, branco que chega ao limite sem estourar de repente */
 c=max(c,vec3f(0.));c=(c*(1.64*c+.07))/(c*(1.55*c+.60)+.165);c=pow(clamp(c,vec3f(0.),vec3f(1.)),vec3f(1./2.2));return vec4f(c,dot(c,vec3f(.299,.587,.114)));}
`;
/* pintura: filtro de quatro quadrantes que junta tons vizinhos em pinceladas e preserva bordas; mais forte ao longe */
export const PINTURA=COMUM.split('@group(0) @binding(1)')[0]+TELA+/*wgsl*/`
@group(1) @binding(0) var a:texture_2d<f32>;@group(1) @binding(1) var prf:texture_depth_2d;
@fragment fn fs(i:V)->@location(0) vec4f{let S=vec2i(textureDimensions(a));let p=vec2i(i.c.xy);var c=textureLoad(a,clamp(p,vec2i(0),S-1),0).rgb;
 let z=textureLoad(prf,clamp(vec2i(i.uv*g.par.xy),vec2i(0),vec2i(g.par.xy)-1),0);let d=.06/max(z,1e-5);let R=i32(g.pos.w);
 if(R>0){var ms=array<vec3f,4>();var vs=array<f32,4>();let n=f32((R+1)*(R+1));
  for(var k=0;k<4;k++){let sx=(k&1)*2-1;let sy=(k>>1)*2-1;var m=vec3f(0.);var l=0.;var l2=0.;for(var y=0;y<=R;y++){for(var x=0;x<=R;x++){let t=textureLoad(a,clamp(p+vec2i(x*sx,y*sy),vec2i(0),S-1),0);m+=t.rgb;l+=t.a;l2+=t.a*t.a;}}m/=n;l/=n;ms[k]=m;vs[k]=max(l2/n-l*l,0.);}
  var o=vec3f(0.);var w=0.;for(var k=0;k<4;k++){let q=1./(1e-5+pow(vs[k],1.5)*900.);o+=ms[k]*q;w+=q;}c=mix(c,o/w,mix(.42,.95,smoothstep(2.,24.,d)));}
 let gr=fract(sin(dot(i.c.xy+g.jit.z*17.,vec2f(12.9898,78.233)))*43758.5453)-.5;c+=gr*.016;return vec4f(c,1.);}
`;
