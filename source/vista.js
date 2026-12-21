// Vista da conversa: a câmera procura quem fala e o põe no centro do quadro. O jogador ainda pode desviar o olhar.
const {atan,atan2,tan,hypot,max,min,PI}=Math;
const ANG=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
/* altura do quadro em metros, posição do alvo na tela (de -1 a 1) e abertura mínima */
export const PLANOS={busto:[.92,0,.20,.24],toque:[1.50,0,.62,.24],mao:[.95,0,.36,.24],corpo:[2.25,-.12,.50,.24],longe:[3.4,0,.16,.20],lugar:[4.2,0,.10,.20]};
export const criaVista=cam=>{const V={on:0,dy:0,dp:0,calmo:0,x:0,y:0,m:1},w=new Float64Array(3),v=new Float64Array(3);let pt=null,P=PLANOS.busto,H=1,sai=0,fv=0;
 /* mola criticamente amortecida, sem alocar */
 const mola=(i,a,b,dt,t)=>{const o=2/t,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=a-b,k=(v[i]+o*c)*dt;v[i]=(v[i]-o*k)*e;return b+(c+k)*e};
 V.vai=(plano,ponto,alt)=>{P=PLANOS[plano]||PLANOS.busto;pt=ponto;H=alt||P[0];V.dy=V.dp=0;if(!V.on){v.fill(0);V.on=1}sai=0};
 V.larga=()=>{if(V.on){V.on=0;sai=1;v.fill(0)}};V.corta=()=>{V.on=sai=0;cam.fov=.96};
 V.passo=(dt,asp)=>{const ret=asp<.9;if(!V.on){if(sai){if(V.calmo){cam.fov=.96;sai=0;return}cam.fov=mola(2,cam.fov,.96,dt,.38);cam.pit=mola(1,cam.pit,max(-.22,min(.10,cam.pit)),dt,.5);if(Math.abs(cam.fov-.96)<.002){cam.fov=.96;sai=0}}return}
  pt(w);const dx=w[0]-cam.pos[0],dy=w[1]-cam.pos[1],dz=w[2]-cam.pos[2],d=hypot(dx,dz),x0=ret?P[1]*.12:P[1],y0=ret?max(P[2],.42):P[2],f=max(P[3],min(.96,2*atan(H*(ret?1.25:1)/2/hypot(d,dy)))),t=tan(f/2),ya=atan2(-dx,-dz)+atan(x0*t*asp)+V.dy,pi=max(-1.3,min(1.2,atan2(dy,d)-atan(y0*t)+V.dp));
  V.x=x0;V.y=y0;V.m=1/(2*hypot(d,dy)*t);if(V.calmo){cam.yaw=ya;cam.pit=pi;cam.fov=f;return}
  cam.yaw=mola(0,cam.yaw,cam.yaw+ANG(ya-cam.yaw),dt,.40);cam.pit=mola(1,cam.pit,pi,dt,.40);cam.fov=mola(2,cam.fov,f,dt,.46)};
 return V};
