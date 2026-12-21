// Escultura: união suave de volumes simples numa grade, convertida em malha (redes de superfície). Só no carregamento.
/* volume: {t:'c',a,b,ra,rb} cone arredondado · {t:'e',c,r} elipsoide · {k} suavidade · {m} matéria · {o} osso · {sub} escava */
export const cone=(a,b,ra,rb,m,o,k=.03)=>({t:'c',a,b,ra,rb,m,o,k});
export const elip=(c,r,m,o,k=.03)=>({t:'e',c,r,m,o,k});
const dist=(v,x,y,z)=>{if(v.t==='e'){const[cx,cy,cz]=v.c,[a,b,c]=v.r,px=x-cx,py=y-cy,pz=z-cz,k0=Math.sqrt(px*px/(a*a)+py*py/(b*b)+pz*pz/(c*c)),k1=Math.sqrt(px*px/(a**4)+py*py/(b**4)+pz*pz/(c**4));return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}
 if(v.t==='f')return v.f(x,y,z);
 const{a,b,ra,rb}=v,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=Math.min(1,Math.max(0,(px*ux+py*uy+pz*uz)/(ux*ux+uy*uy+uz*uz)));
 return Math.hypot(px-ux*h,py-uy*h,pz-uz*h)-(ra+(rb-ra)*h)};
const caixa=(v,g)=>{let a,b;if(v.t==='e'){a=v.c.map((c,i)=>c-v.r[i]);b=v.c.map((c,i)=>c+v.r[i])}else if(v.t==='f'){a=v.min;b=v.max}else{const r=Math.max(v.ra,v.rb);a=v.a.map((c,i)=>Math.min(c,v.b[i])-r);b=v.a.map((c,i)=>Math.max(c,v.b[i])+r)}return[a.map(c=>c-g),b.map(c=>c+g)]};
/* devolve {p,n,i,mat}: posições, normais, índices e matéria por vértice. corta(x,y,z) opcional recorta (positivo = fora) */
export const esculpe=(vol,passo,corta)=>{
 const g=passo*3;let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const v of vol)if(!v.sub){const[a,b]=caixa(v,g);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],a[i]);hi[i]=Math.max(hi[i],b[i])}}
 const nx=Math.ceil((hi[0]-lo[0])/passo)+1,ny=Math.ceil((hi[1]-lo[1])/passo)+1,nz=Math.ceil((hi[2]-lo[2])/passo)+1,N=nx*ny*nz,D=new Float32Array(N).fill(passo*4),M=new Uint8Array(N),melhor=new Float32Array(N).fill(9);
 for(const v of vol){const k=v.k,[a,b]=caixa(v,Math.max(g,k+passo)),i0=a.map((c,i)=>Math.max(0,Math.floor((c-lo[i])/passo))),i1=b.map((c,i)=>Math.min([nx,ny,nz][i]-1,Math.ceil((c-lo[i])/passo)));
  for(let z=i0[2];z<=i1[2];z++)for(let y=i0[1];y<=i1[1];y++){let q=(z*ny+y)*nx+i0[0];for(let x=i0[0];x<=i1[0];x++,q++){const d=dist(v,lo[0]+x*passo,lo[1]+y*passo,lo[2]+z*passo),e=D[q];
   if(v.sub){const h=Math.max(k-Math.abs(-d-e),0)/k;D[q]=Math.max(-d,e)+h*h*k*.25}else{const h=Math.max(k-Math.abs(d-e),0)/k;D[q]=Math.min(d,e)-h*h*k*.25;if(d-(v.pri||0)<melhor[q]){melhor[q]=d-(v.pri||0);M[q]=v.m}}}}}
 if(corta)for(let z=0,q=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,q++)D[q]=Math.max(D[q],corta(lo[0]+x*passo,lo[1]+y*passo,lo[2]+z*passo));
 const idx=new Int32Array(N).fill(-1),p=[],n=[],mat=[],I=[],sy=nx,sz=nx*ny;
 const amo=(x,y,z)=>{x=(x-lo[0])/passo;y=(y-lo[1])/passo;z=(z-lo[2])/passo;const i=Math.min(nx-2,Math.max(0,x|0)),j=Math.min(ny-2,Math.max(0,y|0)),l=Math.min(nz-2,Math.max(0,z|0)),u=x-i,v=y-j,w=z-l,q=(l*ny+j)*nx+i;
  const a=(D[q]*(1-u)+D[q+1]*u)*(1-v)+(D[q+sy]*(1-u)+D[q+sy+1]*u)*v,b=(D[q+sz]*(1-u)+D[q+sz+1]*u)*(1-v)+(D[q+sz+sy]*(1-u)+D[q+sz+sy+1]*u)*v;return a*(1-w)+b*w};
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const q=(z*ny+y)*nx+x;let s=0;for(let c=0;c<8;c++)if(D[q+(c&1)+(c&2?sy:0)+(c&4?sz:0)]<0)s++;if(!s||s===8)continue;
  let cx=0,cy=0,cz=0,m=0;for(let e=0;e<12;e++){const c0=ARE[e*2],c1=ARE[e*2+1],d0=D[q+(c0&1)+(c0&2?sy:0)+(c0&4?sz:0)],d1=D[q+(c1&1)+(c1&2?sy:0)+(c1&4?sz:0)];if(d0<0===d1<0)continue;const t=d0/(d0-d1);
   cx+=(c0&1)+((c1&1)-(c0&1))*t;cy+=(c0>>1&1)+((c1>>1&1)-(c0>>1&1))*t;cz+=(c0>>2&1)+((c1>>2&1)-(c0>>2&1))*t;m++}
  let X=lo[0]+(x+cx/m)*passo,Y=lo[1]+(y+cy/m)*passo,Z=lo[2]+(z+cz/m)*passo,ax=0,ay=0,az=0;const h=passo*.9;idx[q]=p.length/3;
  /* leva o vértice à superfície: tira a escada da grade */
  for(let k=0;k<4;k++){ax=amo(X+h,Y,Z)-amo(X-h,Y,Z);ay=amo(X,Y+h,Z)-amo(X,Y-h,Z);az=amo(X,Y,Z+h)-amo(X,Y,Z-h);const l=Math.hypot(ax,ay,az)||1,d=k<3?Math.max(-passo*.4,Math.min(passo*.4,amo(X,Y,Z)*2*h/l)):0;ax/=l;ay/=l;az/=l;X-=ax*d;Y-=ay*d;Z-=az*d}
  p.push(X,Y,Z);n.push(ax,ay,az);
  let bm=9,mm=0;for(let c=0;c<8;c++){const r=q+(c&1)+(c&2?sy:0)+(c&4?sz:0);if(melhor[r]<bm){bm=melhor[r];mm=M[r]}}mat.push(mm)}
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const q=(z*ny+y)*nx+x,d=D[q]<0;
  if(d!==D[q+1]<0)quad(I,idx[q],idx[q-sy],idx[q-sy-sz],idx[q-sz],d);if(d!==D[q+sy]<0)quad(I,idx[q],idx[q-sz],idx[q-sz-1],idx[q-1],d);if(d!==D[q+sz]<0)quad(I,idx[q],idx[q-1],idx[q-1-sy],idx[q-sy],d)}
 return{p,n,i:I,mat}};
const ARE=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7];
const quad=(I,a,b,c,d,s)=>{if(a<0||b<0||c<0||d<0)return;s?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)};
