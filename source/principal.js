// Entrada: liga história, interface, cena, som e controles.
import * as H from './historia.js';import {TEXTOS} from './dados/textos.js';
import {criaGPU,NIVEIS} from './motor/gpu.js';import * as C1 from './lugares/praia.js';import {criaSom} from './som.js';import {criaInterface} from './interface.js';import {abertura} from './carta.js';import {criaVista} from './vista.js';
const $=i=>document.getElementById(i),{sin,cos,PI,min,max,hypot,abs}=Math,LUGARES={C1};
const teste=new URLSearchParams(location.search).get('teste')!==null;
/* ajustes guardados */
const A={sens:1,letra:24,vol:.7,calmo:matchMedia('(prefers-reduced-motion: reduce)').matches,nivel:'medio',texto:false};try{Object.assign(A,JSON.parse(localStorage.getItem('vera-cruz-3d-ajustes')))}catch{}
const guarda=()=>{try{localStorage.setItem('vera-cruz-3d-ajustes',JSON.stringify(A))}catch{}};
const som=criaSom(),cam={pos:[0,1.7,11.6],yaw:.1,pit:-.03,rol:0,fov:.96,passo:0,andando:0},tecla={};const V=criaVista(cam);let e=null,erroGPU='',cena=null,turno='',T=0,rodando=false,ant=0,vy=0;
/* ---------- cena ---------- */
const turnoLuz=t=>t==='manhã'?'manhã':t==='tarde'?'tarde':'fim de tarde';
const monta=()=>{const L=LUGARES[H.S.at],t=turnoLuz(H.S.turno);cena=L.monta(t);e.carrega(cena);e.pegadas(cena.peg,cena.NP);e.ocf=cena.oc;e.fixos=cena.oc.length/4;cena.D.S=e.SO;cena.D.fila=[];L.ilumina(e,t);turno=t;cena.eu.ros=H.S.inv.rosario?1:0;cena.rapaz.ros=0;V.corta();cam.conv=0;document.body.classList.remove('conversa')};
const entra=async()=>{const L=LUGARES[H.S.at];if(!L||A.texto||!e)return false;$('veu').classList.add('on');await new Promise(r=>setTimeout(r,A.calmo?30:260));monta();cam.pos[0]=L.INICIO.x;cam.pos[2]=L.INICIO.z;cam.pos[1]=L.alt(cam.pos[0],cam.pos[2])+1.62;cam.yaw=L.INICIO.yaw;cam.pit=L.INICIO.pit;tamanho();if(!rodando){rodando=true;ant=0;if(!teste)requestAnimationFrame(quadro)}setTimeout(()=>$('veu').classList.remove('on'),120);return true};
/* a imagem ocupa a tela acima da faixa preta do texto */
const janela=()=>$('tela').clientHeight||innerHeight,aspecto=()=>innerWidth/janela();
const tamanho=()=>{if(!e||!cena)return;const k=min(devicePixelRatio||1,1.5),w=max(320,innerWidth*k|0),h=max(200,janela()*k|0);if($('tela').width!==w||$('tela').height!==h||e.dirty){e.dirty=0;e.mede(w,h)}};addEventListener('resize',tamanho);
/* ---------- ligações entre texto e cena ---------- */
/* o que se aponta: o texto diz, a vista vai */
const COISAS=[['C1-17','mar'],['C1-19','canoas'],['C1-21','homens'],['C1-23','monte'],['C1-25','peito']];
const olhaPara=(plano,alvo,quem)=>{const D=cena.D;if(!V.on)D.eixo=D.meta=cam.yaw;D.entra(quem,cam);V.vai(plano,D.ponto(alvo),D.altura(alvo));cam.conv=1;document.body.classList.add('conversa')};
const trecho=b=>{if(!cena||!LUGARES[H.S.at])return;if(!b.plano){if(b.c!=='nota')solta();return}let alvo=b.alvo,plano=b.plano;if(plano==='coisa'){const c=COISAS.find(c=>b.h.includes(H.x(c[0])));alvo=c?c[1]:'rapaz';plano=c?'lugar':'busto'}olhaPara(plano,alvo,b.quem);if(b.gesto)cena.D.gesto(b.gesto,cam,H.S)};
const solta=()=>{document.body.classList.remove('conversa');V.larga();cam.conv=0;if(cena)cena.D.solta()};
const U=criaInterface({trecho,gestos:a=>a.gestos(),
 encara:q=>{olhaPara('busto',q,q);cena.D.gesto('encara',cam,H.S)},fim:()=>solta(),
 pergunta:()=>{document.exitPointerLock?.();if(cena&&H.S.q==='velho')cena.D.gesto('espera',cam,H.S)},
 depois:()=>{if(U.tresD&&cena&&turnoLuz(H.S.turno)!==turno){if(turno==='manhã'){const p=[...cam.pos],y=cam.yaw;$('veu').classList.add('on');monta();cam.pos=p;cam.yaw=y;cena.rapaz.x=p[0]-sin(y)*2.2;cena.rapaz.z=min(p[2]-cos(y)*2.2,C1.costa(p[0])-1.2);cena.D.vai('perto');setTimeout(()=>$('veu').classList.remove('on'),200)}else{turno=turnoLuz(H.S.turno);C1.ilumina(e,turno);e.corta()}}},
 muda:(de,pa)=>{if(!LUGARES[pa]||A.texto||!e){U.tresD=false;para();document.body.classList.remove('tresd');document.body.classList.add('texto')}else{U.tresD=true;document.body.classList.add('tresd');document.body.classList.remove('texto');entra()}}});
const para=()=>{rodando=false;som.cala()};
/* ---------- o que se pode olhar ---------- */
const op=(v,id)=>{const g=H.L[H.S.at].verbos().find(x=>x[0]===v);return g&&typeof g[1]!=='function'?g[1].find(o=>o.t===H.x(id)):null};
const gesto=(k,v,id,rot)=>{const o=op(v,id);return o?{k,v:rot||v,f:()=>U.faz(()=>H.agir(()=>o.do()))}:null};
const dado=(k,id,n)=>{const o=op('Dar',id);return o?{k,v:'Dar '+n,f:()=>U.faz(()=>H.agir(()=>o.do()))}:null};
const saida=i=>{const s=H.L.C1.saidas()[i];return s?[s.nao?{k:'e',v:s.t,nao:s.nao}:{k:'e',v:s.t,f:()=>U.faz(()=>H.sai(s))}]:[]};
const P3=new Float64Array(3),lim=(...g)=>g.filter(Boolean);
const ALV=[
 {nome:()=>H.x('C1-06'),r:.5,alc:7,p:o=>{o[0]=cena.rapaz.x;o[1]=cena.rapaz.y+1.25;o[2]=cena.rapaz.z},gestos:()=>lim({k:'e',v:'Chegar perto',f:()=>U.encara('rapaz')},dado('1','dar-01','o biscoito'),dado('2','dar-03','o rosário'),dado('3','dar-05','o guizo'))},
 ...[0,1,2].map(i=>({nome:()=>H.x('C1-08'),r:1.6,alc:32,p:o=>{const c=C1.CAN[i];o[0]=c[0];o[1]=.7;o[2]=c[1]},gestos:()=>lim(gesto('e','Olhar','C1-08'),gesto('p','Apontar','C1-18'))})),
 {nome:()=>'Os homens da praia',r:1.7,alc:40,p:o=>{o[0]=.4;o[1]=1.2;o[2]=-1.5},gestos:()=>lim(gesto('p','Apontar','C1-20'))},
 {nome:()=>H.S.w.ybytyra?'Ybytyra':'O monte',r:420,alc:9e3,p:o=>{o[0]=-560;o[1]=560;o[2]=-2500},gestos:()=>lim(gesto('p','Apontar','C1-22'))},
 {nome:()=>H.S.turno==='manhã'?'O batel':'',r:1.6,alc:14,p:o=>{o[0]=4;o[1]=.7;o[2]=H.S.turno==='manhã'?16.4:9e5},gestos:()=>{const s=H.L.C1.saidas()[2];return s?[{k:'e',v:s.t,f:()=>U.faz(()=>H.sai(s))}]:[]}},
 {nome:()=>'A trilha',r:3.2,alc:60,p:o=>{o[0]=-9.5;o[1]=3.2;o[2]=-29},gestos:()=>saida(1)},
 {nome:()=>'A beira da água',r:4.5,alc:60,p:o=>{o[0]=-38;o[1]=1;o[2]=C1.costa(-38)-2},gestos:()=>saida(0)}];
const PEITO={nome:()=>'Você',gestos:()=>lim(gesto('p','Apontar','C1-24'))},MAR={nome:()=>'O mar',gestos:()=>lim(gesto('e','Olhar','C1-10'),gesto('p','Apontar','C1-10'))};
const mira=()=>{if(H.S.at!=='C1')return null;const cp=cos(cam.pit),dx=-sin(cam.yaw)*cp,dy=sin(cam.pit),dz=-cos(cam.yaw)*cp;if(cam.pit<-1.0)return PEITO;let m=null,md=1;
 for(let i=0;i<ALV.length;i++){const a=ALV[i];a.p(P3);const x=P3[0]-cam.pos[0],y=P3[1]-cam.pos[1],z=P3[2]-cam.pos[2],d=hypot(x,y,z);if(d>a.alc)continue;const k=(x*dx+y*dy+z*dz)/d,f=Math.acos(min(1,k))/Math.atan2(a.r,d);if(f<md){md=f;m=a}}
 if(!m&&dz>.35&&abs(dy)<.35)m=MAR;return m};
/* ---------- quadro ---------- */
const anda=dt=>{let f=(tecla.w?1:0)-(tecla.s?1:0),l=(tecla.d?1:0)-(tecla.a?1:0);if(tecla.arrowleft)cam.yaw+=dt*1.6;if(tecla.arrowright)cam.yaw-=dt*1.6;if(tecla.arrowup)cam.pit=min(1.3,cam.pit+dt*1.1);if(tecla.arrowdown)cam.pit=max(-1.35,cam.pit-dt*1.1);
 const n=hypot(f,l),v=n?(tecla.shift?2.5:1.45)/n:0;const L=C1.LIMITE,sy=sin(cam.yaw),cy=cos(cam.yaw);let x=cam.pos[0]+(-sy*f+cy*l)*v*dt,z=cam.pos[2]+(-cy*f-sy*l)*v*dt;
 x=max(L.x0,min(L.x1,x));z=max(L.z0,min(C1.costa(x)+2.4,z));
 for(let i=1;i<cena.figs.length;i++){const o=cena.figs[i];if(!o.vis||o.barco)continue;const dx=x-o.x,dz=z-o.z,d=hypot(dx,dz),r=.48;if(d<r&&d>1e-4){x=o.x+dx/d*r;z=o.z+dz/d*r}}
 const oc=cena.oc;for(let i=0;i<oc.length;i+=4){const dx=x-oc[i],dz=z-oc[i+1],d=hypot(dx,dz),r=.85;if(d<r&&d>1e-4){x=oc[i]+dx/d*r;z=oc[i+1]+dz/d*r}}
 const m=hypot(x-cam.pos[0],z-cam.pos[2]);cam.pos[0]=x;cam.pos[2]=z;cam.andando+=((n?min(1,v/1.6):0)-cam.andando)*min(1,dt*7);cam.passo+=m/.68*PI;const y=max(C1.alt(x,z),-.32)+1.62+(A.calmo?0:.014*sin(cam.passo*2)*cam.andando);cam.pos[1]+=(y-cam.pos[1])*min(1,dt*11)};
let med=null,mt=0;const quadro=t=>{if(!rodando)return;const dt=min(.05,ant?(t-ant)/1000:.016),real=t-ant;ant=t;T+=dt;if(med)mede(dt,real);else if($('painel').classList.contains('on')||$('ajustes').classList.contains('on')){}else if(V.on)cam.andando*=1-min(1,dt*8);else anda(dt);V.passo(dt,aspecto());
 cena.anima(cam,T,dt);e.quadro(cam,T);U.rumo(cam.yaw);if(!med&&(mt+=dt)>.1){mt=0;U.mira(mira());som.gente(0,cena.rapaz.x,1.5,cena.rapaz.z);som.gente(1,-6,1.4,2.6);som.gente(2,.4,1,-1.5);som.gente(3,6,1.5,1)}som.passo(cam);requestAnimationFrame(quadro)};
/* ---------- percurso de medição: 60 s de câmera roteirizada ---------- */
const ROTA=[[0,0,11.6,.1,-.03],[8,2,8.5,-.7,-.05],[16,6.5,4.5,-1.6,-.12],[24,8,9.5,-2.7,-.05],[32,1,10.8,-3.3,-.02],[40,-6,8,-5.0,-.18],[48,-3,3,-6.1,.05],[56,0,8,-6.2,-.05],[61,0,11.6,-6.18,-.03]];
const DQ=new Float32Array(16384);let nq=0;const mede=(dt,real)=>{med.t+=dt;if(med.t>1&&nq<DQ.length)DQ[nq++]=real;const t=min(60.9,med.t);let i=0;while(i<ROTA.length-2&&ROTA[i+1][0]<=t)i++;const a=ROTA[i],b=ROTA[i+1],k=(t-a[0])/(b[0]-a[0]),s=k*k*(3-2*k);cam.pos[0]=a[1]+(b[1]-a[1])*s;cam.pos[2]=a[2]+(b[2]-a[2])*s;cam.yaw=a[3]+(b[3]-a[3])*s;cam.pit=a[4]+(b[4]-a[4])*s;cam.pos[1]=C1.alt(cam.pos[0],cam.pos[2])+1.62;$('conta').textContent=`Medindo: ${Math.ceil(61-med.t)} s`;if(med.t>=61)fimMede()};
const est=v=>{const a=[...v].sort((x,y)=>x-y),n=a.length;return n?{med:a.reduce((x,y)=>x+y,0)/n,p99:a[min(n-1,n*.99|0)],pior:a[n-1]}:null};
const fimMede=()=>{const q=est(DQ.subarray(0,nq)),g=est(e.tempos.subarray(0,e.nT)),f=x=>x.toFixed(1).replace('.',',')+' ms',i=e.info;med=null;e.cronometra(0);const m=[`Cosmografia de Vera Cruz 3D, medição da praia (${turno})`,`Placa: ${[i.vendor,i.architecture,i.device,i.description].filter(Boolean).join(' ')||'não informada'}${e.fallback?' (POR SOFTWARE, sem placa)':''}`,`Navegador: ${(navigator.userAgent.match(/(Chrome|Edg|Firefox|Version)\/[\d.]+/g)||[]).join(' ')}`,`Resolução: ${$('tela').width}x${$('tela').height}, nível ${A.nivel}, escala interna ${Math.round(NIVEIS[A.nivel].esc*100)}%`,
  g?`GPU: média ${f(g.med)}, p99 ${f(g.p99)}, pior ${f(g.pior)} (${e.nT} amostras)`:'GPU: o navegador não expõe o cronômetro da placa',`Quadro: média ${f(q.med)}, p99 ${f(q.p99)}, pior ${f(q.pior)} (${nq} quadros)`,`Metas: GPU média até 12 ms; quadro p99 até 16,7 ms; pior até 33 ms`,...(e.erros.length?['Erros: '+e.erros[0]]:[])].join('\n');$('conta').textContent='';$('resultado').textContent=m;$('ajustes').classList.add('on');$('copiar').hidden=false};
/* ---------- entrada do jogador ---------- */
const tela=$('tela');/* o clique solta o texto adiante; o primeiro só prende o mouse. Diante de uma pergunta o ponteiro fica livre para escolher */
tela.addEventListener('click',()=>{if(!U.tresD||med||H.S.q)return;if(document.pointerLockElement===tela||!tela.requestPointerLock){if(U.lendo)U.avanca()}else tela.requestPointerLock()?.catch?.(()=>{})});
$('opcoes').addEventListener('click',k=>{if(U.tresD&&k.detail&&!H.S.q&&matchMedia('(pointer:fine)').matches)tela.requestPointerLock?.()?.catch?.(()=>{})});
document.addEventListener('mousemove',m=>{if(document.pointerLockElement!==tela||med)return;if(V.on){V.dy=max(-1.1,min(1.1,V.dy-m.movementX*.0016*A.sens));V.dp=max(-.6,min(.6,V.dp-m.movementY*.0016*A.sens));return}cam.yaw-=m.movementX*.0021*A.sens;cam.pit=max(-1.35,min(1.3,cam.pit-m.movementY*.0021*A.sens))});
let toque=null;tela.addEventListener('pointerdown',p=>{if(p.pointerType!=='mouse')toque=[p.clientX,p.clientY]});tela.addEventListener('pointermove',p=>{if(toque&&p.pointerType!=='mouse'){cam.yaw+=(p.clientX-toque[0])*.005;cam.pit=max(-1.35,min(1.3,cam.pit+(p.clientY-toque[1])*.005));toque[0]=p.clientX;toque[1]=p.clientY}});addEventListener('pointerup',()=>{toque=null});
addEventListener('keydown',k=>{if(/INPUT|SELECT/.test(k.target.tagName))return;tecla[k.key.toLowerCase()]=1;if(U.tresD&&/^Arrow/.test(k.key))k.preventDefault();/* andar desfaz o cara a cara */if(U.face&&!U.lendo&&/^[wasd]$/i.test(k.key)&&!$('painel').classList.contains('on'))U.afasta()});addEventListener('keyup',k=>{tecla[k.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in tecla)tecla[k]=0});
/* ---------- ajustes ---------- */
const aplica=()=>{document.documentElement.style.setProperty('--corpo',A.letra+'px');U.calmo=V.calmo=A.calmo;document.body.classList.toggle('calmo',A.calmo);som.volume(A.vol);if(e&&e.nivel!==A.nivel){e.nivel=A.nivel;e.Q=NIVEIS[A.nivel];e.dirty=1;tamanho()}guarda()};
for(const[id,k,t]of[['a-sens','sens',1],['a-letra','letra',1],['a-vol','vol',1],['a-calmo','calmo',0],['a-nivel','nivel',2],['a-texto','texto',0]]){const x=$(id);if(t)x.value=A[k];else x.checked=A[k];x.addEventListener('input',()=>{A[k]=t===1?+x.value:t?x.value:x.checked;aplica();if(k==='texto'&&U.aberto){if(A.texto){para();U.modo(false)}else if(LUGARES[H.S.at]&&e){U.tresD=true;entra().then(o=>o&&U.modo(true))}}})}
$('bajustes').onclick=()=>{document.exitPointerLock?.();$('ajustes').classList.add('on');$('fechaaj').focus()};$('fechaaj').onclick=()=>$('ajustes').classList.remove('on');addEventListener('keydown',k=>{if(k.key==='Escape')$('ajustes').classList.remove('on')});
$('medir').onclick=()=>{if(!cena||!rodando){$('resultado').textContent='A medição só funciona dentro da praia em 3D.';return}$('ajustes').classList.remove('on');U.afasta();V.corta();cam.conv=0;nq=0;e.cronometra(1);med={t:0}};
$('copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('resultado').textContent);$('copiar').textContent='Copiado'}catch{getSelection().selectAllChildren($('resultado'))}};
/* ---------- início ---------- */
const abre=async m=>{$('abre').hidden=true;$('jogo').hidden=false;if(!teste)som.liga();if(m==='praia')H.naPraia();else if(m==='restelo')H.comeca();else H.troca(m);const tres=!!LUGARES[H.S.at]&&!A.texto&&!!e;document.body.classList.toggle('tresd',tres);if(tres)await entra();U.inicia(tres)};
const inicia=async()=>{aplica();$('folha').innerHTML=abertura();const g=U.salvo();if(g){$('b-cont').hidden=false;$('b-cont').onclick=()=>abre(g)}$('b-rest').onclick=()=>abre('restelo');$('b-praia').onclick=()=>abre('praia');
 try{e=await criaGPU(tela,A.nivel,teste);if(e.fallback&&!teste)$('aviso').textContent='O navegador está desenhando sem a placa de vídeo. A praia vai abrir, mas lenta. Ligue a aceleração de hardware nas configurações do Chrome.';e.dv.lost.then(()=>{if(!teste&&U.tresD){e=null;para();U.modo(false);$('conta').textContent='A placa de vídeo parou. O jogo segue em texto.'}})}catch(x){erroGPU=x.message;$('aviso').textContent='Sem WebGPU neste navegador: o jogo abre em modo texto, completo.'}
 $('b-praia').disabled=$('b-rest').disabled=false;document.body.dataset.pronto=1};
if(teste)window.jogo={H,U,cam,A,get cena(){return cena},get e(){return e},passa:(s,dt=1/30)=>{for(let t=0;t<s;t+=dt){T+=dt;V.passo(dt,aspecto());cena.anima(cam,T,dt)}},V,pinta:async(n,dt=0)=>{for(let i=0;i<n;i++){if(dt){T+=dt;V.passo(dt,aspecto());cena.anima(cam,T,dt)}e.quadro(cam,T);await e.pronto()}await e.le();U.mira(mira());U.rumo(cam.yaw)},C1};
inicia();
