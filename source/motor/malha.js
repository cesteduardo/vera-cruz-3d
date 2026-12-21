// Construtor de malha estática: tudo vira um único buffer de vértices em coordenadas do mundo.
// vértice: posição 3, normal 3, cor 3, material 3 (textura, bruma própria ou -1 = flutua, molhado)
export const obra=()=>{const v=[],I=[];
 const solda=(p,q,cor,mat,xf)=>{const b=v.length/12,n=new Float64Array(p.length),t=[0,0,0];if(xf)for(let i=0;i<p.length;i+=3){xf(p[i],p[i+1],p[i+2],t);p[i]=t[0];p[i+1]=t[1];p[i+2]=t[2]}
  for(let i=0;i<q.length;i+=3){const a=q[i]*3,c=q[i+1]*3,d=q[i+2]*3,ux=p[c]-p[a],uy=p[c+1]-p[a+1],uz=p[c+2]-p[a+2],wx=p[d]-p[a],wy=p[d+1]-p[a+1],wz=p[d+2]-p[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;for(const k of[a,c,d]){n[k]+=nx;n[k+1]+=ny;n[k+2]+=nz}I.push(q[i]+b,q[i+1]+b,q[i+2]+b)}
  for(let i=0;i<p.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1,c=typeof cor==='function'?cor(i/3,p[i],p[i+1],p[i+2]):cor;v.push(p[i],p[i+1],p[i+2],n[i]/l,n[i+1]/l,n[i+2]/l,c[0],c[1],c[2],mat[0],mat[1],mat[2]||0)}};
 /* tubo ao longo de pontos, raio por ponto */
 const tubo=(pt,r,lados,cor,mat,xf)=>{const p=[],q=[],n=pt.length;let rx=0,ry=0,rz=1;for(let i=0;i<n;i++){const a=pt[Math.max(0,i-1)],b=pt[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;if(!i&&Math.abs(dz)>.9){rx=1;rz=0}
   let k=rx*dx+ry*dy+rz*dz;rx-=k*dx;ry-=k*dy;rz-=k*dz;l=Math.hypot(rx,ry,rz)||1;rx/=l;ry/=l;rz/=l;const sx=dy*rz-dz*ry,sy=dz*rx-dx*rz,sz=dx*ry-dy*rx,R=typeof r==='function'?r(i/(n-1)):r;
   for(let j=0;j<lados;j++){const t=j/lados*6.28318,c=Math.cos(t)*R,s=Math.sin(t)*R;p.push(pt[i][0]+rx*c+sx*s,pt[i][1]+ry*c+sy*s,pt[i][2]+rz*c+sz*s)}}
  for(let i=0;i<n-1;i++)for(let j=0;j<lados;j++){const a=i*lados+j,b=i*lados+(j+1)%lados;q.push(a,b,a+lados,b,b+lados,a+lados)}
  solda(p,q,cor,mat,xf)};
 /* casco: seções ao longo de u em [-1,1]; larg, topo e quilha por função; fora e dentro */
 const casco=(L,larg,topo,quil,esp,nu,nv,cor,mat,xf,fundo=1.7)=>{for(const d of[0,1]){const p=[],q=[];for(let i=0;i<=nu;i++){const u=i/nu*2-1,w=Math.max(.004,larg(u)-(d?esp:0)),t=topo(u),b=quil(u)+(d?esp*1.5:0);for(let j=0;j<=nv;j++){const f=(j/nv-.5)*Math.PI,s=Math.sin(f),c=Math.cos(f);p.push(s<0?-w*Math.pow(-s,1/fundo):w*Math.pow(s,1/fundo),t-(t-b)*Math.pow(Math.abs(c),1/fundo),u*L/2*(d?.985:1))}}
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,e=c+1;d?q.push(a,b,c,b,e,c):q.push(a,c,b,b,c,e)}solda(p,q,cor,mat,xf)}
  const p=[],q=[];for(let i=0;i<=nu;i++){const u=i/nu*2-1,w=Math.max(.004,larg(u)),t=topo(u);for(const s of[-1,1])p.push(s*w,t,u*L/2,s*Math.max(.002,w-esp),t+.004,u*L/2*.985)}for(let i=0;i<nu;i++)for(const k of[0,2]){const a=i*4+k;k?q.push(a,a+1,a+4,a+1,a+5,a+4):q.push(a,a+4,a+1,a+1,a+4,a+5)}solda(p,q,cor,mat,xf)};
 const caixa=(cx,cy,cz,sx,sy,sz,cor,mat,xf)=>{const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(const f of F){const a=f[0]?[0,1,0]:[1,0,0],b=[f[1]*a[2]-f[2]*a[1],f[2]*a[0]-f[0]*a[2],f[0]*a[1]-f[1]*a[0]],p=[];for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])p.push(cx+(f[0]+a[0]*s+b[0]*t)*sx/2,cy+(f[1]+a[1]*s+b[1]*t)*sy/2,cz+(f[2]+a[2]*s+b[2]*t)*sz/2);solda(p,[0,1,2,0,2,3],cor,mat,xf)}};
 /* faixa distante: contorno de mata ou serra */
 const faixa=(pts,cor,mat)=>{const p=[],q=[];pts.forEach(([x,y0,y1,z],i)=>{p.push(x,y0,z,x,y1,z);if(i){const a=i*2-2;q.push(a,a+2,a+1,a+1,a+2,a+3)}});solda(p,q,cor,mat)};
 const domo=(cx,cy,cz,r,h,cor,mat,f,sk=0)=>{const p=[],q=[],A=64,B=22;for(let j=0;j<=B;j++){const t=j/B;for(let i=0;i<=A;i++){const a=i/A*6.28318,R=r*t*f(t,a);p.push(cx+Math.cos(a)*R+sk*(1-t),cy+h*(Math.pow(1-t*t,1.15)*.8+.2*(Math.cos(t*Math.PI)*.5+.5)),cz+Math.sin(a)*R)}}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i;q.push(a,a+1,a+A+1,a+1,a+A+2,a+A+1)}solda(p,q,cor,mat)};
 return{v,I,solda,tubo,casco,caixa,faixa,domo}};
/* posiciona: giro em torno de y, inclinação e translação */
export const poe=(x,y,z,g,e=1,pit=0,rol=0)=>{const c=Math.cos(g),s=Math.sin(g),cp=Math.cos(pit),sp=Math.sin(pit),cr=Math.cos(rol),sr=Math.sin(rol);return(a,b,d,o)=>{a*=e;b*=e;d*=e;let X=a*cr-b*sr,Y=a*sr+b*cr,Z=d;const Y2=Y*cp-Z*sp,Z2=Y*sp+Z*cp;o[0]=x+X*c+Z2*s;o[1]=y+Y2;o[2]=z-X*s+Z2*c}};
/* ruído periódico: r massas, g manchas, b e a relevo */
export const ruidoTex=(N,rnd)=>{const cam=(per,oit)=>{const o=new Float32Array(N*N);let amp=1,tot=0;for(let k=0;k<oit;k++){const P=per<<k,g=new Float32Array(P*P).map(()=>rnd());for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*P,v=y/N*P,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);const i1=(i+1)%P,j1=(j+1)%P;o[y*N+x]+=amp*((g[j*P+i]*(1-a)+g[j*P+i1]*a)*(1-b)+(g[j1*P+i]*(1-a)+g[j1*P+i1]*a)*b)}tot+=amp;amp*=.52}let mn=9,mx=-9;for(const c of o){mn=Math.min(mn,c);mx=Math.max(mx,c)}return o.map(c=>(c-mn)/(mx-mn))};
 const r=cam(4,6),g=cam(12,4),h=cam(10,5),d=new Uint8Array(N*N*4);const at=(x,y)=>h[((y+N)%N)*N+(x+N)%N];
 for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){d[i*4]=r[i]*255;d[i*4+1]=g[i]*255;d[i*4+2]=Math.max(0,Math.min(255,127.5+(at(x-1,y)-at(x+1,y))*620));d[i*4+3]=Math.max(0,Math.min(255,127.5+(at(x,y-1)-at(x,y+1))*620))}return d};
