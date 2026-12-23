// C1 · Praia. Dados do lugar: relevo, luz por turno, objetos, mata, pessoas e a direção das cenas.
import {obra,poe} from '../motor/malha.js';
import {figura,malhas,resolve,paraLocal,osso,OSSOS,PEI,ME,MD,AD,OSSO as M_OSSO} from '../motor/figura.js';
import {sorteio,suave,mist} from '../motor/mat.js';
const {sin,cos,PI,exp,abs,hypot,max,min,atan2}=Math;
/* o mesmo relevo do sombreador (COMUM) */
export const costa=x=>12+1.6*sin(x*.045+.6)+.7*sin(x*.11+2.1);
export const alt=(x,z)=>{const s=costa(x)-z;let b;if(s>0)b=2*(1-exp(-s*.035))+suave(26,46,s)*(.75+.45*sin(x*.13)+.25*sin(x*.31+1));else b=s*.055-.0005*s*s;return b+(.05*sin(x*.35+z*.22)+.035*sin(x*.8-z*.55+1.3)+.02*sin(x*1.7+z*1.1))*suave(1,8,abs(s))};
export const INICIO={x:0,z:14.8,yaw:.10,pit:-.10};
export const LIMITE={x0:-34,x1:34,z0:-20,z1:15.4};

/* ---------- luz ---------- */
const LUZ={
 'manhã':{sol:[.50,.86,-.13],cSol:[3.2,3.02,2.70],zen:[.62,1.22,1.20],hor:[2.15,2.30,2.20],kz:3.0,som:[.52,.72,.80],reb:[.74,.66,.55],nev:[.0046,.03,6],brilho:[.10,.45],nuv:[.46,.75],ag1:[.34,.74,.70],ag2:[.055,.33,.37],exp:.50,sat:1.12,blo:.12},
 'tarde':{sol:[-.42,.44,-.79],cSol:[3.3,2.75,1.75],zen:[.34,.62,.50],hor:[1.02,1.20,.80],kz:2.6,som:[.36,.52,.44],reb:[.46,.44,.28],nev:[.0098,.022,4],brilho:[.22,.8],nuv:[.44,.6],ag1:[.32,.62,.50],ag2:[.06,.27,.25],exp:.56,sat:1.10,blo:.14},
 'fim de tarde':{sol:[-.50,.16,-.85],cSol:[3.3,1.02,.36],zen:[.25,.085,.095],hor:[1.08,.28,.13],kz:2.2,som:[.30,.125,.135],reb:[.31,.125,.085],nev:[.0110,.02,4],brilho:[.30,1.1],nuv:[.42,.7],ag1:[.52,.22,.15],ag2:[.12,.05,.06],exp:.62,sat:1.05,blo:.16}};
export const ilumina=(e,turno)=>{const L=LUZ[turno]||LUZ.tarde,G=e.G,I=e.IND,n=hypot(...L.sol),p=(o,v,w)=>{G[o]=v[0];G[o+1]=v[1];G[o+2]=v[2];if(w!==undefined)G[o+3]=w};
 p(I.SOL,L.sol.map(c=>c/n));p(I.CSOL,L.cSol);p(I.CZEN,L.zen);p(I.CHOR,L.hor,L.kz);p(I.CSOM,L.som);p(I.CREB,L.reb);p(I.NEV,L.nev);p(I.AG1,L.ag1);p(I.AG2,L.ag2);G[I.PAR+2]=turno==='manhã'?0:1;G[I.AG2+3]=turno==='manhã'?.95:.98;G[I.POS]=L.exp;G[I.POS+1]=L.sat;G[I.POS+2]=L.blo;p(I.EXT,[L.brilho[0],L.brilho[1],L.nuv[0]],L.nuv[1])};

/* ---------- objetos ---------- */
export const CAN=[[9.2,6.2,.95,8.4,1,1.3],[13.4,1.4,.62,9.2,0,2.7],[20.5,4.2,1.10,7.6,0,4.1]];
/* tronco escavado: parede grossa, borda trabalhada a fogo e a pedra, afundada na areia que a segura. queima: a proa, do lado da terra */
const canoa=(o,x,z,g,L,queima,semente)=>{const y=alt(x,z),W=.40,xf=poe(x,y-.06,z,g,1,.018,.03*sin(semente)),br=u=>queima?suave(-.60,-.82,u):0;
 const larg=u=>W*Math.pow(max(0,1-Math.pow(abs(u),3.4)),.62)*(1+.035*sin(u*7+semente))+.03,topo=u=>.48+.24*Math.pow(abs(u),4)+.016*sin(u*11+semente)+.010*sin(u*27+semente*3)-br(u)*(.030+.016*sin(u*31)+.010*sin(u*67)),quil=u=>.015+.05*u*u+.46*Math.pow(abs(u),7);
 const cor=(i,X,Y,Z)=>{let c=[.235,.145,.085];const q=semente%1*.2,dx=X-x,dz=Z-z,u=(dx*sin(g)+dz*cos(g))/(L/2),v=1+.10*sin(u*13+semente*2)*sin(Y*9);c=[c[0]*(1+q)*v,c[1]*(1+q*.8)*v,c[2]*v];if(queima){const w=u+.07*sin(Y*17+X*3)+.035*sin(Y*41+Z*9),k=suave(-.50,-.60,w),cz=suave(-.46,-.52,w)*(1-k);c=c.map((a,j)=>mist(mist(a,[.20,.185,.17][j],cz*.6),[.013,.012,.013][j],k))}return c};
 o.casco(L,larg,topo,quil,.072,76,16,cor,[1,0,0],xf,1.9)};
const arco=(o,x,z,g,L,flechas,r)=>{const xf=(a,b,c,t)=>{const X=x+a*cos(g)+c*sin(g),Z=z-a*sin(g)+c*cos(g);t[0]=X;t[1]=alt(X,Z)+b;t[2]=Z},n=18,p=[];for(let i=0;i<=n;i++){const u=i/n*2-1;p.push([.17*(1-u*u)-.03+.05*Math.pow(abs(u),6),.022,u*L/2])}
 o.tubo(p,u=>.0135*(1-.55*Math.pow(abs(u*2-1),3)),6,[.10,.055,.032],[.6,0,0],xf);o.tubo([[p[0][0],.02,-L/2],[p[0][0]-.004,.012,0],[p[n][0],.02,L/2]],.0035,4,[.45,.38,.26],[.2,0,0],xf);
 for(let k=0;k<flechas;k++){const d=-.12-.07*k+r()*.03,a=(r()-.5)*.12,q=[];for(let i=0;i<=3;i++){const u=i/3-.5;q.push([d+a*u,.014,u*1.45])}o.tubo(q,.0055,4,[.42,.33,.2],[.4,0,0],xf);o.tubo([[d-a*.46,.016,-.70],[d-a*.40,.017,-.58]],t=>.016-.006*t,4,[.30,.06,.04],[.5,0,0],xf)}};
const batel=(o,x,z,g,y=-.12)=>{const xf=poe(x,y,z,g,1,-.012,0),W=.92,L=7.4,larg=u=>W*Math.pow(max(0,1-Math.pow(abs(u),u>0?2.4:4.5)),.72)*(u<-.9?.94:1)+.02,topo=u=>.74+.26*u*u*(u>0?1.25:.7),quil=u=>.04+.30*Math.pow(max(0,u),4);
 o.casco(L,larg,topo,quil,.05,30,12,[.20,.135,.085],[.8,0,1],xf,1.6);for(let i=0;i<4;i++)o.caixa(0,.50,-2.4+i*1.35,1.62,.05,.24,[.24,.165,.105],[.8,0,0],xf);
 for(let i=0;i<9;i++){const u=-.8+i*.2,w=larg(u)-.05,p=[];for(let j=0;j<=8;j++){const f=(j/8-.5)*PI,s=sin(f),c=cos(f);p.push([(s<0?-1:1)*w*Math.pow(abs(s),1/1.6)*.985,topo(u)-(topo(u)-quil(u)-.075)*Math.pow(c,1/1.6),u*L/2])}o.tubo(p,.022,4,[.16,.105,.065],[.6,0,0],xf)}
 for(const[s,zz,t]of[[1,-1.7,.1],[1,-.35,.16],[1,1,.05],[-1,-1.7,-.05],[-1,-.35,.1],[-1,1,.14]])o.tubo([[s*.25,.98,zz-.1],[s*.95,.80,zz+t],[s*3.05,.24,zz+t*2.6]],.024,5,[.33,.25,.165],[.5,0,0],xf),o.tubo([[s*2.7,.30,zz+t*2.3],[s*2.85,.27,zz+t*2.45],[s*3.1,.235,zz+t*2.7],[s*3.35,.21,zz+t*2.95],[s*3.5,.20,zz+t*3.1]],u=>.028+.045*sin(min(1,u*1.5)*PI*.62),6,[.33,.25,.165],[.5,0,0],xf)};
const nau=(o,x,z,g,e,b)=>{const xf=poe(x,.0,z,g,e),M=[.0,b,0],c=[.075,.055,.05],v=[.62,.56,.47],L=26;
 o.casco(L,u=>4.1*Math.pow(max(0,1-Math.pow(abs(u),u>0?2.6:5)),.6)+.05,u=>3.1+(u<-.35?3.3*suave(-.35,-.55,u):0)+(u>.42?2.5*suave(.42,.62,u):0)+1.1*u*u,u=>-1.6+2.4*Math.pow(max(0,u),5),.3,26,8,c,M,xf,1.7);
 o.tubo([[0,6.4,12],[0,8.6,18.5]],.22,4,c,M,xf);
 const mastro=(zz,h,vg)=>{o.tubo([[0,2,zz],[0,h,zz]],u=>.34-.2*u,5,c,M,xf);o.solda([-1.1,h*.74,zz,1.1,h*.74,zz,1.1,h*.74+1.1,zz,-1.1,h*.74+1.1,zz],[0,1,2,0,2,3],c,M,xf);for(const[y,w]of vg){const p=[];for(let i=0;i<=10;i++){const u=i/10*2-1;p.push([u*w,y+.16*sin(i*2.1),zz+.35])}o.tubo(p,u=>.30+.34*Math.pow(sin(u*PI),.5)+.08*sin(u*22),6,v,M,xf)}
  for(const s of[-1,1])for(const k of[-1.2,0,1.2])o.solda([0,h*.76,zz,s*3.7,3,zz+k,s*3.7,3,zz+k+.22],[0,1,2],c,M,xf)};
 mastro(1.2,25,[[17.5,7.4],[23,4]]);mastro(8.2,19.5,[[13.5,5.4],[17.8,3]]);mastro(-8.4,16.5,[[12.6,3.8]])};

/* boca da trilha: um vão na mata, à esquerda do monte */
const TRI=z=>-9.5+(z+30)*.16;
/* Mata Atlântica do sul da Bahia: restinga podada pelo vento, dossel alto e desigual, emergentes de tronco claro,
   juçaras, embaúbas prateadas, cipós e bromélias. Sem coqueiro, que só chega depois de 1500.
   folhagem: centro 3, raio, centro da árvore 3, tom + semente + 10×espécie (0 folhosa, 1 embaúba, 2 juçara, 3 bromélia, 4 quaresmeira) */
const janela=x=>Math.exp(-Math.pow((x+18)/27,4)),teto=x=>(1-.45*janela(x))*(1+.13*sin(x*.11+1)+.09*sin(x*.31+2));
const mata=(r)=>{const perto=[],longe=[],tr=[],cip=[],juc=[];const cod=(tom,e=0)=>(tom%1)*.98+Math.floor(r()*9)+10*e,chao=(x,z)=>alt(x,max(z,-68)),livre=(x,z,R)=>abs(x-TRI(z))>3.1+R*.5;
 const folha=(x,y,z,w,cx,cy,cz,c)=>(z>-34?perto:longe).push([x,y,z,w,cx,cy,cz,c]);
 /* copa em andares: três a cinco abas achatadas, cada uma com a face de cima cheia e a de baixo na sombra */
 const arv=(x,z,H,R,n,tom,o={})=>{if(!livre(x,z,R))return;const y=chao(x,z),abas=(R>3?5:R>2.2?4:3)+(o.clara?0:1),a0=r()*6.28;tr.push([x,y,z,H,R,o.clara||0]);for(let l=0;l<abas;l++){const a=a0+l*2.4,d=l?R*((o.clara?.28:.34)+(o.clara?.15:.22)*r()):0,X=x+cos(a)*d,Z=z+sin(a)*d*.8,Y=y+H-R*(l?.34+(o.clara?.45:.95)*r():.22),q=R*(l?.52+.16*r():.60),m=Math.ceil(n/abas),t2=tom+(r()-.5)*.16;
   for(let i=0;i<m;i++){const b=r()*6.283,k=Math.sqrt(r()),u=1-k*k*1.5;folha(X+cos(b)*q*k*1.08,Y+u*q*(o.clara?.50:.68),Z+sin(b)*q*k*.95,(.54+.48*r())*(o.clara?1.42:R>3?1.18:1.04),x,Y-q*.35,z,cod(max(.02,t2+.10*u+r()*.14),o.e||0))}}
  /* muralha de trepadeiras que desce da copa até a restinga */
  if(!o.clara&&z>-53.5&&r()<.46){const X=x+(r()-.5)*R,n2=4+r()*3|0;for(let i=0;i<n2;i++){const t=(i+r()*.6)/n2;folha(X+(r()-.5)*1.1,y+1.2+(H-R-.6)*t,z+R*.5+.3*r(),.50+.30*r(),x,y+(H-R)*t,z-1.4,cod(.02+r()*.32))}}};
 const passo=(x0,dx,f)=>{for(let x=-x0;x<x0;x+=dx*(.75+.5*r())*(1+max(0,abs(x)-70)*.012))f(x)};
 /* restinga: moitas baixas e densas, que sobem de costas para o mar */
 passo(96,1.9,x=>{const z=costa(x)-38-r()*3,y=chao(x,z);if(!livre(x,z,.8))return;for(let i=0;i<4;i++)perto.push([x+r()*1.7,y+.2+.95*r()*(i>1?1.3:.5),z-r()*1.3,.46+.38*r(),x,y-.4,z,cod(.30+r()*.45)])});
 passo(112,2.3,x=>{const z=costa(x)-42.5-r()*2.5,y=chao(x,z),h=1.5+1.9*r();if(!livre(x,z,1.2))return;for(let i=0;i<5;i++)folha(x+(r()-.5)*2.6,y+h*(.35+.65*r()),z+(r()-.5)*1.6,.58+.42*r(),x,y,z-.6,cod(.10+r()*.45))});
 /* três ordens de dossel; diante do monte ele baixa e o cimo aparece */
 passo(150,3.9,x=>{const R=1.8+.9*r();arv(x,costa(x)-47-r()*3,(6.0+3.4*r())*teto(x)+.5,R,14,.10+.55*r())});
 passo(158,4.4,x=>{const R=2.3+1.2*r();arv(x,costa(x)-54-r()*4,(9.0+4.4*r())*teto(x),R,14,.05+.55*r(),{e:r()<.055?4:0})});
 passo(172,5.4,x=>arv(x,costa(x)-62-r()*4,(12.2+4*r())*teto(x),2.9+1.3*r(),13,r()*.45));
 /* emergentes: fuste claro e reto, copa em guarda-sol acima das outras */
 for(const[x,z,H,R]of[[-63,-50,19.5,4.6],[-49,-58,21,4.2],[14,-52,16.2,3.7],[27,-49,20.4,4.7],[41,-57,18.2,4.1],[56,-51,22,5],[-82,-55,20,4.6],[78,-54,19.5,4.6],[101,-55,21,4.9],[-104,-54,21,4.8],[124,-56,20,4.8],[-128,-56,20,4.8],[-37,-46,10.8,3.0],[4.5,-48,10.4,2.8]])arv(x,z,H,R,29,.08+.3*r(),{clara:1});
 /* juçara: palmito esguio, capitel verde, palmas arqueadas */
 for(const[x,z,H]of[[-31,-41,8.6],[-28.6,-42.4,10.2],[-15.2,-39.6,7.6],[-4.4,-40.4,8.0],[-2.2,-42,9.6],[8.6,-40.8,9.4],[11,-42.6,12.4],[21.5,-41.4,11.4],[23.8,-42.6,14.4],[33,-41.8,12.4],[36,-43,16.2],[47,-42.4,13.2],[49.8,-43,16.4],[63,-43,15.2],[70,-43.4,17],[88,-43.8,16],[-43,-42,12.6],[-45.8,-43,15.6],[-55,-42.4,13.4],[-58,-43.4,16.8],[-70,-43.4,15.6],[-74,-44,17.4],[-92,-44,16.6],[17,-52,18.4],[45,-54,20.4],[-53,-55,20.6]]){const X=x+r()-.5,Z=z+r()*1.2;if(!livre(X,Z,.4))continue;const y=chao(X,Z),l=(r()-.5)*1.1;juc.push([X,y,Z,H,l]);for(let i=0;i<2;i++)(z>-44?perto:longe).push([X+l,y+H,Z,2.35+.45*r(),X+l,y+H-.6,Z,cod(.25+.4*r(),2)])}
 /* embaúba: candelabro ralo, folha grande de avesso prateado, sempre na beira */
 for(const[x,z,H]of[[-24.5,-41,7.6],[1.5,-40.6,7.0],[15.4,-41.6,8.8],[28.6,-42,9.8],[42,-42.8,10],[57,-44,10.8],[-39,-41.6,9.2],[-50,-43.4,10.4],[-66,-44,10.6],[80,-46,11]]){if(!livre(x,z,1.2))continue;const y=chao(x,z);juc.push([x,y,z,H*.80,.2,1]);for(let i=0;i<6;i++){const a=i*2.4+x,q=i?1.0+.5*r():0,h=i?H*(.74+.17*r()):H;folha(x+.2+cos(a)*q,y+h,z+sin(a)*q,.74+.16*r(),x+.2,y+h-.8,z,cod(.3+.5*r(),1));if(i)juc.push([x+.2*h/H,y+H*(.50+.045*i),z,0,0,2,x+.2+cos(a)*q,y+h-.12,z+sin(a)*q])}}
 /* cipós entre os fustes da frente e bromélias nas forquilhas */
 for(let i=0;i<34;i++){const x=-58+116*r(),z=costa(x)-43.6-r()*2.2,y=chao(x,z);if(!livre(x,z,.5))continue;const h=(5.2+4*r())*teto(x),q=[],d=(r()-.5)*4.4,b=r()<.55?0:h*(.5+.4*r());for(let k=0;k<=8;k++){const t=k/8;q.push([x+d*t+.12*sin(t*9+i),y+(b?h+(b-h)*t-1.9*sin(t*PI):h*(1-t)+.5*t),z+.15*sin(t*5+i)])}cip.push(q)}
 for(const[x,y,z,H]of tr)if(z>-53&&abs(x)<62&&r()<.62)folha(x+.12,y+H*(.40+.26*r()),z+.22,.40+.16*r(),x,y,z-1,cod(r(),3));
 /* folhagem que fecha a boca da trilha em arco */
 for(let i=0;i<46;i++){const u=i/45*2-1,a=(u*.5+.5)*PI,z=-37.2-r()*2.4,X=TRI(z)-cos(a)*(2.75+.9*r()),h=.2+3.9*Math.pow(sin(a),.55)+.9*r();perto.push([X,alt(X,z)+h,z,.50+.38*r(),TRI(z),alt(X,z)+1,z,cod(.06+r()*.40)])}
 for(let i=0;i<14;i++){const l=i%2?1:-1,z=-37-r()*1.6,X=TRI(z)+l*(2.35+.8*r());perto.push([X,alt(X,z)+.25+1.7*r()*r(),z,.36+.24*r(),TRI(z),alt(X,z)+1,z,cod(.12+r()*.40)])}
 /* rasteiras na duna: poucas manchas, baixas */
 for(let i=0;i<46;i++){const x=(r()-.5)*96,s=27+r()*9,z=costa(x)-s,n=3+r()*5|0;for(let k=0;k<n;k++){const X=x+(r()-.5)*3.4,Z=z+(r()-.5)*2;if(abs(X-TRI(Z))<1.5)continue;perto.push([X,alt(X,Z)-.01,Z,.34+.34*r(),x,alt(x,z)-1.2,z,-((.35+r()*.5)%1*.98+Math.floor(r()*9))])}}
 return{perto,longe,tr,cip,juc}};

const grade=(xs,zs)=>{const v=new Float32Array(xs.length*zs.length*2),i=new Uint32Array((xs.length-1)*(zs.length-1)*6);let k=0;for(const z of zs)for(const x of xs){v[k++]=x;v[k++]=z}k=0;const n=xs.length;for(let a=0;a<zs.length-1;a++)for(let b=0;b<n-1;b++){const q=a*n+b;i[k++]=q;i[k++]=q+n;i[k++]=q+1;i[k++]=q+1;i[k++]=q+n;i[k++]=q+n+1}return{v,i}};
const passos=(a,b,f)=>{const o=[a];while(o[o.length-1]<b)o.push(o[o.length-1]+f(o[o.length-1]));return o};
/* grade do mar: abre em leque até o horizonte */
const gradeMar=()=>{const N=150,ds=[-9];while(ds[ds.length-1]<9000){const d=ds[ds.length-1];ds.push(d+(d<14?.34:.34+(d-14)*.055))}const v=new Float32Array((N+1)*ds.length*2),i=new Uint32Array(N*(ds.length-1)*6);let k=0;for(const d of ds)for(let a=0;a<=N;a++){const u=a/N*2-1,w=u*(.35+.65*abs(u));v[k++]=w*(150+max(0,d)*1.9);v[k++]=d}k=0;const n=N+1;for(let a=0;a<ds.length-1;a++)for(let b=0;b<N;b++){const q=a*n+b;i[k++]=q;i[k++]=q+n;i[k++]=q+1;i[k++]=q+1;i[k++]=q+n;i[k++]=q+n+1}return{v,i}};

/* ---------- pegadas ---------- */
const NP=2048;const pegadas=(tarde,r)=>{const d=new Uint8Array(NP*NP),px=NP/40;const pe=(x,z,g,bota)=>{const c=cos(g),s=sin(g),R=.2*px|0,X=(x+20)*px|0,Z=(z+20)*px|0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const a=i/px/.86,b=j/px/.86,u=a*c-b*s,w=a*s+b*c;/* w ao longo do pé */
   const pl=hypot(u/.047,(w-.055)/.075),ca=hypot(u/.036,(w+.085)/.048);let h=bota?max(1.15-max(abs(u)/(w>.0?.052:.042),abs(w)/.15),0)*4:max(0,1.25-min(pl,ca,hypot(u/.026,w/.09)))*3;if(!bota)for(let t=0;t<5;t++)h=max(h,(1.3-hypot(u-(-.036+t*.018),w-(.142-abs(t-1)*.007))/.0125)*2);
   const q=(Z+j)*NP+X+i;if(q>=0&&q<d.length&&X+i>=0&&X+i<NP)d[q]=max(d[q],min(200,max(0,h)*150))}};
 const trilha=(x0,z0,x1,z1,bota)=>{const L=hypot(x1-x0,z1-z0),n=L/.58|0,g=atan2(x1-x0,z1-z0),bx=(r()-.5)*1.5;for(let i=0;i<n;i++){const t=i/n,w=sin(t*PI)*bx,s=i&1?.085:-.085,x=mist(x0,x1,t)+cos(g)*(s+w)+(r()-.5)*.05,z=mist(z0,z1,t)-sin(g)*(s+w)+(r()-.5)*.05;if(abs(x)<19.6&&abs(z)<19.6)pe(x,z,g+(i&1?.12:-.12)+(r()-.5)*.07,bota)}};
 for(let i=0;i<(tarde?26:20);i++){const x=(r()-.5)*36,z=-14+r()*24;trilha(x,z,x+(r()-.5)*16,min(costa(x)-.4,z+(r()-.4)*14),0)}
 for(let i=0;i<(tarde?16:3);i++){const x=1+(r()-.5)*(tarde?16:5);trilha(x,costa(x)-.1,x+(r()-.5)*9,costa(x)-2-r()*9,1)}
 /* o sulco de cada casco arrastado, da água até onde parou */
 for(const[x0,z0,g,L]of CAN){let x=x0+sin(g)*L*.30,z=z0+cos(g)*L*.30,a=g;for(let k=0;k<700&&z<costa(x)+.2;k++){a+=(.25-a)*.004;x+=sin(a)*.018;z+=cos(a)*.018;for(let w=-.24;w<=.24;w+=.012){const X=(x+cos(a)*w+20)*px|0,Z=(z-sin(a)*w+20)*px|0;if(X<0||Z<0||X>=NP||Z>=NP)continue;const h=70*max(0,1-Math.pow(abs(w)/.22,3))*(.8+.2*sin(k*.21+w*20));d[Z*NP+X]=max(d[Z*NP+X],h)}}}
 return d};

/* ---------- poses ---------- */
const p3=(o,x,y,z)=>{o[0]=x;o[1]=y;o[2]=z};const PISO=-.018;/* o pé afunda um dedo na areia */
const emPe=(f,v=0)=>{const w=sin(v*3);f.quadril=.918-.012*abs(w);f.qx=.045*w;f.lado=.10*w;f.inc=.02;p3(f.mE,.235,.86,.05+.04*sin(v*5));p3(f.mD,-.235,.86,.03+.05*cos(v*4));p3(f.pE,.105+(w<0?.075:0),.082,w<0?.11:-.02);p3(f.pD,-.105-(w>0?.075:0),.082,w>0?.11:-.02);f.abre=.12;return f};
const sentado=(f,v=0)=>{f.quadril=.115;f.inc=.42;f.incP=-.12;p3(f.pE,.15,.082,.50);p3(f.pD,-.13-.04*sin(v),.082,.44+.05*cos(v));p3(f.joeE,.10,1,.25);p3(f.joeD,-.10,1,.25);p3(f.cotE,1,-.3,-.1);p3(f.cotD,-1,-.3,-.1);
 const k=v*7%3|0;if(k===0){p3(f.mE,.05,.40,.47);p3(f.mD,-.02,.43,.46)}
 else if(k===1){f.inc=.10;f.incP=-.30;p3(f.pE,.16,.082,.78);p3(f.mE,.30,.05,-.24);p3(f.mD,-.13,.50,.42);p3(f.cotE,.5,.1,-1);f.dE[0]=.3;f.dE[1]=-.6;f.dE[2]=-.7}
 else{f.inc=.34;p3(f.pD,-.05,.082,.33);p3(f.joeD,-1,.35,.5);p3(f.mE,.13,.47,.44);p3(f.mD,-.24,.20,.30)}
 return f};
/* de pé: o que as mãos fazem distingue cada um */
const gestos=[f=>{},f=>{p3(f.mE,.225,.985,.02);p3(f.cotE,1,0,-.35)},f=>{p3(f.mE,-.085,1.17,.165);p3(f.mD,.075,1.215,.15);p3(f.cotE,1,-.7,.15);p3(f.cotD,-1,-.7,.15)},
 f=>{p3(f.mD,-.115,1.525,.165);p3(f.cotD,-1,.15,.1);p3(f.dD,.95,.25,-.1);p3(f.polD,0,-.2,-1)},f=>{p3(f.mE,.045,.985,-.155);p3(f.mD,-.04,1.005,-.165);p3(f.cotE,1,-.1,-.6);p3(f.cotD,-1,-.1,-.6)},
 f=>{p3(f.mE,.085,1.455,-.10);p3(f.cotE,1,.75,.1);p3(f.dE,-.8,-.25,-.4)},f=>{p3(f.mD,-.34,1.16,.40);p3(f.cotD,-.7,-.9,-.2);p3(f.dD,-.35,.10,.95);f.maoD='aponta'},f=>{p3(f.mD,-.215,.97,-.03);p3(f.cotD,-1,0,-.5);p3(f.mE,.20,.90,.13)}];
const agachado=(f,v=0)=>{f.quadril=.30;f.qz=-.13;f.inc=.62;f.incP=.1;p3(f.pE,.15,.082,.05);p3(f.pD,-.15,.082,.02);p3(f.joeE,.5,.55,1);p3(f.joeD,-.5,.55,1);p3(f.mE,.16,.40,.36+.03*sin(v));p3(f.mD,-.12,.36,.40);p3(f.cotE,.8,-.6,-.1);p3(f.cotD,-.8,-.6,-.1);return f};
const remador=(f,v=0)=>{f.quadril=.30;f.qz=-.12;f.inc=.30+.12*sin(v);p3(f.pE,.14,.082,.46);p3(f.pD,-.14,.082,.46);p3(f.joeE,.05,1,.3);p3(f.joeD,-.05,1,.3);p3(f.mE,.10,.62,.36);p3(f.mD,-.12,.64,.36);p3(f.cotE,1,-.4,-.4);p3(f.cotD,-1,-.4,-.4);return f};
/* passo: fase em radianos, amplitude 0..1 */
const passo=(f,a,k)=>{const s=sin(a),c=cos(a),S=.30*k;f.quadril=mist(f.quadril,.915+.012*cos(a*2)*k,.5);p3(f.pE,.095,.082+max(0,c)*.11*k,s*S);p3(f.pD,-.095,.082+max(0,-c)*.11*k,-s*S);f.peE=max(0,-s)*.35*k*(c>0?1:.4);f.peD=max(0,s)*.35*k*(c<0?1:.4);f.tor=-s*.10*k;f.lado=c*.02*k};
const puxa=(o,a,k)=>{for(let i=0;i<3;i++)o[i]+=(a[i]-o[i])*k};
const ang=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};

/* ---------- lugar ---------- */
const TONS=[[.300,.158,.096],[.250,.126,.074],[.345,.190,.118],[.275,.146,.090],[.315,.176,.112]];
const PANOS=[[.30,.25,.185],[.20,.17,.15],[.34,.31,.26],[.165,.12,.10],[.26,.17,.115],[.22,.235,.22]];
let MAL=null;
const contaMalha=()=>{const p=[],n=[],i=[],mat=[],b=[],w=[];const esf=(x,y,z,r)=>{const o=p.length/3,A=7,B=5;for(let j=0;j<=B;j++)for(let a=0;a<=A;a++){const t=j/B*PI,f=a/A*2*PI,X=sin(t)*cos(f),Y=cos(t),Z=sin(t)*sin(f);p.push(x+X*r,y+Y*r,z+Z*r);n.push(X,Y,Z);mat.push(M_OSSO);b.push(PEI,PEI);w.push(1)}for(let j=0;j<B;j++)for(let a=0;a<A;a++){const q=o+j*(A+1)+a;i.push(q,q+1,q+A+1,q+1,q+A+2,q+A+1)}};
 for(let k=0;k<46;k++){const t=k/46*2*PI,x=.088*sin(t),c=-cos(t),y=1.30-.125*cos(t)*-1*0+(c<0?1.415-.0:1.415)-1.30;const d=(1-cos(t))/2;/* d=0 na nuca, 1 no peito */const Y=1.452-.235*Math.pow(d,1.35),Z=-.085+.225*Math.pow(d,.8);esf(x*(1-.25*d*d),Y,Z+.012,.0072)}
 for(let k=0;k<4;k++)esf(0,1.205-k*.016,.158,.0068);return{p,n,i,mat,b,w}};
const contaPinca=ramal=>{const m={p:[],n:[],i:[],mat:[],b:[],w:[]},bola=(x,y,z,R,A,B)=>{const o=m.p.length/3;for(let j=0;j<=B;j++)for(let a=0;a<=A;a++){const t=j/B*PI,f=a/A*2*PI,X=sin(t)*cos(f),Y=cos(t),Z=sin(t)*sin(f);m.p.push(x+X*R,y+Y*R,z+Z*R);m.n.push(X,Y,Z);m.mat.push(M_OSSO);m.b.push(MD,MD);m.w.push(1)}for(let j=0;j<B;j++)for(let a=0;a<A;a++){const q=o+j*(A+1)+a;m.i.push(q,q+1,q+A+1,q+1,q+A+2,q+A+1)}};
 const C=[.056,-.106,.037];if(!ramal)bola(...C,.0135,12,8);else for(const s of[1,-1])for(let k=1;k<46;k++){const t=k/46;bola(C[0]+.50*t,C[1]+.010+.19*sin(t*PI)*(1-.35*t)+.06*t,C[2]+s*(.010+.085*t),.0055,7,5)}return m};
const ARMAS=[[6.7,9.3,-1.5],[7.7,8.5,-1.9]];
export const monta=(turno)=>{const r=sorteio(1500),o=obra(),tarde=turno!=='manhã';
 CAN.forEach(([x,z,g,L,q,s])=>canoa(o,x,z,g,L,q,s));
 for(const[x,z,g,n]of[[-6.9,5.2,.35,3],[-6.55,5.0,.62,2],[-6.3,5.5,.18,0],[-5.5,4.6,1.05,2],[-5.1,4.9,.80,0],[-3.9,3.7,-.25,3],[-3.55,3.95,.10,0]])arco(o,x+(r()-.5)*.1,z+(r()-.5)*.1,g,1.76+r()*.26,n,r);
 for(const[x,z,g,n]of[[7.9,7.2,-.5,2],[8.25,7.0,-.72,0],[8.7,7.5,-.2,2]])arco(o,x,z,g,1.8+r()*.2,n,r);
 const M=mata(r);for(const[x,y,z,H,R,cl]of M.tr)if(z>-52||cl){const q=[],l=(r()-.5)*(cl?.7:1.5);for(let i=0;i<=4;i++){const t=i/4;q.push([x+l*t*t,y-.2+(H-R*.5)*t,z+(r()-.5)*.12])}const g=.8+.4*r();o.tubo(q,u=>(cl?.30:.10+.012*H)*(1.25-.75*u),5,(cl?[.34,.31,.26]:[.21,.185,.145]).map(c=>c*g),[.9,0,0]);if(z>-53)for(let k=0;k<3;k++){const a=k*2.1+x,h=H-R*(.7+.35*k);o.tubo([[x+l*.4,y+h-1.0,z],[x+cos(a)*R*.28,y+h-.35,z+sin(a)*R*.24],[x+cos(a)*R*.6,y+h+.25,z+sin(a)*R*.5]],u=>.085-.05*u,4,[.20,.175,.14],[.9,0,0])}}
 for(const q of M.cip)o.tubo(q,.042,3,[.105,.085,.055],[.4,0,0]);
 for(const[x,y,z,H,l,k,X,Y,Z]of M.juc)if(k===2)o.tubo([[x,y,z],[(x+X)/2,(y+Y)/2-.12,(z+Z)/2],[X,Y,Z]],.055,4,[.40,.38,.33],[.6,0,0]);else{const q=[];for(let i=0;i<=5;i++){const t=i/5;q.push([x+l*t*t,y-.2+(H-(k?0:.95))*t,z])}o.tubo(q,k?.115:.078,5,k?[.44,.42,.37]:[.33,.30,.25],[.7,0,0]);if(!k)o.tubo([[x+l*.86,y+H-1.25,z],[x+l*.93,y+H-.6,z],[x+l,y+H,z]],u=>.105-.035*u,5,[.13,.26,.085],[.3,0,0])}
 /* chuços dos dois homens de armas */
 if(!tarde)for(const[x,z,g]of ARMAS){const X=x+cos(g)*-.255+sin(g)*.242,Z=z-sin(g)*-.255+cos(g)*.242,y=alt(X,Z);o.tubo([[X,y-.05,Z],[X+.03,y+1.95,Z+.02]],.0155,6,[.20,.14,.09],[.5,0,0]);o.tubo([[X+.03,y+1.93,Z+.02],[X+.031,y+2.0,Z+.02],[X+.034,y+2.24,Z+.022]],u=>u<.1?.017:.026*(1-u)+.002,5,[.20,.21,.22],[.2,0,0])}
 if(!tarde)batel(o,4.0,17.2,PI+.16);const sombra=o.I.length;
 if(tarde)batel(o,60,330,.4,-.1);
 /* fundos: sub-bosque escuro, matas distantes, serra e o monte */
 const fx=(z,x0,x1,dx,f,cor,b)=>{const p=[];for(let x=x0;x<=x1;x+=dx)p.push([x,-2,f(x),z]);o.faixa(p,cor,[0,b,0])};
 fx(-46.5,-160,160,.9,x=>alt(x,-46)+6.1*teto(x)+.5*sin(x*.4)+.4*sin(x*1.3+2)+.3*sin(x*2.9),[.018,.038,.028],tarde?.16:.05);fx(-58,-176,176,1.1,x=>alt(x,-58)+10.6*teto(x)+.6*sin(x*.5)+.4*sin(x*1.7),[.022,.046,.032],tarde?.18:.08);
 /* boca da trilha: um vão escuro, em arco, no fim da faixa pisada */
 {const c=TRI(-41),p=[],y=alt(c,-41),h=x=>max(0,3.5*Math.pow(max(0,1-Math.pow(abs(x)/2.9,3)),.5)+.25*sin(x*3.1)+.18*sin(x*7.3+1));for(let x=-2.9;x<=2.91;x+=.29)p.push([c+x+.18*sin(x*5),y-1,y+h(x),-41]);o.faixa(p,[.016,.032,.025],[0,tarde?.14:.05,0]);
  /* o chão pisado entra na sombra */const q=[];for(let k=0;k<=8;k++){const z=-34.5-k*.8,X=TRI(z),w=1.15-.05*k;q.push(X-w,alt(X,z)+.05,z,X+w,alt(X,z)+.05,z)}const ii=[];for(let k=0;k<8;k++){const a=k*2;ii.push(a,a+1,a+2,a+1,a+3,a+2)}o.solda(q,ii,(i)=>{const f=1-.80*(i>>1)/8;return[.36*f,.29*f,.20*f]},[.9,0,0])}
 fx(-70,-520,520,1.6,x=>3+11.4*teto(x)+1.1*sin(x*.17+1)+.6*sin(x*.9)+.4*sin(x*2.3+.4),[.028,.062,.040],tarde?.26:.20);
 const nz=(x,s)=>sin(x*.011+s)*.5+sin(x*.027+s*2.1)*.28+sin(x*.071+s*.7)*.14+sin(x*.19+s)*.06+sin(x*.47+s*3)*.035;
 fx(-260,-700,700,3,x=>17+7*nz(x,1),[.05,.11,.075],.60);fx(-560,-1300,1300,5,x=>34+17*nz(x*.6,3.2),[.055,.13,.11],.72);fx(-1050,-2300,2300,9,x=>58+34*nz(x*.33,5.1),[.05,.14,.15],.80);
 /* o monte: cimo arredondado, ombro mais baixo a oeste e a encosta que se desfaz na bruma */
 {const k=[.012,.105,.215],b=[0,tarde?.58:.50,0];o.domo(-600,-10,-2500,930,690,k,b,(t,a)=>1+(.07*sin(a*3+1)+.045*sin(a*7)+.03*sin(a*13+2))*t,90);o.domo(-1120,-10,-2540,640,505,k,b,(t,a)=>1+(.09*sin(a*4)+.05*sin(a*9+1))*t,60);o.domo(40,-10,-2570,800,300,k,b,(t,a)=>1+(.07*sin(a*5+2)+.05*sin(a*11))*t)}
 for(let i=0;i<12;i++){const x=[-560,-330,-284,-96,-52,58,96,300,342,520,655,-700][i],z=[1010,1240,880,1330,830,1160,905,1270,850,1380,1010,1260][i];nau(o,x,z,[1.5,1.2,1.75,1.45,1.62,1.3,1.8,1.5,1.36,1.7,1.55,1.4][i]+(i%3===0?PI:0),1.12,.34+(z-840)/490*.24)}
 const emb=a=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
 if(!MAL){MAL=malhas();MAL.rosario=contaMalha();MAL.conta=contaPinca(0);MAL.ramal=contaPinca(1)}
 const c={areia:grade(passos(-150,150,x=>.45+max(0,abs(x)-28)*.028),passos(-70,34,z=>.42+max(0,-z-18)*.02)),mar:gradeMar(),obj:{v:new Float32Array(o.v),i:new Uint32Array(o.I),sombra},folhas:new Float32Array([...emb(M.perto),...emb(M.longe)].flat()),folhasPerto:M.perto.length,malhas:MAL,peg:pegadas(tarde,r),NP};
 /* contatos fixos: canoas e batel */
 const oc=[];const ln=(x,z,g,L,R,k)=>{for(let i=-3;i<=3;i++)oc.push(x+sin(g)*i/3.4*L/2,z+cos(g)*i/3.4*L/2,R,k)};CAN.forEach(([x,z,g,L])=>ln(x,z,g,L,.62,.5));c.oc=new Float32Array(oc);
 return{...c,...elenco(tarde,r)}};

/* ---------- pessoas e direção ---------- */
const elenco=(tarde,r)=>{const figs=[],pr=(q,f)=>{f.y=alt(f.x,f.z)+PISO;f.sem=r();const t=TONS[r()*4|0];f.pele.set(t);if(q){f.corpo='vestido';f.cinto=1;f.pinta=0;f.pele.set([.40,.245,.170]);f.pano.set(PANOS[r()*PANOS.length|0]);f.calca.set([.10+r()*.08,.095+r()*.07,.09+r()*.06]);f.cab=['gorro','barba','cabelo'][r()*3|0];f.cab_.set([.045+r()*.05,.03+r()*.03,.02+r()*.015])}else{f.pinta=1+(r()*4|0);f.osso=r()<.55?1:0;f.saia=r()<.62?'penas':'pano';const h=r();f.testa=h<.20?'cocar':h<.52?'coroa':'';f.colar=r()<.75?1:0;f.bracos=r()<.5?1:0}figs.push(f);return f};
 const eu=figura({corpo:'vestido',semCab:1,cinto:1});eu.pano.set([.74,.71,.64]);eu.calca.set([.14,.125,.11]);eu.pele.set([.40,.245,.170]);eu.pinta=8;eu.ros=1;figs.push(eu);
 const rapaz=pr(0,emPe(figura({x:-2.4,z:7.6,giro:.4,esc:.97,corpo:'velho'}),.4));rapaz.osso=1;rapaz.pinta=1;rapaz.saia='penas';rapaz.testa='coroa';rapaz.colar=1;rapaz.bracos=1;rapaz.pele.set(TONS[0]);
 const velho=pr(0,emPe(figura({x:12.2,z:11.2,giro:-1.6,esc:.955,corpo:'velho'}),1));velho.cab_.set([.24,.235,.22]);velho.pinta=4;velho.osso=0;velho.saia='pano';velho.testa='cocar';velho.colar=1;velho.bracos=0;velho.vis=tarde?0:1;velho.maoD='pinca';rapaz.sem=.08;velho.sem=.05;velho.cab_.set([.40,.39,.37]);
 const G=tarde?[[-9.5,2.2,.9,'s'],[-8.3,1.5,.5,'s'],[-14.8,-.2,.55,'p'],[13.8,-1.2,.2,'a'],[15.2,7.6,-.9,'p'],[24,-3,-.3,'p'],[-20,-8,.6,'p']]:
  [[-4.5,8.3,.95,'p'],[-5.4,7.7,.75,'p'],[4.9,8.0,-.75,'p'],[-6.6,2.0,.45,'p'],[-7.7,2.6,.95,'p'],[-9.6,4.6,1.0,'a'],[-1.5,-4.4,.22,'p'],[-.7,-5.0,.05,'p'],[-.6,-1.3,-.1,'s'],[.35,-1.9,.35,'s'],[1.6,-1.1,-.35,'s'],[5.6,.8,-.45,'p'],[6.5,1.5,-.9,'p'],[8.0,2.9,-.3,'a'],[14.3,7.9,-1.2,'p'],[-12.3,-4.2,.6,'p'],[-13.3,-3.5,1.1,'p'],[-18,-9.8,.7,'p'],[10.1,-7.7,-.35,'p'],[9.1,-8.5,.3,'p'],[8.3,-7.2,-.5,'s'],[19.5,-5,-.6,'p'],[-23,-1.5,1.1,'p'],[26,1,-1.1,'p']];
 let ng=r()*8|0;for(const[x,z,g,p]of G){const f=pr(0,figura({x,z,giro:g,esc:.90+r()*.13}));(p==='s'?sentado:p==='a'?agachado:emPe)(f,r()*6);f.pose=p;f.pinta=1+ng%4;if(p==='p'){gestos[ng%8](f);if(r()<.4)f.corpo='velho'}ng+=3;if(r()<.13)f.cab_.set([.17,.165,.155])}
 const homens=figs.slice(3);let mestre=null;
 if(!tarde){mestre=pr(1,emPe(figura({x:2.15,z:13.9,giro:-2.5,esc:1.0}),2));mestre.cab='barba';mestre.cab_.set([.070,.052,.038]);mestre.pinta=5;mestre.capa=1;mestre.pano.set([.155,.050,.052]);mestre.calca.set([.055,.060,.075]);p3(mestre.mD,-.16,1.02,.22);p3(mestre.cotD,-1,-.4,-.4);
  for(const[x,z,g]of ARMAS){const f=pr(1,emPe(figura({x,z,giro:g,esc:1.01}),r()*6));f.cab='ferro';f.cab_.set([.078,.046,.026]);f.corpo='armado';f.pinta=6;f.espada=1;f.pano.set(x<7?[.24,.075,.050]:[.10,.125,.155]);f.calca.set(x<7?[.12,.105,.095]:[.20,.150,.095]);f.maoD='fecha';p3(f.mD,-.30,1.13,.17);p3(f.cotD,-1,-.6,-.2);p3(f.dD,.25,-.1,.95);p3(f.polD,0,1,.1)}
  for(const[a,b,s]of[[.42,-1.55,0],[-.42,-1.55,0],[.42,-.2,0],[-.42,-.2,0],[.42,1.15,0],[-.42,1.15,0]]){const g=PI+.16,x=4+a*cos(g)+b*sin(g),z=17.2-a*sin(g)+b*cos(g),f=pr(1,remador(figura({x,z,giro:g+PI,esc:.98}),r()*6));f.y=.12;f.barco=1;f.pinta=7;f.cab=r()<.6?'gorro':'cabelo';f.pano.set([[.56,.52,.44],[.44,.37,.27],[.20,.25,.30],[.52,.47,.38],[.34,.20,.13],[.50,.48,.43]][figs.length%6]);f.calca.set([.13,.11,.09])}}
 /* objetivos animados */
 const D={fase:'',t:0,vel:'longe',tv:0,mes:'',eixo:0,meta:0,passo:0,quem:'',eu:'',dedo:1},O_=velho;const alvoE=[0,0,0],alvoD=[0,0,0],q=new Float64Array(3),w=new Float64Array(3),u3=new Float64Array(3);
 const S0=[.235,.86,.05],S1=[-.235,.86,.03];
 const anda=(f,x,z,v,dt)=>{const dx=x-f.x,dz=z-f.z,d=hypot(dx,dz);const m=min(1,d/.5);f.anda+=(((d>.06?1:0)*min(1,v/1.1)*(.35+.65*m))-f.anda)*min(1,dt*6);if(d>.03){const s=min(d,v*dt*(.3+.7*m));f.x+=dx/d*s;f.z+=dz/d*s;f.fase+=s/.62*PI*.98;f.giro+=ang(atan2(dx,dz)-f.giro)*min(1,dt*5)}f.y+=(max(alt(f.x,f.z),-.3)+PISO-f.y)*min(1,dt*12);return d};
 const vira=(f,x,z,dt,k=3)=>{f.giro+=ang(atan2(x-f.x,z-f.z)-f.giro)*min(1,dt*k)};
 const olha=(f,x,y,z,dt,k=5)=>{const a=ang(atan2(x-f.x,z-f.z)-f.giro),b=-atan2(y-(f.y+1.52*f.esc*(f.quadril<.5?.5:1)),hypot(x-f.x,z-f.z));f.olhaY+=(max(-1.15,min(1.15,a))-f.olhaY)*min(1,dt*k);f.olhaP+=(max(-.5,min(.6,b))-f.olhaP)*min(1,dt*k)};
 /* braço estendido numa direção do mundo, com o cotovelo um pouco solto */
 const estira=(f,e,dx,dy,dz,k)=>{const cg=cos(f.giro),sg=sin(f.giro),lx=(e?1:-1)*.175*f.esc,a=.515*f.esc;paraLocal(f,q,f.x+cg*lx+dx*a,f.y+1.365*f.esc+dy*a,f.z-sg*lx+dz*a);puxa(e?f.mE:f.mD,q,k);dir(e?f.dE:f.dD,cg*dx-sg*dz,dy,sg*dx+cg*dz,k);dir(e?f.polE:f.polD,0,1,.1,k)};
 /* aponta A diante do jogador: o corpo fica de três quartos e o braço nunca se fecha contra o olhar. devolve o braço usado (1 = esquerdo) */
 const mostra=(f,A,el,cx,cz,g,k,dt)=>{const ap=atan2(cx-f.x,cz-f.z),da=ang(atan2(A[0]-f.x,A[2]-f.z)-ap),s=da<0?-1:1,eu_=hypot(A[0]-cx,A[2]-cz)<1.2,m=eu_?.12:max(1.0,min(1.86,abs(da))),e=s>0?1:0,az=ap+s*m,ce=cos(el);f.giro+=ang(ap+(eu_?.35:s*.78)-f.giro)*min(1,dt*4);if(g>.02)estira(f,e,sin(az)*ce,sin(el),cos(az)*ce,k*g);return e};
 /* lado da vista em que o ponto está: 1 = esquerda do jogador */
 const lado=(A,cx,cz,lx,lz)=>(A[0]-cx)*lx+(A[2]-cz)*lz>0?1:-1;
 const mao=(f,e,x,y,z,k)=>{paraLocal(f,q,x,y,z);puxa(e?f.mE:f.mD,q,k)};
 const dir=(o,x,y,z,k)=>{o[0]+=(x-o[0])*k;o[1]+=(y-o[1])*k;o[2]+=(z-o[2])*k};
 D.vai=n=>{D.fase=n;D.t=0};D.velho=n=>{D.vel=n;D.tv=0};
 /* ---------- conversa: quem está diante de quem, e o gesto de cada trecho ---------- */
 const PT={rapaz:o=>p3(o,rapaz.x,rapaz.y+1.565*rapaz.esc,rapaz.z),velho:o=>p3(o,velho.x,velho.y+1.565*velho.esc,velho.z),mestre:o=>mestre?p3(o,mestre.x,mestre.y+1.57,mestre.z):p3(o,4,1.6,17),
  canoas:o=>p3(o,CAN[0][0],.9,CAN[0][1]),proa:o=>p3(o,CAN[1][0],.9,CAN[1][1]),naus:o=>p3(o,10,16,1000),mar:o=>p3(o,10,16,1000),batel:o=>p3(o,3.6,1.0,17.0),grupo:o=>p3(o,-4.95,1.15,8.0),homens:o=>p3(o,.4,1.0,-1.5),monte:o=>p3(o,-560,120,-2500),sol:o=>p3(o,-500,170,-850),peito:o=>p3(o,eu.x-sin(D.eixo)*.16,eu.y+1.05,eu.z-cos(D.eixo)*.16)};
 const ALT={naus:560,mar:560,monte:2500,sol:700,homens:3.6,grupo:2.6,batel:3.4,canoas:4.4,proa:3.6,peito:1.2};
 D.ponto=a=>PT[a]||PT.rapaz;D.altura=a=>ALT[a];
 /* o palco: o rapaz vem à frente do olhar; o velho e o mestre pedem o monte ao fundo */
 D.entra=(q,c)=>{D.meta=q==='velho'||q==='mestre'?.22:q==='rapaz'&&D.quem!=='rapaz'?max(-1.35,min(1.35,ang(c.yaw))):D.meta;D.quem=q||D.quem;D.eu='';D.ri=0};
 D.solta=()=>{D.quem='';D.eu='';D.ri=0;if(D.mes)D.mes='volta'};
 const ACAO={aproxima:()=>{D.passo=0;D.vai('vem')},toca:()=>{D.passo=1},ri:()=>{D.passo=2;if(D.fase==='toca'&&D.t>1.2)D.t=max(D.t,4.1)},ri2:()=>{D.ri=1},encara:()=>{D.vai('perto')},
  batel:c=>{D.fila=[[c.pos[0]-sin(D.meta)*.2,1.35,c.pos[2]-cos(D.meta)*.2]];D.alvo=tarde?[60,1,330]:ALVOS.batel;D.el=0;D.vai('aponta')},mar:()=>{D.alvo=ALVOS.mar;D.el=0;D.fila=[];D.vai('aponta')},trilha:()=>{D.alvo=ALVOS.trilha;D.el=.03;D.fila=[];D.vai('aponta')},
  aponto:()=>{D.eu='aponta';if(D.fase!=='perto')D.vai('perto')},boca:()=>D.vai('boca'),pescoco:()=>{D.vai('pescoco');eu.ros=0;rapaz.ros=1},ouvido:()=>D.vai('ouvido'),
  vem:()=>{if(D.mes!=='vem')D.mes='vem'},segura:()=>{D.mes='vem'},sorri:()=>{if(mestre)mestre.riso=1;D.mes='vem';D.velho('vai')},'conta-a-outro':()=>{D.mes='volta'},mostro:()=>{D.eu='mostra';D.velho('vai')},espera:()=>{D.mes='vem'},
  chega:()=>{D.passoV=0;if(D.vel==='longe')D.velho('vem');D.pressa=1},conta:()=>{D.passoV=1;D.pressa=1},monte:()=>{D.passoV=2;D.velho('monte')},volta:()=>D.velho('conta2'),
  longe:c=>{/* quando se vira, ele já vai longe: o caminho andou enquanto o olhar estava no mestre */if(velho.vis){D.velho('vai');const d=hypot(velho.x-c.pos[0],velho.z-c.pos[2]);if(d<15){velho.x=max(-24,c.pos[0]-15);velho.z=costa(velho.x)-1.1;velho.giro=-1.5;velho.y=alt(velho.x,velho.z)+PISO}}}};
 D.gesto=(n,c,S)=>{if(n==='vem'&&D.quem==='velho'){D.passoV=0;D.pressa=0;D.pano=!(S&&S.inv.rosario);D.velho('vem');return}ACAO[n]&&ACAO[n](c,S)};
 /* c: câmera; atualiza todo mundo */
 const anima=(c,T,dt)=>{D.t+=dt;D.tv+=dt;/* em conversa, o palco não gira com a cabeça do jogador */if(c.conv)D.eixo+=max(-1.6*dt,min(1.6*dt,ang(D.meta-D.eixo)));else D.eixo=D.meta=c.yaw;
  const da=ang(c.yaw-D.eixo),yb=c.conv?(D.eu?c.yaw:D.eixo+(abs(da)>.6?da-(da<0?-.6:.6):0)):c.yaw,cx=c.pos[0],cz=c.pos[2],bx_=-sin(yb),bz_=-cos(yb),fx=-sin(D.eixo),fz=-cos(D.eixo),lx=fz,lz=-fx;/* l = esquerda do jogador */
  eu.abre=0;eu.puxa=0;const tq=D.fase==='toca'?suave(.2,1.3,D.t)*(1-suave(4.6,5.6,D.t)):0,re=.13-.09*tq;eu.x=cx-bx_*re;eu.z=cz-bz_*re;eu.y=c.pos[1]-1.60;eu.giro=yb+PI;eu.vis=1;passo(eu,c.passo||0,c.andando||0);if(!(c.andando>.02)){emPe(eu,0);eu.lado=0;eu.qx=0}
  p3(eu.mD,-mist(.245,-.030,tq),mist(.86,1.285,tq),mist(.06,.45,tq));p3(eu.cotD,-1,mist(-.2,-.75,tq),mist(-1,-.15,tq));p3(eu.mE,.245,.86,.05);/* a mão do jogador, quando aponta ou mostra */const ge=D.eu?1:0;D.ge=(D.ge||0)+(ge-(D.ge||0))*min(1,dt*7);if(D.ge>.02){const q1=D.eu==='mostra'?1:0;if(D.eu)D.dedo=q1;p3(alvoD,D.dedo?-.03:-.12,D.dedo?1.37:1.42,D.dedo?.40:.47);puxa(eu.mD,alvoD,D.ge);p3(eu.cotD,-.7,-1,-.2);p3(eu.dD,D.dedo?-.05:.16*D.ge,D.dedo?.85:.10,.95);p3(eu.polD,D.dedo?.9:.55,.5,-.1);eu.maoD=D.dedo?'pinca':'aponta';eu.conta=D.dedo&&D.ge>.6?1:0}else{eu.dD.fill(0);eu.polD.fill(0);eu.maoD='solta';eu.conta=0}resolve(eu,D.S,0);
  /* o rapaz */
  let R=rapaz,px=cx+fx*1.02-lx*.16,pz=cz+fz*1.02-lz*.16;const vm=velho.vis&&(D.vel==='monte'||D.vel==='conta'||D.vel==='conta2'||D.vel==='vem');const k=min(1,dt*6);let livreE=1,livreD=1;const f=D.fase;
  if(f==='vem'){const d=anda(R,px,pz,1.05,dt);if(d<.14){if(D.passo>0||!c.conv)D.vai('toca');else vira(R,cx,cz,dt,4)}}
  else if(f==='toca'){anda(R,px,pz,.5,dt);vira(R,cx,cz,dt,4);if(c.conv&&D.passo<2)D.t=min(D.t,3.95);const t=D.t;
   if(t>.5&&t<4.1){livreE=0;/* pinça a manga no meio do antebraço, puxa de leve, solta */
    osso(D.S,0,MD,w);osso(D.S,0,AD,u3);const pu=suave(2.0,2.5,t)*(1-suave(2.8,3.2,t));eu.puxa=suave(1.3,1.7,t)*(1-suave(3.25,3.45,t))*(.45+.55*pu);const mx=mist(u3[0],w[0],.56)+fx*(.030+.030*pu),my=mist(u3[1],w[1],.56)+.030+.022*pu,mz=mist(u3[2],w[2],.56)+fz*(.030+.030*pu);
    R.maoE=t<3.4?'pinca':'solta';const hx=-fx*.70+lx*.20,hz=-fz*.70+lz*.20,hy=-.68;mao(R,1,mx-hx*.112,my-hy*.112,mz-hz*.112,k*.9);const cg=cos(R.giro),sg=sin(R.giro);dir(R.dE,cg*hx-sg*hz,hy,sg*hx+cg*hz,k);dir(R.polE,-.80,.10,.30,k)}
   else if(t>=4.1&&t<7.2){livreD=0;p3(alvoD,-.21,1.08,.25);puxa(R.mD,alvoD,k*.8);livreE=0;p3(alvoE,-.12,1.10,.26);puxa(R.mE,alvoE,k*.8);dir(R.dE,-.9,-.1,.25,k);dir(R.polE,0,.3,1,k)}
   if(t>5&&t<7.6){R.inc=.03+.05*abs(sin(t*9))*(1-suave(6.6,7.6,t))}if(t>8)D.vai('perto')}
  else if(f==='perto'){const cv=c.conv&&D.quem==='rapaz',a=cv?1.42:vm?2.55:1.75,b=cv?0:vm?1.75:.80,d=hypot(R.x-cx,R.z-cz);if(cv||vm?hypot(cx+fx*a-lx*b-R.x,cz+fz*a-lz*b-R.z)>(cv?.22:.5):d>3||d<.75)D.seg=1;if(D.seg){if(anda(R,cx+fx*a-lx*b,cz+fz*a-lz*b,1.15,dt)<.2)D.seg=0}else{R.anda*=1-min(1,dt*6);if(vm&&!cv&&D.vel==='monte')vira(R,mist(cx,MONTE[0],.04),mist(cz,MONTE[2],.04),dt);else vira(R,cx,cz,dt)}}
  else if(f==='aponta'){const A=D.alvo,L=lado(A,cx,cz,lx,lz),eu_=hypot(A[0]-cx,A[2]-cz)<1.2,d=anda(R,cx+fx*(eu_?1.35:2.15)-lx*L*.62,cz+fz*(eu_?1.35:2.15)-lz*L*.62,1.25,dt);if(d>.22&&D.t>.2&&(D.esp=(D.esp||0)+dt)<3.2)D.t=.2;
   const g=suave(.2,.9,D.t)*(1-suave(3.6,4.3,D.t)),e=mostra(R,A,D.el||0,cx,cz,g,k,dt);if(g>.02){if(e){livreE=0;R.maoE='aponta'}else{livreD=0;R.maoD='aponta'}}if(D.t>4.5){D.esp=0;if(D.fila.length){D.alvo=D.fila.shift();D.t=0}else D.vai('perto')}}
  else if(f==='boca'||f==='ouvido'||f==='pescoco'){vira(R,cx,cz,dt);livreD=0;const y=f==='boca'?1.50:f==='ouvido'?1.60:1.42,z=f==='boca'?.17:f==='ouvido'?.05:.14,X=f==='ouvido'?-.15:-.03;p3(alvoD,X,y+(f==='ouvido'?.015*sin(D.t*22):0),z);puxa(R.mD,alvoD,k*.8);if(f==='pescoco'){livreE=0;p3(alvoE,.05,1.42,.14);puxa(R.mE,alvoE,k*.8)}dir(R.dD,.3,1,-.1,k);if(D.t>3.4)D.vai('perto')}
  else if(f==='trilha'){anda(R,-2.5,-16,.9,dt)}
  else{R.anda*=1-min(1,dt*6)}
  if(livreE)R.maoE='solta';if(livreD){R.maoD='solta';puxa(R.mD,S1,k*.55);dir(R.dD,0,0,0,k);dir(R.polD,0,0,0,k);if(hypot(R.dD[0],R.dD[1],R.dD[2])<.03){R.dD.fill(0);R.polD.fill(0)}}if(livreE){puxa(R.mE,S0,k*.55);dir(R.dE,0,0,0,k);dir(R.polE,0,0,0,k);if(hypot(R.dE[0],R.dE[1],R.dE[2])<.03){R.dE.fill(0);R.polE.fill(0)}}
  if(R.anda>.03){passo(R,R.fase,R.anda);if(livreE)R.mE[2]=.05-sin(R.fase)*.16*R.anda;if(livreD)R.mD[2]=.03+sin(R.fase)*.16*R.anda}else{R.quadril=mist(R.quadril,.925,k);p3(R.pE,.13,.082,.03);p3(R.pD,-.11,.082,-.03);R.tor*=1-k;R.lado=.02;R.peE=R.peD=0}
  rapaz.riso=f==='toca'&&D.t>4||D.ri?1:0;
  if(f==='aponta'&&D.t>.5&&D.t<2.0&&D.alvo)olha(R,D.alvo[0],D.alvo[1],D.alvo[2],dt);else if(vm&&D.vel==='monte')olha(R,MONTE[0],420,MONTE[2],dt,3);else if(vm)olha(R,O_.x,O_.y+1.4,O_.z,dt,3);else olha(R,cx,c.pos[1],cz,dt);
  /* o velho */
  const O=velho,v=D.vel;if(O.vis){O.maoD='pinca';let sD=1,sE=1;const vx=cx+fx*.92-lx*.12,vz=cz+fz*.92-lz*.12;O.inc=v==='monte'?.07:.13;
   if(v==='vem'){const d=anda(O,vx,vz,D.pressa||D.segue>1?2.1:1.12,dt);if(d<.12){if(D.passoV>0||!c.conv)D.velho('conta');else vira(O,cx,cz,dt,4)}}
   else if(vm&&v!=='monte'&&c.conv&&D.quem==='mestre'){/* a palavra é do mestre: o velho recua dois passos e espera */O.conta=O.ramal=0;if(anda(O,cx+fx*2.15-lx*.62,cz+fz*2.15-lz*.62,1.3,dt)<.2)vira(O,cx,cz,dt,4);olha(O,cx,c.pos[1],cz,dt,3)}
   else if(v==='conta'||v==='conta2'){const dc=anda(O,vx,vz,c.conv?1.4:.4,dt);if(c.conv&&dc>.4)D.tv=min(D.tv,.3);vira(O,cx,cz,dt,4);osso(D.S,0,PEI,w);const g=suave(.4,1.6,D.tv);sD=0;const pn=D.pano?1:0,bx=cx+fx*(.34+.22*g-.30*pn*g),by=c.pos[1]-.36+.17*g-.58*pn*g,bz=cz+fz*(.34+.22*g-.30*pn*g);mao(O,0,bx+fx*.062,by-.100,bz+fz*.062,k*.7*g);dir(O.dD,-.16,.95,.16,k);dir(O.polD,.95,.14,.10,k);p3(O.cotD,-.45,-1,-.25);O.conta=O.ramal=pn?0:suave(1.1,1.3,D.tv);olha(O,bx,by,bz,dt,3);if(v==='conta'&&D.tv>5&&D.segue>1)D.velho('monte')}
   else if(v==='monte'){O.conta=0;const A=MONTE,L=c.conv?1:lado(A,cx,cz,lx,lz),d=anda(O,cx+fx*1.85-lx*L*.50,cz+fz*1.85-lz*L*.50,c.conv&&hypot(O.x-cx,O.z-cz)>2.6?2.9:1.1,dt);/* quem lê depressa não o pega no caminho: o gesto espera a chegada */if(d>.25&&D.tv>.3&&(c.conv||(D.ev=(D.ev||0)+dt)<3))D.tv=.3;const e=mostra(O,A,.62,cx,cz,suave(.35,1.2,D.tv),k,dt);if(e){O.maoE='aponta';sE=0}else{O.maoD='aponta';sD=0;O.maoE='solta'}if(D.tv>1.6&&D.tv<3.2)olha(O,cx,c.pos[1],cz,dt,3);else olha(O,A[0],420,A[2],dt,3);if(D.tv>5.4&&!c.conv){D.ev=0;D.velho('conta2')}else if(c.conv&&D.tv>6)D.tv=6}
   else if(v==='vai'){O.conta=0;const d=anda(O,-26,costa(-26)-.9,1.25,dt);O.olhaY*=1-k;O.olhaP*=1-k;if(d<1)D.velho('longe2')}
   else{O.anda*=1-k;if(v==='longe'){vira(O,cx,cz,dt,1)}O.conta=0}
   if(sE){O.maoE='solta';dir(O.dE,0,0,0,k);dir(O.polE,0,0,0,k)}if(sD){puxa(O.mD,S1,k*.5);dir(O.dD,0,0,0,k);dir(O.polD,0,0,0,k)}if(sE)puxa(O.mE,S0,k*.5);
   if(O.anda>.03){passo(O,O.fase,O.anda*.86);if(sE)O.mE[2]=.05-sin(O.fase)*.11*O.anda;if(sD)O.mD[2]=.03+sin(O.fase)*.11*O.anda}else{O.quadril=mist(O.quadril,.918,k);p3(O.pE,.12,.082,.05);p3(O.pD,-.12,.082,-.04);O.tor*=1-k;O.peE=O.peD=0}}
  /* o mestre deixa o batel e vem falar baixo, à direita do jogador */
  if(mestre&&D.mes){const M=mestre,ya=D.eixo-.95,vm_=D.mes==='vem',x=vm_?cx-sin(ya)*1.30:2.15,z=vm_?cz-cos(ya)*1.30:13.9,d=anda(M,x,z,vm_?1.9:1.3,dt);M.olha=vm_?1:0;if(M.anda>.05){passo(M,M.fase,M.anda);p3(M.mE,.235,.86,.05-sin(M.fase)*.14*M.anda)}else{emPe(M,.35);p3(M.mE,.235,.90,.10);vira(M,cx,cz,dt,4)}M.inc=vm_&&d<.4?.09:.02;if(!vm_){M.riso=0;if(d<.1){D.mes='';M.giro=-2.5}}}
  /* os outros: respiram, olham, voltam ao que faziam */
  for(let i=3;i<figs.length;i++){const h=figs[i],s=h.sem*50,b=sin(T*(.9+h.sem*.4)+s);if(h.barco){h.inc=.32+.05*b;h.y=.12+.045*sin(T*1.05+h.x*.3);continue}h.inc+=((h.pose==='s'?.42:h.pose==='a'?.62:.03)+b*.014-h.inc)*min(1,dt*2);h.tor=.05*sin(T*.21+s);if(h.olha){olha(h,cx,c.pos[1],cz,dt,4);continue}
   const at=sin(T*.13+s*1.7)>-.35;if(at)olha(h,cx,c.pos[1],cz,dt,1.6);else{h.olhaY+=(.5*sin(s+T*.07)-h.olhaY)*min(1,dt);h.olhaP+=(.1-h.olhaP)*min(1,dt)}}};
 return{figs,eu,rapaz,velho,mestre,homens,D,anima}};
export const MONTE=[-560,580,-2500];
export const ALVOS={trilha:[-9,2.2,-27],mar:[-40,0,400],batel:[4,.6,17.2],canoa:[14,.5,3.5],homens:[-1,1,-1.5],monte:[-560,540,-2500]};
