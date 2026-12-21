// Matemática sem alocação: toda função escreve num destino já existente. Matrizes por colunas.
export const mul=(o,a,b)=>{for(let c=0;c<4;c++){const x=b[c*4],y=b[c*4+1],z=b[c*4+2],w=b[c*4+3];for(let r=0;r<4;r++)T[c*4+r]=a[r]*x+a[4+r]*y+a[8+r]*z+a[12+r]*w}for(let i=0;i<16;i++)o[i]=T[i];return o};
const T=new Float64Array(16);
/* profundidade invertida, sem plano distante: 1 no plano próximo, 0 no infinito */
export const perspectiva=(o,fovy,asp,n)=>{const f=1/Math.tan(fovy/2);o.fill(0);o[0]=f/asp;o[5]=f;o[11]=-1;o[14]=n;return o};
export const visao=(o,p,yaw,pit,rol=0)=>{const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
 // yaw 0 olha para -z; positivo gira à esquerda
 let rx=cy,ry=0,rz=-sy;const fx=-sy*cp,fy=sp,fz=-cy*cp;let ux=sy*sp,uy=cp,uz=cy*sp;
 if(rol){const c=Math.cos(rol),s=Math.sin(rol),ax=rx*c+ux*s,ay=ry*c+uy*s,az=rz*c+uz*s;ux=ux*c-rx*s;uy=uy*c-ry*s;uz=uz*c-rz*s;rx=ax;ry=ay;rz=az}
 o[0]=rx;o[4]=ry;o[8]=rz;o[1]=ux;o[5]=uy;o[9]=uz;o[2]=-fx;o[6]=-fy;o[10]=-fz;o[3]=o[7]=o[11]=0;o[15]=1;
 o[12]=-(rx*p[0]+ry*p[1]+rz*p[2]);o[13]=-(ux*p[0]+uy*p[1]+uz*p[2]);o[14]=fx*p[0]+fy*p[1]+fz*p[2];return o};
export const orto=(o,r,t,n,f)=>{o.fill(0);o[0]=1/r;o[5]=1/t;o[10]=-1/(f-n);o[14]=-n/(f-n);o[15]=1;return o};
/* câmera que olha ao longo de -dir (dir aponta para o sol), centrada em c */
export const visaoSol=(o,c,d,dist)=>{let rx=d[2],rz=-d[0];const l=Math.hypot(rx,rz);rx/=l;rz/=l;const ux=d[1]*rz,uy=d[2]*rx-d[0]*rz,uz=-d[1]*rx;
 const ex=c[0]+d[0]*dist,ey=c[1]+d[1]*dist,ez=c[2]+d[2]*dist;
 o[0]=rx;o[4]=0;o[8]=rz;o[1]=ux;o[5]=uy;o[9]=uz;o[2]=d[0];o[6]=d[1];o[10]=d[2];o[3]=o[7]=o[11]=0;o[15]=1;
 o[12]=-(rx*ex+rz*ez);o[13]=-(ux*ex+uy*ey+uz*ez);o[14]=-(d[0]*ex+d[1]*ey+d[2]*ez);return o};
export const inversa=(o,m)=>{const a=m,b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
 const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
 T[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;T[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;T[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;T[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
 T[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;T[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;T[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;T[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
 T[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;T[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;T[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;T[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
 T[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;T[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;T[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;T[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;
 for(let i=0;i<16;i++)o[i]=T[i];return o};
export const suave=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export const mist=(a,b,t)=>a+(b-a)*t;
/* gerador determinístico, para que o mundo seja sempre o mesmo */
export const sorteio=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
