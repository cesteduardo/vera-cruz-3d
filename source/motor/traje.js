// Trajes e adornos, em pose de repouso, presos aos ossos. Penas são lâminas; panos e ferros são esculpidos.
import {cone,elip,esculpe} from './escultura.js';
import {PEL,PEI,CAB,BE,BD,CE,CD,PANO,COURO,GORRO} from './figura.js';
export const ALGODAO=7,PENA=8,METAL=9,CONCHA=10;
const {sin,cos,PI,hypot,pow,max,min,abs,atan2}=Math;
const vazia=()=>({p:[],n:[],i:[],mat:[],b:[],w:[],cor:[]});
/* lâmina: raiz a, direção d (com queda q), largura l; ossos por função do ponto e do comprimento */
const pena=(m,a,d,lado,comp,larg,queda,cor,peso,nn=5)=>{const o=m.p.length/3,N=hypot(...d),D=d.map(c=>c/N);let L=hypot(...lado);const S=lado.map(c=>c/L),n0=[D[1]*S[2]-D[2]*S[1],D[2]*S[0]-D[0]*S[2],D[0]*S[1]-D[1]*S[0]];
 for(let k=0;k<=nn;k++){const t=k/nn,w=larg*(k===nn?.10:.55+.45*sin(min(1,t*1.25)*PI*.62)),cx=a[0]+D[0]*comp*t,cy=a[1]+D[1]*comp*t-queda*t*t,cz=a[2]+D[2]*comp*t;for(const s of[-1,0,1]){const h=s?0:larg*.16;m.p.push(cx+S[0]*w*s*.5+n0[0]*h,cy+S[1]*w*s*.5+n0[1]*h,cz+S[2]*w*s*.5+n0[2]*h);const q=[n0[0]+S[0]*s*.45,n0[1]+S[1]*s*.45,n0[2]+S[2]*s*.45],l=hypot(...q);m.n.push(q[0]/l,q[1]/l,q[2]/l);m.mat.push(PENA);m.cor.push(cor);const[b0,b1,w0]=peso(cx,t);m.b.push(b0,b1);m.w.push(w0)}}
 for(let k=0;k<nn;k++)for(let j=0;j<2;j++){const q=o+k*3+j;m.i.push(q,q+1,q+3,q+1,q+4,q+3)}};
const anel=(m,f,N,r,mat,cor,peso)=>{const o=m.p.length/3,Q=6;for(let i=0;i<=N;i++){const a=i/N*2*PI,c=f(a),e=f(a+.05),t=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=hypot(...t),T=t.map(x=>x/l),A=[-T[2],0,T[0]],la=hypot(...A)||1,U=A.map(x=>x/la);for(let j=0;j<Q;j++){const b=j/Q*2*PI,R=r*(1+.10*sin(a*26+b)),x=U[0]*cos(b),y=sin(b),z=U[2]*cos(b);m.p.push(c[0]+x*R,c[1]+y*R*1.35,c[2]+z*R);m.n.push(x,y,z);m.mat.push(mat);m.cor.push(cor);const[b0,b1,w0]=peso(c[0],0);m.b.push(b0,b1);m.w.push(w0)}}
 for(let i=0;i<N;i++)for(let j=0;j<Q;j++){const a=o+i*Q+j,b=o+i*Q+(j+1)%Q;m.i.push(a,a+Q,b,b,a+Q,b+Q)}};
const contas=(m,f,N,r,cor)=>{for(let k=0;k<N;k++){const c=f(k/N*2*PI),o=m.p.length/3,A=6,B=4,R=r*(.85+.3*abs(sin(k*12.9)));for(let j=0;j<=B;j++)for(let a=0;a<=A;a++){const t=j/B*PI,g=a/A*2*PI,X=sin(t)*cos(g),Y=cos(t),Z=sin(t)*sin(g);m.p.push(c[0]+X*R,c[1]+Y*R,c[2]+Z*R);m.n.push(X,Y,Z);m.mat.push(CONCHA);m.cor.push(cor(k));m.b.push(PEI,PEI);m.w.push(1)}for(let j=0;j<B;j++)for(let a=0;a<A;a++){const q=o+j*(A+1)+a;m.i.push(q,q+1,q+A+1,q+1,q+A+2,q+A+1)}}};
const coxa=(x,t)=>{return[PEL,x>0?CE:CD,1-.82*t]};
/* encosta um ponto na pele: distância ao plano do vértice mais próximo, com folga k */
const encosta=(B,k,vol=1)=>c=>{let x=c[0],y=c[1],z=c[2];for(let q=0;q<2;q++){let d=9,j=0;for(let i=0;i<B.p.length;i+=3){const a=B.p[i]-x,b=B.p[i+1]-y,e=B.p[i+2]-z,l=a*a+b*b+e*e;if(l<d){d=l;j=i}}const n=[B.n[j],B.n[j+1],B.n[j+2]],s=(x-B.p[j])*n[0]+(y-B.p[j+1])*n[1]+(z-B.p[j+2])*n[2]-k;x-=n[0]*s*vol;y-=n[1]*s*vol*.3;z-=n[2]*s*vol}return[x,y,z]};
/* contorno do corpo numa altura: raio por ângulo, alisado */
const contorno=(B,y)=>{const N=48,r=new Float64Array(N);for(let i=0;i<B.p.length;i+=3){if(abs(B.p[i+1]-y)>.022||abs(B.p[i])>.17)continue;const a=atan2(B.p[i],B.p[i+2]+.004),k=((Math.round(a/2/PI*N)%N)+N)%N;r[k]=max(r[k],hypot(B.p[i],B.p[i+2]+.004))}for(let q=0;q<N;q++)if(!r[q])r[q]=max(r[(q+1)%N],r[(q+N-1)%N]);return a=>{let u=a/2/PI*N;u=((u%N)+N)%N;const i=u|0,f=u-i,v=j=>(r[(j+N-1)%N]+2*r[j%N]+r[(j+1)%N])/4;return v(i)*(1-f)+v(i+1)*f}};
const preso=(m,fx)=>{m.b=[];m.w=[];for(let i=0;i<m.p.length;i+=3){const[a,b,w]=fx(m.p[i],m.p[i+1],m.p[i+2]);m.b.push(a,b);m.w.push(w)}return m};
const junta=(a,b)=>{const o=a.p.length/3;for(const k of['p','n','mat','b','w'])for(const v of b[k])a[k].push(v);for(let i=0;i<b.p.length/3;i++)a.cor.push(b.cor?b.cor[i]:0);for(const i of b.i)a.i.push(i+o);return a};
export const trajes=(C)=>{const M={},r=(k)=>{const x=sin(k*127.1)*43758.5453;return x-Math.floor(x)};
 for(const[sx,B]of[['',C.homem],['V',C.velho]]){const co=contorno(B,.985),cinta=a=>{const q=co(a)+.0065;return[q*sin(a),.985+.006*sin(a*3),-.004+q*cos(a)]};
 /* saiote de penas: duas ordens, a de cima mais curta */
 {const m=vazia();for(const[N,L,y,f,c0]of[[36,.345,.0,1,0],[32,.205,.012,1.05,3]])for(let i=0;i<N;i++){const a=(i+.5*c0)/N*2*PI,s=sin(a),c=cos(a),ro=co(a)+(f>1?.0085:.003),R=[ro*s,.985+y,-.004+ro*c],l=L*(.90+.18*r(i+c0*50));pena(m,R,[s*.27,-1,c*.27],[c,0,-s],l,.037,-.0,(c0?(i%4===0?4:1):i%5===0?2:i%7===3?3:0),coxa)}
  anel(m,cinta,40,.0115,ALGODAO,0,()=>[PEL,PEL,1]);M['penas'+sx]=m}
 /* pano de algodão cru enrolado na cintura */
 {const f=(x,y,z)=>{const t=min(1,max(0,(.99-y)/.34)),a=atan2(z,x),p=1+.055*t*sin(a*7+1)+.03*t*sin(a*12),ra=(co(atan2(x,z+.004))+.007+.054*t)*p;return max((hypot(x,z+.004)-ra)*.85,.665+.022*sin(a*2+.6)-y,y-.995)},m=esculpe([{t:'f',m:ALGODAO,o:PEL,k:.01,min:[-.23,.62,-.2],max:[.23,1.02,.2],f}],.0135);m.cor=m.mat.map(()=>1);preso(m,(x,y)=>coxa(x,min(1,max(0,(.95-y)/.27))));const v=vazia();junta(v,m);anel(v,cinta,40,.0120,ALGODAO,0,()=>[PEL,PEL,1]);M['pano'+sx]=v}
 /* colares: assentam no pescoço e no peito de cada corpo */
 {const volta=(h,z)=>a=>{const d=(1-cos(a))/2;return[.083*sin(a)*(1-.10*d*d),1.462-h*pow(d,1.25),-.076+z*pow(d,.72)]},m=vazia(),e1=encosta(B,.0060),e2=encosta(B,.0055);contas(m,a=>e1(volta(.108,.170)(a)),52,.0070,()=>0);contas(m,a=>e2(volta(.160,.182)(a)),50,.0065,k=>k%5===0?2:1);M['colar'+sx]=m}}
 /* cocar alto e coroa curta, presos numa testeira trançada, acima da linha do cabelo */
 const testa=a=>[.0705*sin(a),1.6475+.006*cos(a),-.009+.0880*cos(a)],cab=()=>[CAB,CAB,1];
 {const m=vazia();for(const[N,L,k]of[[25,.150,0],[24,.066,1]])for(let i=0;i<N;i++){const a=(i/(N-1)-.5)*PI*1.52,s=sin(a),c=cos(a),e=abs(i/(N-1)-.5)*2;pena(m,testa(a).map((v,j)=>v+(j===1?.004:0)+(k?[s,0,c][j]*.004:0)),[s*(.34+.30*e),1,c*.20-.10],[c,0,-s],L*(1-.38*e*e)*(.94+.12*r(i+9*k)),k?.023:.027,0,k?1:i%3===1?5:0,cab)}anel(m,testa,36,.0068,ALGODAO,0,cab);M.cocar=m}
 {const m=vazia();for(let i=0;i<30;i++){const a=i/30*2*PI,s=sin(a),c=cos(a);pena(m,testa(a),[s*.52,1,c*.52],[c,0,-s],.066*(.85+.35*r(i)),.022,0,i%2?2:0,cab,4)}for(let i=0;i<3;i++)pena(m,testa(PI+(i-1)*.22),[(i-1)*.26,1,-.42],[1,0,0],.20-.03*abs(i-1),.024,.01,i===1?3:4,cab);anel(m,testa,36,.0066,ALGODAO,0,cab);M.coroa=m}
 /* tufos de pena nos braços */
 {const m=vazia();for(const s of[1,-1]){const b=s>0?BE:BD,c=[.246,1.278,-.018],ax=[.571,-.820,0],u=[.820,.571,0],v=[0,0,1];for(let i=0;i<13;i++){const a=i/13*2*PI,q=[0,1,2].map(j=>u[j]*cos(a)+v[j]*sin(a)),t=[0,1,2].map(j=>-u[j]*sin(a)+v[j]*cos(a)),P=[0,1,2].map(j=>c[j]+q[j]*.043),D=[0,1,2].map(j=>ax[j]+q[j]*.42),f=x=>[x[0]*s,x[1],x[2]];pena(m,f(P),f(D),f(t),.075*(.85+.3*r(i)),.023,0,i%3===0?2:0,()=>[b,b,1],3)}}M.bracos=m}
 /* capa curta de lã, aberta à frente */
 {const f=(x,y,z)=>{const t=min(1,max(0,(1.445-y)/.62)),a=atan2(x,-z),k=min(1,t/.17),h=k*k*(3-2*k),p=1+.05*t*sin(a*9)+.03*t*sin(a*5+1),ra=(.072+.128*h+.075*t)*p,rb=(.070+.082*h+.085*t)*p;return max(abs(hypot(x/ra,(z+.012)/rb)-1)*min(ra,rb)*.9-.0095,.80+.012*sin(a*6)-y,y-1.445,(z-.034+abs(x)*.10)*.9)};const m=esculpe([{t:'f',m:GORRO,o:PEI,k:.01,min:[-.32,.77,-.27],max:[.32,1.47,.08],f}],.0135);m.cor=m.mat.map(()=>1);M.capa=preso(m,(x,y)=>[PEI,PEL,.55+.45*min(1,max(0,(y-.8)/.35))])}
 /* espada na bainha, à esquerda do cinto */
 {const m=esculpe([cone([.176,.965,.035],[.232,.30,-.250],.0135,.0095,COURO,PEL,.004),cone([.172,1.010,.055],[.166,1.085,.088],.0100,.0100,COURO,PEL,.004),cone([.120,.985,.040],[.226,1.002,.052],.0070,.0070,METAL,PEL,.004),elip([.164,1.105,.097],[.017,.017,.017],METAL,PEL,.004)],.0066);M.espada=preso(m,()=>[PEL,PEL,1])}
 return M};
/* peitoral e faldas de aço por cima do saio */
export const aco=()=>[elip([0,1.262,.004],[.170,.158,.128],METAL,PEI,.03),cone([0,1.06,.128],[0,1.36,.100],.010,.006,METAL,PEI,.05),{t:'f',m:METAL,o:PEL,k:.012,pri:.004,min:[-.23,.90,-.2],max:[.23,1.10,.2],f:(x,y,z)=>{const t=(1.09-y)/.17,ra=.160+.040*t+.006*sin(t*18),rb=.122+.036*t+.006*sin(t*18);return max((hypot(x/ra,(z-.002)/rb)-1)*min(ra,rb)*.9,.915-y,y-1.09)}}];
/* capelo de ferro, de aba caída */
export const capelo=()=>[elip([0,1.648,-.010],[.083,.076,.099],METAL,CAB,.012),{t:'f',m:METAL,o:CAB,k:.010,pri:.004,min:[-.14,1.59,-.16],max:[.14,1.66,.14],f:(x,y,z)=>{const q=hypot(x/.126,(z+.010)/.142);return max((q-1)*.12,abs(y-(1.648-.030*q*q))-.0055)}},cone([0,1.70,-.08],[0,1.722,.03],.010,.010,METAL,CAB,.03)];
