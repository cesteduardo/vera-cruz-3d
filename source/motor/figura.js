// Figuras humanas: malhas esculpidas em pose de repouso e esqueleto resolvido por alvos (mãos, pés, olhar).
import {cone,elip,esculpe} from './escultura.js';import {trajes,aco,capelo} from './traje.js';
export const OSSOS=17,PEL=0,ESP=1,PEI=2,PES=3,CAB=4,BE=5,AE=6,ME=7,BD=8,AD=9,MD=10,CE=11,JE=12,TE=13,CD=14,JD=15,TD=16;
export const PELE=0,CABELO=1,PANO=2,CALCA=3,COURO=4,OSSO=5,GORRO=6;
/* articulações em repouso, metros; a figura olha para +z e tem a esquerda em +x */
export const J=[[0,.93,0],[0,1.04,-.008],[0,1.2,-.018],[0,1.425,-.022],[0,1.5,-.008],
 [.172,1.385,-.022],[.334,1.152,-.024],[.476,.948,-.008],[-.172,1.385,-.022],[-.334,1.152,-.024],[-.476,.948,-.008],
 [.09,.905,0],[.106,.49,.012],[.112,.082,-.02],[-.09,.905,0],[-.106,.49,.012],[-.112,.082,-.02]];
const L_BRA=Math.hypot(.162,.233,.002),L_ANT=Math.hypot(.142,.204,.016),L_COX=Math.hypot(.016,.415,.012),L_PER=Math.hypot(.006,.408,.032);

/* ---------- malhas ---------- */
const membros=(g,vest)=>{const v=[],e=vest?.012:0,mb=vest?PANO:PELE,mp=vest?CALCA:PELE;
 for(const s of[1,-1]){const o=s>0?0:3,q=(a)=>[a[0]*s,a[1],a[2]];
  v.push(elip(q([.166,1.364,-.022]),[.050*g+e,.052*g+e,.048*g+e],mb,BE+o,.07));
  v.push(cone(q([.174,1.36,-.022]),q([.328,1.160,-.024]),.041*g+e*1.3,.0355*g+e*1.3,mb,BE+o,.04));
  v.push(elip(q([.236,1.280,-.014]),[.034*g+e,.075*g+e,.037*g+e],mb,BE+o,.06));
  v.push(cone(q([.328,1.160,-.024]),q([.474,.952,-.008]),.0355*g+e*1.2,.0215*g+e*1.6,mb,AE+o,.04));
  v.push(elip(q([.366,1.104,-.021]),[.0265*g+e,.085*g+e,.0285*g+e],mb,AE+o,.05));
  v.push(cone(q([.088,.9,0]),q([.105,.5,.01]),.074*g+e*.4,.047*g+e*.4,mp,CE+o,.035));
  v.push(elip(q([.092,.76,.014]),[.066*g+e*.4,.15*g,.072*g+e*.4],mp,CE+o,.05));
  v.push(elip(q([.106,.49,.018]),[.044*g+e*.3,.055*g,.046*g+e*.3],mp,JE+o,.04));
  v.push(cone(q([.106,.48,.008]),q([.112,.09,-.018]),.045*g+e*.3,.028*g+e*.3,mp,JE+o,.03));
  v.push(elip(q([.108,.35,-.020]),[.043*g+e*.3,.12*g,.047*g+e*.3],mp,JE+o,.05));
  const mt=vest?COURO:PELE;
  v.push(elip(q([.112,.04,-.045]),[.03+e*.3,.036,.034],mt,TE+o,.02));
  v.push(cone(q([.112,.062,-.015]),q([.122,.026,.105]),.033+e*.4,.026+e*.3,mt,TE+o,.022));
  v.push(cone(q([.108,.022,.1]),q([.135,.02,.09]),.022,.02,mt,TE+o,.02));
  v.push(elip(q([.055,.905,-.040]),[.064*g+e,.080*g,.060*g+e],vest?PANO:PELE,PEL,.06));}
 return v};
const tronco=(g,vest,barriga=0)=>{const e=vest?.016:0,m=vest?PANO:PELE;return[
 elip([0,1.27,-.014],[.143*g+e,.17,.092*g+e],m,PEI,.05),cone([-.118,1.372,-.026],[.118,1.372,-.026],.044*g+e,.044*g+e,m,PEI,.06),
 elip([0,1.10,-.002+barriga*.4],[.122*g+e,.17,.078*g+e+barriga],m,ESP,.06),elip([0,.95,-.006],[.126*g+e,.10,.084*g+e],m,PEL,.06),
 /* bacia fechada numa massa só */
 elip([0,.872,.004],[.105*g+e,.072,.070*g+e],m,PEL,.06),
 elip([.055,1.325,.034],[.07*g,.055,.031*g],m,PEI,.07),elip([-.055,1.325,.034],[.07*g,.055,.031*g],m,PEI,.07),
 cone([0,1.4,-.028],[0,1.5,-.012],.047*g+.003,.043*g+.002,PELE,PES,.045),
 cone([.112,1.386,-.030],[.026,1.452,-.030],.026*g+e,.032*g+e*.4,m,PEI,.05),cone([-.112,1.386,-.030],[-.026,1.452,-.030],.026*g+e,.032*g+e*.4,m,PEI,.05)]};
const saia=()=>({t:'f',m:PANO,o:PEL,k:.05,min:[-.24,.56,-.2],max:[.24,1.02,.21],f:(x,y,z)=>{const t=Math.min(1,Math.max(0,(1-y)/.42)),ra=.148+.075*t,rb=.108+.07*t,a=Math.atan2(z,x),p=1+.045*t*Math.sin(a*9)+.03*t*Math.sin(a*5+1);const k=Math.hypot(x/(ra*p),(z-.004)/(rb*p));return Math.max((k-1)*Math.min(ra,rb)*.9,.6-y+.012*Math.sin(a*4),y-1)}});
const cabeca=(tipo)=>{const v=[elip([0,1.606,-.010],[.0705,.084,.089],PELE,CAB,.03),elip([0,1.560,.012],[.0585,.068,.064],PELE,CAB,.03),elip([0,1.500,.050],[.026,.019,.023],PELE,CAB,.028),elip([.043,1.520,.010],[.018,.024,.030],PELE,CAB,.03),elip([-.043,1.520,.010],[.018,.024,.030],PELE,CAB,.03),
 /* sobrancelha, nariz, maçãs, boca: planos francos, que a luz lê de longe */
 cone([-.032,1.601,.066],[.032,1.601,.066],.0135,.0135,PELE,CAB,.016),cone([0,1.594,.077],[0,1.557,.0935],.0068,.0100,PELE,CAB,.012),
 elip([.0105,1.5535,.0850],[.0085,.0070,.0095],PELE,CAB,.007),elip([-.0105,1.5535,.0850],[.0085,.0070,.0095],PELE,CAB,.007),
 elip([.040,1.560,.047],[.022,.017,.024],PELE,CAB,.018),elip([-.040,1.560,.047],[.022,.017,.024],PELE,CAB,.018),
 cone([-.0155,1.5325,.0700],[.0155,1.5325,.0700],.0062,.0062,PELE,CAB,.010),cone([-.0135,1.5205,.0690],[.0135,1.5205,.0690],.0066,.0066,PELE,CAB,.010),
 elip([.0690,1.566,-.006],[.0075,.024,.015],PELE,CAB,.01),elip([-.0690,1.566,-.006],[.0075,.024,.015],PELE,CAB,.01),cone([0,1.495,-.016],[0,1.44,-.026],.043,.047,PELE,PES,.035)];
 for(const s of[1,-1])v.push({...elip([.0290*s,1.5805,.0890],[.0200,.0110,.0145],PELE,CAB,.014),sub:1});v.push({...cone([-.017,1.5265,.0835],[.017,1.5265,.0835],.0030,.0030,PELE,CAB,.006),sub:1});
 const cab=(lim,ex,cx=.0065)=>({t:'f',m:CABELO,o:CAB,k:.008,pri:.003,min:[-.1,1.42,-.12],max:[.1,1.71,.1],f:(x,y,z)=>{const a=[.072+cx,.086+cx,.09+cx],px=x,py=y-1.602,pz=z+.008,k0=Math.hypot(px/a[0],py/a[1],pz/a[2]),k1=Math.hypot(px/a[0]**2,py/a[1]**2,pz/a[2]**2);return Math.max(k0*(k0-1)/Math.max(k1,1e-5),lim(x,y,z)+.0045*Math.sin(Math.atan2(z,x)*17)*Math.sin(x*110+z*70))}});
 if(tipo==='terra')v.push(cab((x,y,z)=>1.592+Math.max(0,z-.02)*.42-y,.0016));
 else{v.push(cab((x,y,z)=>1.535+Math.max(0,z+.012)*1.1-y,.002,.015));
  if(tipo==='barba'||tipo==='ferro')v.push({t:'f',m:CABELO,o:CAB,k:.012,pri:.002,min:[-.08,1.44,-.02],max:[.08,1.56,.11],f:(x,y,z)=>{const a=[.063,.06,.066],k=Math.hypot(x/a[0],(y-1.512)/a[1],(z-.02)/a[2]);return Math.max((k-1)*.058,y-1.535+Math.abs(z-.03)*-.1,-(z+.012))}});
  if(tipo==='ferro')v.push(...capelo());else if(tipo==='barba'){/* barrete de aba, caído para um lado */v.push(elip([.012,1.676,-.022],[.102,.026,.112],GORRO,CAB,.016),elip([0,1.648,-.010],[.0795,.022,.0975],GORRO,CAB,.010),cone([.05,1.682,-.05],[.075,1.668,.02],.018,.016,GORRO,CAB,.03))}
  else if(tipo==='gorro'){/* carapuça de lã, dobrada na borda */v.push(elip([.004,1.655,-.018],[.0785,.062,.0945],GORRO,CAB,.014),elip([0,1.637,-.012],[.0815,.0145,.0985],GORRO,CAB,.006),elip([.02,1.704,-.045],[.036,.026,.045],GORRO,CAB,.03))}}
 return v};
/* mão esquerda, do punho para baixo (-y), palma para -x, polegar para +z */
const mao=(pose)=>{const v=[],zs=[.029,.0095,-.0095,-.027],cp=[[.041,.026,.021],[.045,.029,.022],[.041,.026,.021],[.033,.02,.018]];
 const cur={solta:[[.18,.3,.2],[.26,.38,.25],[.34,.45,.3],[.42,.5,.35]],aponta:[[.02,.04,.03],[1.25,1.5,.9],[1.35,1.55,.9],[1.4,1.5,.9]],pinca:[[.66,.80,.38],[1.00,1.20,.65],[1.16,1.36,.75],[1.22,1.42,.75]],fecha:[[1.05,1.45,.85],[1.10,1.48,.85],[1.14,1.50,.85],[1.18,1.50,.85]]}[pose];
 v.push(cone([0,.018,0],[0,-.03,0],.0235,.026,PELE,ME,.02));
 zs.forEach((z,i)=>{v.push(cone([0,-.022,z*.62],[0,-.088+i*.003,z],.0145,.0108,PELE,ME,.014));let x=0,y=-.088+i*.003,a=0;cp[i].forEach((c,j)=>{a+=cur[i][j];const X=x-Math.sin(a)*c,Y=y-Math.cos(a)*c;v.push(cone([x,y,z],[X,Y,z*(1-.0*j)],.0096-j*.0009,.0088-j*.0011,PELE,ME,.004));x=X;y=Y})});
 const pol={solta:[[-.006,-.022,.02],[-.014,-.05,.043],[-.02,-.079,.052],[-.026,-.099,.05]],aponta:[[-.006,-.022,.02],[-.018,-.05,.036],[-.032,-.076,.03],[-.038,-.094,.018]],pinca:[[-.006,-.022,.02],[-.026,-.048,.04],[-.046,-.074,.042],[-.058,-.098,.036]],fecha:[[-.006,-.022,.02],[-.028,-.044,.036],[-.050,-.062,.026],[-.058,-.074,.006]]}[pose];
 v.push(cone(pol[0],pol[1],.0155,.0125,PELE,ME,.014),cone(pol[1],pol[2],.0118,.0102,PELE,ME,.005),cone(pol[2],pol[3],.0102,.0085,PELE,ME,.004));return v};

const seg=(p,a,b)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2],h=Math.min(1,Math.max(0,(px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz)));return Math.hypot(px-ux*h,py-uy*h,pz-uz*h)};
const TOE=[[.12,.02,.12],[-.12,.02,.12]],SEG=[[PEL,[-.06,.93,0],[.06,.93,0],.1],[ESP,J[1],[0,1.16,-.01],.1],[PEI,[-.09,1.3,-.02],[.09,1.3,-.02],.11],[PES,J[3],J[4],.05],[BE,J[5],J[6],.043],[AE,J[6],J[7],.034],[BD,J[8],J[9],.043],[AD,J[9],J[10],.034],[CE,J[11],J[12],.07],[JE,J[12],J[13],.044],[TE,J[13],TOE[0],.03],[CD,J[14],J[15],.07],[JD,J[15],J[16],.044],[TD,J[16],TOE[1],.03]];
/* pesos: os dois ossos mais próximos, com passagem suave nas juntas */
const pesos=(m,fixo)=>{const B=[],P=[];for(let i=0;i<m.p.length;i+=3){if(fixo!==undefined){B.push(fixo,fixo);P.push(1);continue}const p=[m.p[i],m.p[i+1],m.p[i+2]];let a=9,b=9,ia=0,ib=0;
  for(const[o,q,r,raio]of SEG){if(p[1]<.9&&(p[0]>.012&&o>=CD&&o<=TD||p[0]<-.012&&o>=CE&&o<=TE))continue;const d=Math.max(0,seg(p,q,r)-raio*.86);if(d<a){b=a;ib=ia;a=d;ia=o}else if(d<b){b=d;ib=o}}
  const w=Math.max(0,1-(b-a)/.07);B.push(ia,ib);P.push(1-.5*w*w*(3-2*w))}m.b=B;m.w=P;return m};
export const malhas=()=>{const M={};
 const corpo=(n,g,vest,passo,bar,ex)=>{const v=[...tronco(g,vest,bar),...membros(g,vest)];if(vest)v.push(saia());if(ex)v.push(...aco());M[n]=pesos(esculpe(v,passo,(x,y,z)=>-y))};
 corpo('homem',1,0,.0135,.002);corpo('homemL',1,0,.022,.002);corpo('velho',.9,0,.0135,.006);corpo('vestido',1,1,.0145,.006);corpo('vestidoL',1,1,.025,.006);corpo('armado',1,1,.0145,.006,1);
 for(const t of['terra','cabelo','gorro','barba','ferro'])M['c_'+t]=pesos(esculpe(cabeca(t),.0056),CAB);
 for(const t of['solta','aponta','pinca','fecha']){const m=esculpe(mao(t),.0034);M['e_'+t]=pesos(m,ME);const d={p:m.p.map((c,i)=>i%3?c:-c),n:m.n.map((c,i)=>i%3?c:-c),i:[],mat:m.mat};for(let i=0;i<m.i.length;i+=3)d.i.push(m.i[i],m.i[i+2],m.i[i+1]);M['d_'+t]=pesos(d,MD)}
 M.osso=pesos(esculpe([cone([0,1.5130,.074],[0,1.4960,.0885],.0036,.0021,OSSO,CAB,.004)],.0016),CAB);
 return Object.assign(M,trajes(M))};

/* ---------- esqueleto ---------- */
const v3=()=>new Float64Array(3);
export const figura=(o={})=>({x:0,z:0,y:0,giro:0,esc:1,quadril:.93,qx:0,qz:0,inc:0,tor:0,lado:0,incP:0,olhaY:0,olhaP:0,
 mE:Float64Array.of(.25,.82,.05),mD:Float64Array.of(-.25,.82,.05),pE:Float64Array.of(.115,.082,-.02),pD:Float64Array.of(-.115,.082,-.02),
 cotE:Float64Array.of(.35,-.2,-1),cotD:Float64Array.of(-.35,-.2,-1),joeE:Float64Array.of(.12,.15,1),joeD:Float64Array.of(-.12,.15,1),
 dE:v3(),polE:v3(),dD:v3(),polD:v3(),abre:0,
 corpo:'homem',cab:'terra',maoE:'solta',maoD:'solta',osso:0,pinta:1,saia:'',testa:'',colar:0,bracos:0,capa:0,espada:0,pele:Float32Array.of(.36,.2,.125),cab_:Float32Array.of(.02,.016,.014),pano:Float32Array.of(.3,.26,.2),calca:Float32Array.of(.16,.15,.14),sem:Math.random(),vis:1,fase:0,anda:0,...o});
const R=Array.from({length:OSSOS},()=>new Float64Array(9)),O=Array.from({length:OSSOS},v3),A=new Float64Array(9),Bm=new Float64Array(9),C9=new Float64Array(9),tmp=v3(),tm2=v3(),alvo=v3(),pol=v3();
const rotX=(o,a)=>{const c=Math.cos(a),s=Math.sin(a);o[0]=1;o[1]=o[2]=o[3]=o[6]=0;o[4]=c;o[5]=s;o[7]=-s;o[8]=c};
const rotY=(o,a)=>{const c=Math.cos(a),s=Math.sin(a);o[0]=c;o[2]=-s;o[1]=o[3]=o[5]=o[7]=0;o[4]=1;o[6]=s;o[8]=c};
const rotZ=(o,a)=>{const c=Math.cos(a),s=Math.sin(a);o[0]=c;o[1]=s;o[3]=-s;o[4]=c;o[2]=o[5]=o[6]=o[7]=0;o[8]=1};
const m3=(o,a,b)=>{for(let c=0;c<3;c++)for(let r=0;r<3;r++)C9[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];for(let i=0;i<9;i++)o[i]=C9[i]};
const ap=(o,m,x,y,z)=>{o[0]=m[0]*x+m[3]*y+m[6]*z;o[1]=m[1]*x+m[4]*y+m[7]*z;o[2]=m[2]*x+m[5]*y+m[8]*z};
/* base ortonormal com eixo principal d e referência r */
const base=(o,dx,dy,dz,rx,ry,rz)=>{let l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;const k=rx*dx+ry*dy+rz*dz;rx-=k*dx;ry-=k*dy;rz-=k*dz;l=Math.hypot(rx,ry,rz);if(l<1e-5){rx=1;ry=0;rz=0;const q=dx;rx-=q*dx;ry-=q*dy;rz-=q*dz;l=Math.hypot(rx,ry,rz)}rx/=l;ry/=l;rz/=l;
 o[0]=dx;o[1]=dy;o[2]=dz;o[3]=rx;o[4]=ry;o[5]=rz;o[6]=dy*rz-dz*ry;o[7]=dz*rx-dx*rz;o[8]=dx*ry-dy*rx};
const REP=Array.from({length:OSSOS},()=>new Float64Array(9));
{const pr=(i,a,b,rx,ry,rz)=>base(REP[i],b[0]-a[0],b[1]-a[1],b[2]-a[2],rx,ry,rz);pr(BE,J[5],J[6],0,0,-1);pr(AE,J[6],J[7],0,0,-1);pr(BD,J[8],J[9],0,0,-1);pr(AD,J[9],J[10],0,0,-1);pr(CE,J[11],J[12],0,0,1);pr(JE,J[12],J[13],0,0,1);pr(CD,J[14],J[15],0,0,1);pr(JD,J[15],J[16],0,0,1);base(REP[ME],0,-1,0,0,0,1);base(REP[MD],0,-1,0,0,0,1)}
const daBase=(i)=>{const p=REP[i],q=A,o=R[i];for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=q[r]*p[c]+q[3+r]*p[3+c]+q[6+r]*p[6+c]};
const doisOssos=(ia,ib,ic,l1,l2,t,pl)=>{const s=O[ia];let dx=t[0]-s[0],dy=t[1]-s[1],dz=t[2]-s[2],d=Math.hypot(dx,dy,dz)||1e-4;const m=(l1+l2)*.9985;if(d>m){dx*=m/d;dy*=m/d;dz*=m/d;d=m}const mn=Math.abs(l1-l2)+.02;if(d<mn){const k=mn/d;dx*=k;dy*=k;dz*=k;d=mn}
 const c=(l1*l1+d*d-l2*l2)/(2*l1*d),a=l1*c,h=l1*Math.sqrt(Math.max(0,1-c*c));const ux=dx/d,uy=dy/d,uz=dz/d;let k=pl[0]*ux+pl[1]*uy+pl[2]*uz,px=pl[0]-k*ux,py=pl[1]-k*uy,pz=pl[2]-k*uz;const l=Math.hypot(px,py,pz)||1;px/=l;py/=l;pz/=l;
 const e=O[ib];e[0]=s[0]+ux*a+px*h;e[1]=s[1]+uy*a+py*h;e[2]=s[2]+uz*a+pz*h;const w=O[ic];w[0]=s[0]+dx;w[1]=s[1]+dy;w[2]=s[2]+dz;
 base(A,e[0]-s[0],e[1]-s[1],e[2]-s[2],px,py,pz);daBase(ia);base(A,w[0]-e[0],w[1]-e[1],w[2]-e[2],px,py,pz);daBase(ib)};
const filho=(i,p,rx,ry,rz)=>{const a=J[i],b=J[p];ap(tmp,R[p],a[0]-b[0],a[1]-b[1],a[2]-b[2]);O[i][0]=O[p][0]+tmp[0];O[i][1]=O[p][1]+tmp[1];O[i][2]=O[p][2]+tmp[2];rotX(A,rx);m3(R[i],R[p],A);rotY(A,ry);m3(R[i],R[i],A);rotZ(A,rz);m3(R[i],R[i],A)};
/* resolve a pose e grava OSSOS matrizes 3x4 em S a partir de off; guarda pontos do mundo pedidos em f.pt */
export const resolve=(f,S,off)=>{
 O[PEL][0]=f.qx;O[PEL][1]=f.quadril;O[PEL][2]=f.qz;rotX(A,f.incP);rotZ(Bm,f.lado*.5);m3(R[PEL],A,Bm);
 filho(ESP,PEL,f.inc*.5,f.tor*.45,-f.lado*.5);filho(PEI,ESP,f.inc*.5,f.tor*.55,-f.lado*.3);filho(PES,PEI,-f.inc*.35+f.olhaP*.35,f.olhaY*.4,0);filho(CAB,PES,-f.inc*.4+f.olhaP*.65,f.olhaY*.6,0);
 for(let l=0;l<2;l++){const s=l?-1:1,b=l?BD:BE,mao=l?f.mD:f.mE,cot=l?f.cotD:f.cotE;const a=J[b],c=J[PEI];
  ap(tmp,R[PEI],a[0]-c[0],a[1]-c[1],a[2]-c[2]);const o=O[b];o[0]=O[PEI][0]+tmp[0];o[1]=O[PEI][1]+tmp[1];o[2]=O[PEI][2]+tmp[2];
  /* o ombro acompanha a mão que se ergue */
  const dx=mao[0]-o[0],dy=mao[1]-o[1],dz=mao[2]-o[2],d=Math.hypot(dx,dy,dz)||1,ex=Math.min(1,Math.max(0,(d-.38)/.16));o[0]+=dx/d*.022*ex;o[1]+=Math.max(0,dy/d+.55)*.035;o[2]+=dz/d*.03*ex;
  doisOssos(b,b+1,b+2,L_BRA,L_ANT,mao,cot);
  const m=b+2,dm=l?f.dD:f.dE,pm=l?f.polD:f.polE;let ax=dm[0],ay=dm[1],az=dm[2];if(!ax&&!ay&&!az){const e=O[b+1],w=O[m];ax=w[0]-e[0];ay=w[1]-e[1];az=w[2]-e[2];const n=Math.hypot(ax,ay,az);ax/=n;ay/=n;az/=n;ay-=.12}
  let tx=pm[0],ty=pm[1],tz=pm[2];if(!tx&&!ty&&!tz){const h=1-Math.abs(ay)/Math.hypot(ax,ay,az);tx=-s*.35*(1-h);ty=h*1.3;tz=1-h}
  base(A,ax,ay,az,tx,ty,tz);daBase(m)}
 for(let l=0;l<2;l++){const c=l?CD:CE,a=J[c],p=J[PEL],pe=l?f.pD:f.pE,jo=l?f.joeD:f.joeE;ap(tmp,R[PEL],a[0]-p[0],a[1]-p[1],a[2]-p[2]);O[c][0]=O[PEL][0]+tmp[0];O[c][1]=O[PEL][1]+tmp[1];O[c][2]=O[PEL][2]+tmp[2];doisOssos(c,c+1,c+2,L_COX,L_PER,pe,jo);
  rotY(A,(l?-1:1)*(.12+f.abre));rotX(Bm,l?f.peD||0:f.peE||0);m3(R[c+2],A,Bm)}
 const cg=Math.cos(f.giro),sg=Math.sin(f.giro),k=f.esc;
 for(let i=0;i<OSSOS;i++){const m=R[i],o=O[i],q=i===ME||i===MD?ZERO:J[i],x=q[0],y=q[1],z=q[2];const tx=o[0]-(m[0]*x+m[3]*y+m[6]*z),ty=o[1]-(m[1]*x+m[4]*y+m[7]*z),tz=o[2]-(m[2]*x+m[5]*y+m[8]*z),j=off+i*12;
  S[j]=k*(cg*m[0]+sg*m[2]);S[j+1]=k*(cg*m[3]+sg*m[5]);S[j+2]=k*(cg*m[6]+sg*m[8]);S[j+3]=k*(cg*tx+sg*tz)+f.x;
  S[j+4]=k*m[1];S[j+5]=k*m[4];S[j+6]=k*m[7];S[j+7]=k*ty+f.y;
  S[j+8]=k*(-sg*m[0]+cg*m[2]);S[j+9]=k*(-sg*m[3]+cg*m[5]);S[j+10]=k*(-sg*m[6]+cg*m[8]);S[j+11]=k*(-sg*tx+cg*tz)+f.z}};
const ZERO=[0,0,0];
/* converte um ponto do mundo para o espaço da figura, para dar alvo às mãos */
export const paraLocal=(f,o,x,y,z)=>{const c=Math.cos(f.giro),s=Math.sin(f.giro),dx=(x-f.x)/f.esc,dz=(z-f.z)/f.esc;o[0]=c*dx-s*dz;o[1]=(y-f.y)/f.esc;o[2]=s*dx+c*dz};
export const osso=(S,off,i,o)=>{const j=off+i*12,q=i===ME||i===MD?ZERO:J[i];o[0]=S[j]*q[0]+S[j+1]*q[1]+S[j+2]*q[2]+S[j+3];o[1]=S[j+4]*q[0]+S[j+5]*q[1]+S[j+6]*q[2]+S[j+7];o[2]=S[j+8]*q[0]+S[j+9]*q[1]+S[j+10]*q[2]+S[j+11]};
