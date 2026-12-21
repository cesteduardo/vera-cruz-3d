// C1 · Praia. Dados do lugar: relevo, luz por turno, objetos, mata, pessoas e a direção das cenas.
import {obra,poe} from '../motor/malha.js';
import {figura,malhas,resolve,paraLocal,osso,OSSOS,PEI,ME,MD,OSSO as M_OSSO} from '../motor/figura.js';
import {sorteio,suave,mist} from '../motor/mat.js';
const {sin,cos,PI,exp,abs,hypot,max,min,atan2}=Math;
/* o mesmo relevo do sombreador (COMUM) */
export const costa=x=>12+1.6*sin(x*.045+.6)+.7*sin(x*.11+2.1);
export const alt=(x,z)=>{const s=costa(x)-z;let b;if(s>0)b=2*(1-exp(-s*.035))+suave(26,46,s)*(.75+.45*sin(x*.13)+.25*sin(x*.31+1));else b=s*.055-.0005*s*s;return b+(.05*sin(x*.35+z*.22)+.035*sin(x*.8-z*.55+1.3)+.02*sin(x*1.7+z*1.1))*suave(1,8,abs(s))};
export const INICIO={x:0,z:11.6,yaw:.10,pit:-.03};
export const LIMITE={x0:-34,x1:34,z0:-20,z1:15.4};

/* ---------- luz ---------- */
const LUZ={
 'manhã':{sol:[.50,.86,-.13],cSol:[3.2,3.02,2.70],zen:[.62,1.22,1.20],hor:[2.15,2.30,2.20],kz:3.0,som:[.52,.72,.80],reb:[.74,.66,.55],nev:[.0046,.03,6],brilho:[.10,.45],nuv:[.46,.75],ag1:[.34,.74,.70],ag2:[.055,.33,.37],exp:.50,sat:1.12,blo:.12},
 'tarde':{sol:[-.42,.44,-.79],cSol:[3.3,2.75,1.75],zen:[.34,.62,.50],hor:[1.02,1.20,.80],kz:2.6,som:[.36,.52,.44],reb:[.46,.44,.28],nev:[.0098,.022,4],brilho:[.22,.8],nuv:[.44,.6],ag1:[.32,.62,.50],ag2:[.06,.27,.25],exp:.56,sat:1.10,blo:.14},
 'fim de tarde':{sol:[-.50,.16,-.85],cSol:[3.6,1.45,.62],zen:[.36,.13,.12],hor:[1.35,.42,.20],kz:2.2,som:[.34,.15,.15],reb:[.34,.15,.10],nev:[.0110,.02,4],brilho:[.30,1.1],nuv:[.42,.7],ag1:[.52,.22,.15],ag2:[.12,.05,.06],exp:.62,sat:1.05,blo:.16}};
export const ilumina=(e,turno)=>{const L=LUZ[turno]||LUZ.tarde,G=e.G,I=e.IND,n=hypot(...L.sol),p=(o,v,w)=>{G[o]=v[0];G[o+1]=v[1];G[o+2]=v[2];if(w!==undefined)G[o+3]=w};
 p(I.SOL,L.sol.map(c=>c/n));p(I.CSOL,L.cSol);p(I.CZEN,L.zen);p(I.CHOR,L.hor,L.kz);p(I.CSOM,L.som);p(I.CREB,L.reb);p(I.NEV,L.nev);p(I.AG1,L.ag1);p(I.AG2,L.ag2);G[I.PAR+2]=turno==='manhã'?0:1;G[I.AG2+3]=turno==='manhã'?.82:.95;G[I.POS]=L.exp;G[I.POS+1]=L.sat;G[I.POS+2]=L.blo;p(I.EXT,[L.brilho[0],L.brilho[1],L.nuv[0]],L.nuv[1])};

/* ---------- objetos ---------- */
const CAN=[[10.6,6.6,.95,8.4,0,1.3],[12.8,.8,.62,9.2,1,2.7],[20.5,4.2,1.10,7.6,0,4.1]];
const canoa=(o,x,z,g,L,queima,semente)=>{const y=alt(x,z),W=.40,xf=poe(x,y+.02,z,g,1,.018,.03*sin(semente));
 const larg=u=>W*Math.pow(max(0,1-Math.pow(abs(u),3.4)),.62)+.02,topo=u=>.46+.26*Math.pow(abs(u),4)+.012*sin(u*9+semente),quil=u=>.015+.05*u*u+.46*Math.pow(abs(u),7);
 const cor=(i,X,Y,Z)=>{let c=[.235,.145,.085];const q=semente%1*.2;c=[c[0]*(1+q),c[1]*(1+q*.8),c[2]];if(queima){const dx=X-x,dz=Z-z,u=(dx*sin(g)+dz*cos(g))/(L/2),k=suave(.50,.80,u+.05*sin(Y*30+X*9));c=c.map((a,j)=>mist(a,[.018,.016,.016][j],k))}return c};
 o.casco(L,larg,topo,quil,.045,44,14,cor,[1,0,0],xf,1.9)};
const arco=(o,x,z,g,L,flechas,r)=>{const xf=(a,b,c,t)=>{const X=x+a*cos(g)+c*sin(g),Z=z-a*sin(g)+c*cos(g);t[0]=X;t[1]=alt(X,Z)+b;t[2]=Z},n=18,p=[];for(let i=0;i<=n;i++){const u=i/n*2-1;p.push([.17*(1-u*u)-.03+.05*Math.pow(abs(u),6),.022,u*L/2])}
 o.tubo(p,u=>.0135*(1-.55*Math.pow(abs(u*2-1),3)),6,[.10,.055,.032],[.6,0,0],xf);o.tubo([[p[0][0],.02,-L/2],[p[0][0]-.004,.012,0],[p[n][0],.02,L/2]],.0035,4,[.45,.38,.26],[.2,0,0],xf);
 for(let k=0;k<flechas;k++){const d=-.12-.07*k+r()*.03,a=(r()-.5)*.12,q=[];for(let i=0;i<=3;i++){const u=i/3-.5;q.push([d+a*u,.014,u*1.45])}o.tubo(q,.0055,4,[.42,.33,.2],[.4,0,0],xf);o.tubo([[d-a*.46,.016,-.70],[d-a*.40,.017,-.58]],t=>.016-.006*t,4,[.30,.06,.04],[.5,0,0],xf)}};
const batel=(o,x,z,g,y=-.12)=>{const xf=poe(x,y,z,g,1,-.012,0),W=.92,L=7.4,larg=u=>W*Math.pow(max(0,1-Math.pow(abs(u),u>0?2.4:4.5)),.72)*(u<-.9?.94:1)+.02,topo=u=>.74+.26*u*u*(u>0?1.25:.7),quil=u=>.04+.30*Math.pow(max(0,u),4);
 o.casco(L,larg,topo,quil,.05,30,12,[.20,.135,.085],[.8,0,1],xf,1.6);for(let i=0;i<4;i++)o.caixa(0,.50,-2.4+i*1.35,1.62,.05,.24,[.24,.165,.105],[.8,0,0],xf);
 for(let i=0;i<9;i++){const u=-.8+i*.2,w=larg(u)-.05,p=[];for(let j=0;j<=8;j++){const f=(j/8-.5)*PI,s=sin(f),c=cos(f);p.push([(s<0?-1:1)*w*Math.pow(abs(s),1/1.6)*.985,topo(u)-(topo(u)-quil(u)-.075)*Math.pow(c,1/1.6),u*L/2])}o.tubo(p,.022,4,[.16,.105,.065],[.6,0,0],xf)}
 for(const[s,zz,t]of[[1,-1.7,.1],[1,-.35,.16],[1,1,.05],[-1,-1.7,-.05],[-1,-.35,.1],[-1,1,.14]])o.tubo([[s*.25,.98,zz-.1],[s*.95,.80,zz+t],[s*3.05,.10+t*.3,zz+t*2.6]],.024,5,[.33,.25,.165],[.5,0,0],xf),o.tubo([[s*2.75,.21+t*.25,zz+t*2.3],[s*3.1,.085+t*.3,zz+t*2.7],[s*3.5,-.06+t*.35,zz+t*3.1]],u=>.05+.045*sin(u*PI),4,[.33,.25,.165],[.5,0,0],xf)};
const nau=(o,x,z,g,e,b)=>{const xf=poe(x,.0,z,g,e),M=[.0,b,0],c=[.075,.055,.05],v=[.62,.56,.47],L=26;
 o.casco(L,u=>4.1*Math.pow(max(0,1-Math.pow(abs(u),u>0?2.6:5)),.6)+.05,u=>3.1+(u<-.35?3.3*suave(-.35,-.55,u):0)+(u>.42?2.5*suave(.42,.62,u):0)+1.1*u*u,u=>-1.6+2.4*Math.pow(max(0,u),5),.3,26,8,c,M,xf,1.7);
 o.tubo([[0,6.4,12],[0,8.6,18.5]],.22,4,c,M,xf);
 const mastro=(zz,h,vg)=>{o.tubo([[0,2,zz],[0,h,zz]],u=>.34-.2*u,5,c,M,xf);o.solda([-1.1,h*.74,zz,1.1,h*.74,zz,1.1,h*.74+1.1,zz,-1.1,h*.74+1.1,zz],[0,1,2,0,2,3],c,M,xf);for(const[y,w]of vg){const p=[];for(let i=0;i<=10;i++){const u=i/10*2-1;p.push([u*w,y+.16*sin(i*2.1),zz+.35])}o.tubo(p,u=>.30+.34*Math.pow(sin(u*PI),.5)+.08*sin(u*22),6,v,M,xf)}
  for(const s of[-1,1])for(const k of[-1.2,0,1.2])o.solda([0,h*.76,zz,s*3.7,3,zz+k,s*3.7,3,zz+k+.22],[0,1,2],c,M,xf)};
 mastro(1.2,25,[[17.5,7.4],[23,4]]);mastro(8.2,19.5,[[13.5,5.4],[17.8,3]]);mastro(-8.4,16.5,[[12.6,3.8]])};

/* boca da trilha: um vão na mata, à esquerda do monte */
const TRI=z=>-9.5+(z+30)*.16;
const mata=(r)=>{const perto=[],longe=[],tr=[];const arv=(x,z,H,R,n,tom)=>{if(abs(x-TRI(z))<1.9+R*.35)return;const y=alt(x,max(z,-68)),cy=y+H-R*.55;tr.push([x,y,z,H,R]);for(let i=0;i<n;i++){const a=r()*6.283,u=r()*1.5-.5,q=Math.sqrt(max(0,1-u*u)),k=.55+.45*r();(z>-34?perto:longe).push([x+cos(a)*q*R*k,cy+u*R*.62*k,z+sin(a)*q*R*k*.9,.72+.62*r(),x,cy-R*.2,z,(tom+r()*.25)%1*.98+Math.floor(r()*9)])}};
 for(let x=-165;x<165;x+=2.7+r()*1.6+max(0,abs(x)-60)*.02){const v=.75+.35*sin(x*.09+1)+.2*sin(x*.23);arv(x,costa(x)-43-r()*3,3.1+1.5*r()+v*1.1,1.7+.7*r(),13,.15+.5*r())}
 for(let x=-172;x<172;x+=3+r()*1.6+max(0,abs(x)-60)*.02)arv(x,costa(x)-49-r()*3,4.6+1.7*r()+1.1*sin(x*.07),2.1+.9*r(),13,.05+.5*r());
 for(let x=-180;x<180;x+=3.4+r()*1.8)arv(x,costa(x)-57-r()*4,5.6+2*r()+1.3*sin(x*.05+2),2.4+1*r(),12,r()*.6);
 for(let x=-88;x<88;x+=1.5+r()*1.9){const z=costa(x)-38.5-r()*3.5,y=alt(x,z);if(abs(x-TRI(z))<2.4)continue;for(let i=0;i<3;i++)perto.push([x+r()*1.6,y+.25+.35*r(),z+r()*1.2,.55+.45*r(),x,y-.3,z,(.45+r()*.5)%1*.98+Math.floor(r()*9)])}
 for(const[x,z,H,R]of[[-34,-44,9.2,3.1],[-21,-47,10.6,3.4],[7.5,-46,8.8,2.9],[19,-44,10.9,3.5],[33,-48,9.6,3.2],[52,-46,11.2,3.6],[-55,-46,10.2,3.3],[74,-48,10.4,3.4],[-78,-47,11,3.6],[98,-48,10.2,3.4]])arv(x,z,H,R,18,.1+.4*r());
 /* rasteiras na duna: poucas manchas, baixas */
 for(let i=0;i<46;i++){const x=(r()-.5)*96,s=27+r()*9,z=costa(x)-s,n=3+r()*5|0;for(let k=0;k<n;k++){const X=x+(r()-.5)*3.4,Z=z+(r()-.5)*2;perto.push([X,alt(X,Z)-.01,Z,.34+.34*r(),x,alt(x,z)-1.2,z,-((.35+r()*.5)%1*.98+Math.floor(r()*9))])}}
 return{perto,longe,tr}};

const grade=(xs,zs)=>{const v=new Float32Array(xs.length*zs.length*2),i=new Uint32Array((xs.length-1)*(zs.length-1)*6);let k=0;for(const z of zs)for(const x of xs){v[k++]=x;v[k++]=z}k=0;const n=xs.length;for(let a=0;a<zs.length-1;a++)for(let b=0;b<n-1;b++){const q=a*n+b;i[k++]=q;i[k++]=q+n;i[k++]=q+1;i[k++]=q+1;i[k++]=q+n;i[k++]=q+n+1}return{v,i}};
const passos=(a,b,f)=>{const o=[a];while(o[o.length-1]<b)o.push(o[o.length-1]+f(o[o.length-1]));return o};
/* grade do mar: abre em leque até o horizonte */
const gradeMar=()=>{const N=150,ds=[-9];while(ds[ds.length-1]<9000){const d=ds[ds.length-1];ds.push(d+(d<14?.34:.34+(d-14)*.055))}const v=new Float32Array((N+1)*ds.length*2),i=new Uint32Array(N*(ds.length-1)*6);let k=0;for(const d of ds)for(let a=0;a<=N;a++){const u=a/N*2-1,w=u*(.35+.65*abs(u));v[k++]=w*(150+max(0,d)*1.9);v[k++]=d}k=0;const n=N+1;for(let a=0;a<ds.length-1;a++)for(let b=0;b<N;b++){const q=a*n+b;i[k++]=q;i[k++]=q+n;i[k++]=q+1;i[k++]=q+1;i[k++]=q+n;i[k++]=q+n+1}return{v,i}};

/* ---------- pegadas ---------- */
const NP=2048;const pegadas=(tarde,r)=>{const d=new Uint8Array(NP*NP),px=NP/40;const pe=(x,z,g,bota)=>{const c=cos(g),s=sin(g),R=.2*px|0,X=(x+20)*px|0,Z=(z+20)*px|0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=i/px,b=j/px,u=a*c-b*s,w=a*s+b*c;/* w ao longo do pé */
   const pl=hypot(u/.047,(w-.055)/.075),ca=hypot(u/.036,(w+.085)/.048);let h=bota?max(1.15-max(abs(u)/(w>.0?.052:.042),abs(w)/.15),0)*4:max(0,1.25-min(pl,ca,hypot(u/.026,w/.09)))*3;if(!bota)for(let t=0;t<5;t++)h=max(h,(1.3-hypot(u-(-.036+t*.018),w-(.142-abs(t-1)*.007))/.0125)*2);
   const q=(Z+j)*NP+X+i;if(q>=0&&q<d.length&&X+i>=0&&X+i<NP)d[q]=max(d[q],min(200,max(0,h)*150))}};
 const trilha=(x0,z0,x1,z1,bota)=>{const L=hypot(x1-x0,z1-z0),n=L/.62|0,g=atan2(x1-x0,z1-z0),bx=(r()-.5)*1.5;for(let i=0;i<n;i++){const t=i/n,w=sin(t*PI)*bx,s=i&1?.085:-.085,x=mist(x0,x1,t)+cos(g)*(s+w)+(r()-.5)*.05,z=mist(z0,z1,t)-sin(g)*(s+w)+(r()-.5)*.05;if(abs(x)<19.6&&abs(z)<19.6)pe(x,z,g+(i&1?.12:-.12)+(r()-.5)*.15,bota)}};
 for(let i=0;i<(tarde?26:20);i++){const x=(r()-.5)*36,z=-14+r()*24;trilha(x,z,x+(r()-.5)*16,min(costa(x)-.4,z+(r()-.4)*14),0)}
 for(let i=0;i<(tarde?16:3);i++){const x=1+(r()-.5)*(tarde?16:5);trilha(x,costa(x)-.1,x+(r()-.5)*9,costa(x)-2-r()*9,1)}
 return d};

/* ---------- poses ---------- */
const p3=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z};
const emPe=(f,v=0)=>{const w=sin(v*3);f.quadril=.918-.012*abs(w);f.qx=.045*w;f.lado=.10*w;f.inc=.02;p3(f.mE,.235,.86,.05+.04*sin(v*5));p3(f.mD,-.235,.86,.03+.05*cos(v*4));p3(f.pE,.105+(w<0?.075:0),.082,w<0?.11:-.02);p3(f.pD,-.105-(w>0?.075:0),.082,w>0?.11:-.02);f.abre=.12;return f};
const sentado=(f,v=0)=>{f.quadril=.115;f.inc=.42;f.incP=-.12;p3(f.pE,.15,.082,.50);p3(f.pD,-.13-.04*sin(v),.082,.44+.05*cos(v));p3(f.joeE,.10,1,.25);p3(f.joeD,-.10,1,.25);p3(f.mE,.05,.40,.47);p3(f.mD,-.02,.43,.46);p3(f.cotE,1,-.3,-.1);p3(f.cotD,-1,-.3,-.1);return f};
const agachado=(f,v=0)=>{f.quadril=.30;f.qz=-.13;f.inc=.62;f.incP=.1;p3(f.pE,.15,.082,.05);p3(f.pD,-.15,.082,.02);p3(f.joeE,.5,.55,1);p3(f.joeD,-.5,.55,1);p3(f.mE,.16,.40,.36+.03*sin(v));p3(f.mD,-.12,.36,.40);p3(f.cotE,.8,-.6,-.1);p3(f.cotD,-.8,-.6,-.1);return f};
const remador=(f,v=0)=>{f.quadril=.30;f.qz=-.12;f.inc=.30+.12*sin(v);p3(f.pE,.14,.082,.46);p3(f.pD,-.14,.082,.46);p3(f.joeE,.05,1,.3);p3(f.joeD,-.05,1,.3);p3(f.mE,.10,.62,.36);p3(f.mD,-.12,.64,.36);p3(f.cotE,1,-.4,-.4);p3(f.cotD,-1,-.4,-.4);return f};
/* passo: fase em radianos, amplitude 0..1 */
const passo=(f,a,k)=>{const s=sin(a),c=cos(a),S=.30*k;f.quadril=mist(f.quadril,.915+.012*cos(a*2)*k,.5);p3(f.pE,.095,.082+max(0,c)*.11*k,s*S);p3(f.pD,-.095,.082+max(0,-c)*.11*k,-s*S);f.peE=max(0,-s)*.35*k*(c>0?1:.4);f.peD=max(0,s)*.35*k*(c<0?1:.4);f.tor=-s*.10*k;f.lado=c*.02*k};
const puxa=(o,a,k)=>{for(let i=0;i<3;i++)o[i]+=(a[i]-o[i])*k};
const ang=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};

/* ---------- lugar ---------- */
const TONS=[[.150,.072,.042],[.128,.060,.035],[.172,.085,.050],[.140,.067,.038]];
const PANOS=[[.30,.25,.185],[.20,.17,.15],[.34,.31,.26],[.165,.12,.10],[.26,.17,.115],[.22,.235,.22]];
let MAL=null;
const contaMalha=()=>{const p=[],n=[],i=[],mat=[],b=[],w=[];const esf=(x,y,z,r)=>{const o=p.length/3,A=7,B=5;for(let j=0;j<=B;j++)for(let a=0;a<=A;a++){const t=j/B*PI,f=a/A*2*PI,X=sin(t)*cos(f),Y=cos(t),Z=sin(t)*sin(f);p.push(x+X*r,y+Y*r,z+Z*r);n.push(X,Y,Z);mat.push(M_OSSO);b.push(PEI,PEI);w.push(1)}for(let j=0;j<B;j++)for(let a=0;a<A;a++){const q=o+j*(A+1)+a;i.push(q,q+1,q+A+1,q+1,q+A+2,q+A+1)}};
 for(let k=0;k<46;k++){const t=k/46*2*PI,x=.088*sin(t),c=-cos(t),y=1.30-.125*cos(t)*-1*0+(c<0?1.415-.0:1.415)-1.30;const d=(1-cos(t))/2;/* d=0 na nuca, 1 no peito */const Y=1.452-.235*Math.pow(d,1.35),Z=-.085+.225*Math.pow(d,.8);esf(x*(1-.25*d*d),Y,Z+.012,.0072)}
 for(let k=0;k<4;k++)esf(0,1.205-k*.016,.158,.0068);return{p,n,i,mat,b,w}};
const contaPinca=()=>{const m={p:[],n:[],i:[],mat:[],b:[],w:[]};for(let k=0;k<3;k++){const o=m.p.length/3,A=8,B=6;for(let j=0;j<=B;j++)for(let a=0;a<=A;a++){const t=j/B*PI,f=a/A*2*PI,X=sin(t)*cos(f),Y=cos(t),Z=sin(t)*sin(f);m.p.push(.058+X*.0078+(k-1)*.004,-.104+Y*.0078,.034+Z*.0078+(k-1)*.0155);m.n.push(X,Y,Z);m.mat.push(M_OSSO);m.b.push(MD,MD);m.w.push(1)}for(let j=0;j<B;j++)for(let a=0;a<A;a++){const q=o+j*(A+1)+a;m.i.push(q,q+1,q+A+1,q+1,q+A+2,q+A+1)}}return m};
export const monta=(turno)=>{const r=sorteio(1500),o=obra(),tarde=turno!=='manhã';
 CAN.forEach(([x,z,g,L,q,s])=>canoa(o,x,z,g,L,q,s));
 for(let i=0;i<9;i++)arco(o,-7.4+i*.50+(r()-.5)*.22,4.7+(r()-.5)*.5+.12*i,.30+(r()-.5)*.34,1.82+r()*.22,i%3?2:3,r);
 for(let i=0;i<4;i++)arco(o,8.6+i*.42,6.9+(r()-.5)*.4,-.5+(r()-.5)*.3,1.8+r()*.2,2,r);
 const M=mata(r);for(const[x,y,z,H,R]of M.tr)if(z>-49&&(H>8||r()<.9)){const q=[],l=(r()-.5)*1.2;for(let i=0;i<=4;i++){const t=i/4;q.push([x+l*t*t,y-.2+(H-R*.3)*t,z+(r()-.5)*.12])}o.tubo(q,u=>(H>8?.2:.105)-.06*u,5,[.17,.145,.11],[.9,0,0])}
 if(!tarde)batel(o,4.0,17.2,PI+.16);const sombra=o.I.length;
 if(tarde)batel(o,60,330,.4,-.1);
 /* fundos: sub-bosque escuro, matas distantes, serra e o monte */
 const fx=(z,x0,x1,dx,f,cor,b)=>{const p=[];for(let x=x0;x<=x1;x+=dx)p.push([x,-2,f(x),z]);o.faixa(p,cor,[0,b,0])};
 fx(-42,-156,156,.9,x=>alt(x,-42)+3.5+.5*sin(x*.4)+.4*sin(x*1.3+2)+.3*sin(x*2.9),[.020,.036,.027],tarde?.16:.11);
 fx(-66,-520,520,1.6,x=>7.2+1.1*sin(x*.17+1)+.6*sin(x*.9)+.4*sin(x*2.3+.4),[.035,.07,.045],tarde?.34:.27);
 const nz=(x,s)=>sin(x*.011+s)*.5+sin(x*.027+s*2.1)*.28+sin(x*.071+s*.7)*.14+sin(x*.19+s)*.06+sin(x*.47+s*3)*.035;
 fx(-260,-700,700,3,x=>17+7*nz(x,1),[.05,.11,.075],.60);fx(-560,-1300,1300,5,x=>34+17*nz(x*.6,3.2),[.055,.13,.11],.72);fx(-1050,-2300,2300,9,x=>58+34*nz(x*.33,5.1),[.05,.14,.15],.80);
 o.domo(-560,-10,-2500,1080,690,[.012,.105,.215],[0,tarde?.58:.50,0],(t,a)=>1+.05*sin(a*3+1)*t+.03*sin(a*7)*t);
 for(let i=0;i<12;i++){const x=[-520,-355,-262,-120,-28,64,150,268,372,455,590,-640][i],z=[980,1180,900,1290,840,1120,960,1240,870,1330,1050,1210][i];nau(o,x,z,[1.5,1.2,1.75,1.45,1.62,1.3,1.8,1.5,1.36,1.7,1.55,1.4][i]+(i%3===0?PI:0),1.12,.34+(z-840)/490*.24)}
 const emb=a=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 if(!MAL){MAL=malhas();MAL.rosario=contaMalha();MAL.conta=contaPinca()}
 const c={areia:grade(passos(-150,150,x=>.45+max(0,abs(x)-28)*.028),passos(-70,34,z=>.42+max(0,-z-18)*.02)),mar:gradeMar(),obj:{v:new Float32Array(o.v),i:new Uint32Array(o.I),sombra},folhas:new Float32Array([...emb(M.perto),...emb(M.longe)].flat()),folhasPerto:M.perto.length,malhas:MAL,peg:pegadas(tarde,r),NP};
 /* contatos fixos: canoas e batel */
 const oc=[];const ln=(x,z,g,L,R,k)=>{for(let i=-3;i<=3;i++)oc.push(x+sin(g)*i/3.4*L/2,z+cos(g)*i/3.4*L/2,R,k)};CAN.forEach(([x,z,g,L])=>ln(x,z,g,L,.62,.5));c.oc=new Float32Array(oc);
 return{...c,...elenco(tarde,r)}};

/* ---------- pessoas e direção ---------- */
const elenco=(tarde,r)=>{const figs=[],pr=(q,f)=>{f.y=alt(f.x,f.z);f.sem=r();const t=TONS[r()*4|0];f.pele.set(t);if(q){f.corpo='vestido';f.cinto=1;f.pinta=0;f.pele.set([.27,.155,.10]);f.pano.set(PANOS[r()*PANOS.length|0]);f.calca.set([.10+r()*.08,.095+r()*.07,.09+r()*.06]);f.cab=['gorro','barba','cabelo'][r()*3|0];f.cab_.set([.045+r()*.05,.03+r()*.03,.02+r()*.015])}else{f.pinta=1+(r()*4|0);f.osso=r()<.55?1:0}figs.push(f);return f};
 const eu=figura({corpo:'vestido',semCab:1,cinto:1});eu.pano.set([.74,.71,.64]);eu.calca.set([.14,.125,.11]);eu.pele.set([.27,.155,.10]);eu.pinta=0;eu.ros=1;figs.push(eu);
 const rapaz=pr(0,emPe(figura({x:-3.1,z:4.6,giro:.5,esc:.965}),.4));rapaz.osso=1;rapaz.pinta=1;rapaz.pele.set(TONS[0]);
 const velho=pr(0,emPe(figura({x:12.2,z:11.2,giro:-1.6,esc:.955,corpo:'velho'}),1));velho.cab_.set([.135,.13,.122]);velho.pinta=4;velho.osso=0;velho.vis=tarde?0:1;velho.maoD='pinca';
 const G=tarde?[[-9.5,2.2,.9,'s'],[-8.3,1.5,.5,'s'],[-13,-1,.4,'p'],[13.8,-1.2,.2,'a'],[15.2,7.6,-.9,'p'],[24,-3,-.3,'p'],[-20,-8,.6,'p']]:
  [[-5.3,2.9,.62,'p'],[-6.0,2.3,.45,'p'],[-6.9,2.7,.95,'p'],[-9.2,4.0,1.0,'a'],[-3.2,-1.7,.22,'p'],[-2.5,-2.3,.05,'p'],[-.6,-1.3,-.1,'s'],[.35,-1.9,.35,'s'],[1.5,-1.2,-.35,'s'],[5.4,.6,-.45,'p'],[6.1,1.2,-.7,'p'],[8.4,3.2,-.3,'a'],[14.3,7.6,-1.2,'p'],[-12.3,-4.2,.6,'p'],[-13.1,-3.7,.9,'p'],[-18,-9.8,.7,'p'],[10.1,-7.7,-.35,'p'],[9.3,-8.3,.1,'p'],[8.8,-7.4,-.5,'s'],[19.5,-5,-.6,'p'],[-23,-1.5,1.1,'p'],[26,1,-1.1,'p']];
 for(const[x,z,g,p]of G){const f=pr(0,figura({x,z,giro:g,esc:.94+r()*.07}));(p==='s'?sentado:p==='a'?agachado:emPe)(f,r()*6);f.pose=p;if(p==='p'&&r()<.4){p3(f.mE,.10,1.12,.20);p3(f.mD,-.14,1.08,.19);p3(f.cotE,1,-.6,-.3);p3(f.cotD,-1,-.6,-.3)}else if(p==='p'&&r()<.35){p3(f.mD,-.30,1.0,-.02);p3(f.cotD,-1,-.1,-.6)}}
 const homens=figs.slice(3);let mestre=null;
 if(!tarde){mestre=pr(1,emPe(figura({x:2.15,z:13.9,giro:-2.5,esc:1.0}),2));mestre.cab='barba';mestre.pano.set([.15,.12,.12]);p3(mestre.mD,-.16,1.02,.22);p3(mestre.cotD,-1,-.4,-.4);
  for(const[x,z,g]of[[6.6,9.0,-1.5],[7.5,8.2,-1.9]]){const f=pr(1,emPe(figura({x,z,giro:g,esc:1.01}),r()*6));f.cab='gorro';f.pano.set(x<7?[.125,.085,.07]:[.10,.105,.115])}
  for(const[a,b,s]of[[.42,-1.55,0],[-.42,-1.55,0],[.42,-.2,0],[-.42,-.2,0],[.42,1.15,0],[-.42,1.15,0]]){const g=PI+.16,x=4+a*cos(g)+b*sin(g),z=17.2-a*sin(g)+b*cos(g),f=pr(1,remador(figura({x,z,giro:g+PI,esc:.98}),r()*6));f.y=.12;f.barco=1}}
 /* objetivos animados */
 const D={fase:'',t:0,vel:'longe',tv:0};const alvoE=[0,0,0],alvoD=[0,0,0],q=new Float64Array(3),w=new Float64Array(3);
 const S0=[.235,.86,.05],S1=[-.235,.86,.03];
 const anda=(f,x,z,v,dt)=>{const dx=x-f.x,dz=z-f.z,d=hypot(dx,dz);const m=min(1,d/.5);f.anda+=(((d>.06?1:0)*min(1,v/1.1)*(.35+.65*m))-f.anda)*min(1,dt*6);if(d>.03){const s=min(d,v*dt*(.3+.7*m));f.x+=dx/d*s;f.z+=dz/d*s;f.fase+=s/.62*PI*.98;f.giro+=ang(atan2(dx,dz)-f.giro)*min(1,dt*5)}f.y+=(max(alt(f.x,f.z),-.3)-f.y)*min(1,dt*12);return d};
 const vira=(f,x,z,dt,k=3)=>{f.giro+=ang(atan2(x-f.x,z-f.z)-f.giro)*min(1,dt*k)};
 const olha=(f,x,y,z,dt,k=5)=>{const a=ang(atan2(x-f.x,z-f.z)-f.giro),b=-atan2(y-(f.y+1.52*f.esc*(f.quadril<.5?.5:1)),hypot(x-f.x,z-f.z));f.olhaY+=(max(-1.15,min(1.15,a))-f.olhaY)*min(1,dt*k);f.olhaP+=(max(-.5,min(.6,b))-f.olhaP)*min(1,dt*k)};
 /* braço estendido na direção de um ponto distante, a partir do ombro */
 const estende=(f,e,A,ay,k)=>{const cg=cos(f.giro),sg=sin(f.giro),lx=(e?1:-1)*.175*f.esc,ox=f.x+cg*lx,oz=f.z-sg*lx,oy=f.y+1.36*f.esc,dx=A[0]-ox,dy=A[1]*ay-oy,dz=A[2]-oz,l=hypot(dx,dy,dz);paraLocal(f,q,ox+dx/l*.8*f.esc,oy+dy/l*.8*f.esc,oz+dz/l*.8*f.esc);puxa(e?f.mE:f.mD,q,k);const D=e?f.dE:f.dD,P=e?f.polE:f.polD;dir(D,(cg*dx-sg*dz)/l,dy/l,(sg*dx+cg*dz)/l,k);dir(P,0,1,.1,k)};
 const mao=(f,e,x,y,z,k)=>{paraLocal(f,q,x,y,z);puxa(e?f.mE:f.mD,q,k)};
 const dir=(o,x,y,z,k)=>{o[0]+=(x-o[0])*k;o[1]+=(y-o[1])*k;o[2]+=(z-o[2])*k};
 D.vai=n=>{D.fase=n;D.t=0};D.velho=n=>{D.vel=n;D.tv=0};
 /* c: câmera; atualiza todo mundo */
 const anima=(c,T,dt)=>{D.t+=dt;D.tv+=dt;const cx=c.pos[0],cz=c.pos[2],fx=-sin(c.yaw),fz=-cos(c.yaw),lx=fz,lz=-fx;/* l = esquerda do jogador */
  eu.abre=0;eu.x=cx-fx*.13;eu.z=cz-fz*.13;eu.y=c.pos[1]-1.60;eu.giro=c.yaw+PI;eu.vis=1;passo(eu,c.passo||0,c.andando||0);if(!(c.andando>.02)){emPe(eu,0);eu.lado=0;eu.qx=0}
  const toque=D.fase==='toca'?suave(.2,1.3,D.t)*(1-suave(4.6,5.6,D.t)):0;p3(eu.mD,-mist(.245,.17,toque),mist(.86,1.08,toque),mist(.06,.36,toque));p3(eu.mE,.245,.86,.05);resolve(eu,D.S,0);
  /* o rapaz */
  let R=rapaz,px=cx+fx*.82-lx*.40,pz=cz+fz*.82-lz*.40;const k=min(1,dt*6);let livreE=1,livreD=1;const f=D.fase;
  if(f==='vem'){const d=anda(R,px,pz,1.05,dt);if(d<.14)D.vai('toca')}
  else if(f==='toca'){anda(R,px,pz,.5,dt);vira(R,cx,cz,dt,4);const t=D.t;
   if(t>.5&&t<4.1){livreE=0;osso(D.S,0,MD,w);const pu=suave(2.0,2.5,t)*(1-suave(2.8,3.2,t))*.06;mao(R,1,w[0]*.8+eu.x*.2+fx*(.03+pu),w[1]+.075,w[2]*.8+eu.z*.2+fz*(.03+pu),k*.9);dir(R.dE,-.55,-.42,.72,k);dir(R.polE,-.55,.45,.2,k)}
   else if(t>=4.1&&t<7.2){livreD=0;p3(alvoD,-.21,1.08,.25);puxa(R.mD,alvoD,k*.8);livreE=0;p3(alvoE,-.12,1.10,.26);puxa(R.mE,alvoE,k*.8);dir(R.dE,-.9,-.1,.25,k);dir(R.polE,0,.3,1,k)}
   if(t>5&&t<7.6){R.inc=.03+.05*abs(sin(t*9))*(1-suave(6.6,7.6,t))}if(t>8)D.vai('perto')}
  else if(f==='perto'){const d=hypot(R.x-cx,R.z-cz);if(d>2.6||d<.62)D.seg=1;if(D.seg){if(anda(R,cx+fx*1.25-lx*.70,cz+fz*1.25-lz*.70,1.15,dt)<.2)D.seg=0}else{R.anda*=1-min(1,dt*6);vira(R,cx,cz,dt)}}
  else if(f==='aponta'){R.anda*=1-min(1,dt*6);const A=D.alvo;vira(R,mist(cx,A[0],.55),mist(cz,A[2],.55),dt,3);const g=suave(.2,.9,D.t)*(1-suave(3.2,3.9,D.t));if(g>.02){livreD=0;estende(R,0,A,1,k*g);R.maoD='aponta'}if(D.t>4.1){R.maoD='solta';if(D.fila.length){D.alvo=D.fila.shift();D.t=0}else D.vai('perto')}}
  else if(f==='boca'||f==='ouvido'||f==='pescoco'){vira(R,cx,cz,dt);livreD=0;const y=f==='boca'?1.50:f==='ouvido'?1.60:1.42,z=f==='boca'?.17:f==='ouvido'?.05:.14,X=f==='ouvido'?-.15:-.03;p3(alvoD,X,y+(f==='ouvido'?.015*sin(D.t*22):0),z);puxa(R.mD,alvoD,k*.8);if(f==='pescoco'){livreE=0;p3(alvoE,.05,1.42,.14);puxa(R.mE,alvoE,k*.8)}dir(R.dD,.3,1,-.1,k);if(D.t>3.4)D.vai('perto')}
  else if(f==='trilha'){anda(R,-2.5,-16,.9,dt)}
  else{R.anda*=1-min(1,dt*6)}
  if(livreD){R.maoD='solta';puxa(R.mD,S1,k*.55);dir(R.dD,0,0,0,k);dir(R.polD,0,0,0,k);if(hypot(R.dD[0],R.dD[1],R.dD[2])<.03){R.dD.fill(0);R.polD.fill(0)}}if(livreE){puxa(R.mE,S0,k*.55);dir(R.dE,0,0,0,k);dir(R.polE,0,0,0,k);if(hypot(R.dE[0],R.dE[1],R.dE[2])<.03){R.dE.fill(0);R.polE.fill(0)}}
  if(R.anda>.03){passo(R,R.fase,R.anda);if(livreE)R.mE[2]=.05-sin(R.fase)*.16*R.anda;if(livreD)R.mD[2]=.03+sin(R.fase)*.16*R.anda}else{R.quadril=mist(R.quadril,.925,k);p3(R.pE,.13,.082,.03);p3(R.pD,-.11,.082,-.03);R.tor*=1-k;R.lado=.02;R.peE=R.peD=0}
  if(f==='aponta'&&D.t<3.2&&D.alvo)olha(R,D.alvo[0],D.alvo[1],D.alvo[2],dt);else olha(R,cx,c.pos[1],cz,dt);
  /* o velho */
  const O=velho,v=D.vel;if(O.vis){O.maoD='pinca';let sD=1,sE=1;const vx=cx+fx*.70+lx*.02,vz=cz+fz*.70+lz*.02;O.inc=.17;
   if(v==='vem'){const d=anda(O,vx,vz,D.segue>1?1.7:1.12,dt);if(d<.12)D.velho('conta')}
   else if(v==='conta'||v==='conta2'){anda(O,vx,vz,.4,dt);vira(O,cx,cz,dt,4);osso(D.S,0,PEI,w);const g=suave(.4,1.6,D.tv);sD=0;const bx=cx-lx*.0+fx*(.06+.07*g),by=c.pos[1]-.36+.05*g,bz=cz+fz*(.06+.07*g);mao(O,0,bx+fx*.085-lx*.045,by+.055,bz+fz*.085-lz*.045,k*.7*g);dir(O.dD,.25,-.62,.8,k);dir(O.polD,.7,.55,.1,k);O.conta=suave(1.1,1.3,D.tv);olha(O,bx,by,bz,dt,3);if(v==='conta'&&D.tv>5&&D.segue>1)D.velho('monte')}
   else if(v==='monte'){O.conta=0;O.maoE='aponta';sE=0;const A=MONTE;{const ap=atan2(cx-O.x,cz-O.z);let da=ang(atan2(A[0]-O.x,A[2]-O.z)-ap);if(da<0)da+=2*PI;O.giro+=ang(ap+min(da,2.5)*.70-O.giro)*min(1,dt*2.6)}estende(O,1,A,.62,k*suave(.3,1.2,D.tv));olha(O,A[0],300,A[2],dt,3);if(D.tv>4.6)D.velho('conta2')}
   else if(v==='vai'){O.conta=0;const d=anda(O,-26,costa(-26)-.9,1.25,dt);O.olhaY*=1-k;O.olhaP*=1-k;if(d<1)D.velho('longe2')}
   else{O.anda*=1-k;if(v==='longe'){vira(O,cx,cz,dt,1)}O.conta=0}
   if(v!=='monte'){O.maoE='solta';dir(O.dE,0,0,0,k);dir(O.polE,0,0,0,k)}if(sD){puxa(O.mD,S1,k*.5);dir(O.dD,0,0,0,k);dir(O.polD,0,0,0,k)}if(sE)puxa(O.mE,S0,k*.5);
   if(O.anda>.03){passo(O,O.fase,O.anda*.86);if(sE)O.mE[2]=.05-sin(O.fase)*.11*O.anda;if(sD)O.mD[2]=.03+sin(O.fase)*.11*O.anda}else{O.quadril=mist(O.quadril,.918,k);p3(O.pE,.12,.082,.05);p3(O.pD,-.12,.082,-.04);O.tor*=1-k;O.peE=O.peD=0}}
  /* os outros: respiram, olham, voltam ao que faziam */
  for(let i=3;i<figs.length;i++){const h=figs[i],s=h.sem*50,b=sin(T*(.9+h.sem*.4)+s);if(h.barco){h.inc=.32+.05*b;h.y=.12+.045*sin(T*1.05+h.x*.3);continue}h.inc+=((h.pose==='s'?.42:h.pose==='a'?.62:.03)+b*.014-h.inc)*min(1,dt*2);h.tor=.05*sin(T*.21+s);
   const at=sin(T*.13+s*1.7)>-.35;if(at)olha(h,cx,c.pos[1],cz,dt,1.6);else{h.olhaY+=(.5*sin(s+T*.07)-h.olhaY)*min(1,dt);h.olhaP+=(.1-h.olhaP)*min(1,dt)}}};
 return{figs,eu,rapaz,velho,mestre,homens,D,anima}};
export const MONTE=[-560,580,-2500];
export const ALVOS={mar:[-40,0,400],batel:[4,.6,17.2],canoa:[14,.5,3.5],homens:[-1,1,-1.5],monte:[-560,540,-2500]};
