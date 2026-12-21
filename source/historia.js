// Regras e percurso da história. Sem tela: serve ao 3D, ao modo texto e aos testes.
import {TEXTOS} from './dados/textos.js';
import {W} from './dados/palavras.js';
export {W};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=(...a)=>a.filter(Boolean).map(t=>`<p>${t}</p>`).join('');
export const x=(id,v={})=>{const s=TEXTOS[id];if(s===undefined)throw Error('texto '+id);
 return s.indexOf('{')<0?s:s.replace(/\{(T:(\w+)(\W)?|nome|se:(\w+)\|(.*?)\|(.*?)|a|t|g|glosa|palavra)\}/g,(m,q,k,f,c,a,b)=>
  k?T(k==='k'?v.k:k,f||'.'):q==='nome'?esc(S.nome):c?(S.w[c]?b:a):q==='glosa'?W[v.k][1]:q==='palavra'?W[v.k][0]:v[q])};
export const cap=s=>s[0]==='’'?'’'+s[1].toUpperCase()+s.slice(2):s[0].toUpperCase()+s.slice(1);

/* ---------- Estado ---------- */
export const novo=()=>({v:1,at:'P1',luz:'restelo',turno:'manhã',data:'',nome:'',log:[],vb:null,q:null,f:{},ex:{},w:{},
 inv:{},rp:0,rt:0,af:0,cam:'',voz:'fato',desp:'',notas:[],cod:[],mortes:0,lista:0,resp:{},vis:[],passos:3,t:{},lidas:0,fim:''});
export let S=novo();
export const troca=s=>{S={...novo(),...s}};
let sorte=Math.random;export const semente=f=>{sorte=f};
export let novidade=0;const avisa=()=>{novidade++};
const F=k=>S.f[k], set=(k,v=1)=>{S.f[k]=v};
const rp=n=>{S.rp+=n}, rt=n=>{S.rt+=n};
const say=(h,c='r')=>{S.log.push({h,c});S.lidas+=h.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length};
const nota=t=>{S.notas.push({t,b:0});avisa()};
const cod=t=>{if(!S.cod.includes(t)){S.cod.push(t);avisa()}};
/* fala em tupi: desconhecida entre colchetes, conhecida com a glosa em que o jogador acredita */
export const T=(k,fim='.')=>S.w[k]?`<b>${cap(W[k][0])}${fim}</b> <small>(${S.w[k]})</small>`:`<i>[${cap(W[k][0])}${fim}]</i>`;
const ouve=(k,n=1)=>{S.ex[k]=(S.ex[k]||0)+n;if(S.ex[k]>=3&&!S.w[k]){S.w[k]=W[k][1];say(x('ouve-01',{k}),'nota');avisa()}};
const voz=o=>o[S.voz];
export const confia=()=>S.af>=2?'confia':S.af<0?'desconfia':'neutro';
const comRosario=()=>S.inv.rosario;

/* apontar e perguntar: a palavra é dita e corrigida, o que conta como duas exposições */
const MODOS=[
 (a,k)=>x('MODOS-01',{a,k}),
 (a,k)=>x('MODOS-02',{a,k}),
 (a,k)=>x('MODOS-03',{a,k})];
const aponta=(t,a,k,quem)=>({t,visto:!!S.w[k],do(){
 if(quem)say(P(S.ex[k]?x('aponta-01',{k}):x('aponta-02',{a,k})));
 else say(P(MODOS[(S.f.m=(S.f.m||0)+1)%3](a,k)));
 ouve(k,2)}});
const olha=(id,t,txt,extra)=>({t,visto:F('o-'+id),do(){set('o-'+id);say(P(txt));extra&&extra()}});

/* ---------- Lugares ---------- */
export const L={};
L.P1={nome:x('P1-01'),parte:'Restelo',enter(){S.luz='restelo';S.turno=x('P1-02');
 say(P(x('P1-03'),
 x('P1-04'),
 x('P1-05')),'')},
 verbos(){if(F('partiu'))return[];return[
 ['Olhar',[olha('ermida',x('P1-06'),x('P1-07')),
  olha('degr',x('P1-08'),x('P1-09')),
  olha('naus',x('P1-10'),x('P1-11'))]],
 ['Ouvir',()=>{say(P(x('P1-12')));S.q='nome'}],
 ['Falar',[{t:x('P1-13'),visto:F('af0'),do(){set('af0');say(P(x('P1-14'),x('P1-15'),x('P1-16')))}}]]]},
 saidas(){return[F('partiu')?{t:x('P1-17'),to:'F1'}:{t:x('P1-18'),nao:x('P1-19')}]}};

const frag=(id,nome,luz,quando,txt,ops,prox)=>{L[id]={nome,parte:'Travessia',enter(){S.luz=luz;S.turno=quando;say(P(...txt),'');S.q=id},verbos:()=>[],
 saidas:()=>[{t:prox[1],to:prox[0]}]};Q[id]=()=>ops()};
export const Q={};
Q.nome=()=>({pede:'nome'});
Q.desp=()=>[
 {t:x('Q-desp-01'),do(){S.desp='promessa';say(P(x('Q-desp-02'),x('Q-desp-03')));partida()}},
 {t:x('Q-desp-04'),do(){S.desp='silêncio';say(P(x('Q-desp-05')));partida()}},
 {t:x('Q-desp-06'),do(){S.desp='renúncia';say(P(x('Q-desp-07'),x('Q-desp-08')));partida()}}];
const partida=()=>{set('partiu');S.turno=x('partida-01');say(P(x('partida-02')))};

frag('F1',x('F1-01'),'mar',x('F1-02'),[x('F1-03'),x('F1-04')],()=>[
 {t:x('F1-05'),do(){S.inv.rosario=0;say(P(x('F1-06')))}},
 {t:x('F1-07'),do(){say(P(x('F1-08')))}}],['F2',x('F1-09')]);
frag('F2',x('F2-01'),'mar',x('F2-02'),[x('F2-03'),x('F2-04'),x('F2-05'),x('F2-06'),x('F2-07')],()=>[
 {t:x('F2-08'),do(){S.cam='confia';rp(1);say(P(x('F2-09')));caderno()}},
 {t:x('F2-10'),do(){S.cam='desconfia';say(P(x('F2-11'),x('F2-12')));caderno()}},
 {t:x('F2-13'),do(){S.cam='afonso';rp(-1);S.af++;say(P(x('F2-14'),x('F2-15')));caderno()}}],['F3',x('F2-16')]);
const caderno=()=>{set('caderno');say(x('caderno-01'),'nota');avisa()};
frag('F3',x('F3-01'),'porao',x('F3-02'),[x('F3-03'),x('F3-04'),x('F3-05')],()=>[
 {t:x('F3-06'),do(){rp(1);say(P(x('F3-07')))}},
 {t:x('F3-08'),do(){S.af++;say(P(x('F3-09')))}},
 {t:x('F3-10'),do(){S.af--;say(P(x('F3-11'),x('F3-12')))}}],['F4',x('F3-13')]);
frag('F4',x('F4-01'),'porao','abril',[x('F4-02'),x('F4-03'),x('F4-04')],()=>[
 {t:x('F4-05'),do(){S.af++;say(P(x('F4-06')))}},
 {t:x('F4-07'),do(){say(P(x('F4-08')))}}],['F5',x('F4-09')]);
frag('F5',x('F5-01'),'mar','tarde',[x('F5-02'),x('F5-03'),x('F5-04'),x('F5-05')],()=>[
 ['fato',x('F5-06')],['fe',x('F5-07')],['duvida',x('F5-08')]].map(([v,t])=>({t:x('F5-09')+t+x('F5-10'),do(){S.voz=v;if(v==='fe')rp(1);nota(t);S.data=x('F5-11');say(P(x('F5-12')))}})),['M0',x('F5-13')]);

L.M0={nome:x('M0-01'),parte:'Porão',enter(){S.luz='porao';S.data=x('M0-02');S.turno='vésperas';
 say(P(x('M0-03'),
 x('M0-04'),
 x('M0-05'),
 x('M0-06')),'')},
 verbos(){if(F('m0fim'))return[];return[
 ['Ouvir',()=>say(P(x('M0-07')))],
 ['Falar',[{t:x('M0-08'),visto:F('af1'),do(){set('af1');say(P({confia:x('M0-09'),desconfia:x('M0-10'),neutro:x('M0-11')}[confia()]))}}]],
 ['Fazer',[{t:x('M0-12'),visto:F('esc'),do(){set('esc');say(P(x('M0-13')))}},
  ...(F('n22')?[]:[{t:x('M0-14'),do(){set('n22');const t=voz({fato:x('M0-15'),fe:x('M0-16'),duvida:x('M0-17')});nota(t);say(P(x('M0-18',{t})))}}])]],
 ['Esperar',()=>{set('m0fim');say(P(x('M0-19')))}]]},
 saidas:()=>F('m0fim')?[{t:x('M0-20'),to:'M2'}]:[{t:x('M0-21'),nao:x('M0-22')}]};

L.M2={nome:x('M2-01'),parte:x('M2-02'),enter(){S.luz='porao';S.data=x('M2-03');S.turno='manhã';
 say(P(x('M2-04'),
 x('M2-05'),x('M2-06')),'')},
 verbos:()=>[
 ['Olhar',[olha('afonso',x('M2-07'),x('M2-08')),
  olha('trouxa',x('M2-09'),x('M2-10')+(comRosario()?x('M2-11'):x('M2-12'))+x('M2-13')),
  olha('cav',x('M2-14'),x('M2-15'),()=>cod('Degredo'))]],
 ['Ouvir',()=>say(P(x('M2-16')))],
 ...(F('af2')?[]:[['Falar',[{t:x('M2-17'),do(){say(P(x('M2-18')));S.q='af2'}}]]]),
 ...(F('trouxa')?[]:[['Pegar',[{t:x('M2-19'),do(){set('trouxa');S.inv.camisa=1;S.inv.biscoito=1;say(P(x('M2-20')))}}]]]),
 ['Esperar',()=>{if(!F('esp2')){set('esp2');say(P(x('M2-21')))}else{rp(-1);say(P(x('M2-22')));S.q='puxado'}}]],
 saidas:()=>[{t:x('M2-23'),to:'M3'}]};
Q.af2=()=>[
 {t:x('Q-af2-01'),do(){set('af2');say(P(x('Q-af2-02')))}},
 {t:x('Q-af2-03'),do(){set('af2');S.af++;say(P(x('Q-af2-04')))}},
 {t:x('Q-af2-05'),do(){set('af2');S.af--;say(P(x('Q-af2-06')))}}];

Q.puxado=()=>[{t:x('Q-puxado-01'),do(){vai('M3')}}];
const ordem=()=>{if(S.lista)return;S.lista=1;S.resp={};avisa();say(P(x('ordem-01')))};
L.M3={nome:x('M3-01'),parte:x('M3-02'),enter(){S.luz='mar';set('monte');
 say(P(x('M3-03'),x('M3-04')),'')},
 verbos:()=>[
 ['Olhar',[olha('agua',x('M3-05'),x('M3-06')),
  olha('caixa',x('M3-07'),x('M3-08')),
  olha('monte',x('M3-09'),x('M3-10')),
  olha('praia',x('M3-11'),x('M3-12'))]],
 ['Ouvir',()=>say(P(x('M3-13'),x('M3-14'),x('M3-15'),x('M3-16')))],
 ...(S.lista?[]:[['Falar',[{t:x('M3-17'),do:ordem}]]]),
 ...(F('remo')&&F('guizo')?[]:[['Pegar',[...(F('remo')?[]:[{t:x('M3-18'),do(){set('remo');rp(1);say(P(x('M3-19')))}}]),
  ...(F('guizo')?[]:[{t:x('M3-20'),do(){set('guizo');S.inv.guizo=1;if(sorte()<.5){rp(-1);say(P(x('M3-21')))}else say(P(x('M3-22')))}}])]]])],
 saidas:()=>[{t:x('M3-23'),antes(){if(!S.lista)set('gritou')},to:'C1'}]};

const nT=(k,a,b)=>S.w[k]?b:a;
L.C1={nome:x('C1-01'),tupi:'parana',parte:'Praia',enter(){
 if(S.turno==='manhã'){S.luz='praia';
  say(P(x('C1-02'),x('C1-03'),x('C1-04')),'');
  if(F('gritou')&&!S.lista){say(P(x('C1-05')));ordem()}
 }else praiaTarde()},
 verbos(){const m=S.turno==='manhã';return[
 ['Olhar',[olha('rapaz',x('C1-06'),x('C1-07')),
  olha('canoas',x('C1-08'),x('C1-09')),
  olha('mar',x('C1-10'),x('C1-11'))]],
 ['Ouvir',()=>{say(P(m?x('C1-12'):x('C1-13'),x('C1-14'),x('C1-15'),x('C1-16')));ouve('karaiba');ouve('parana')}],
 ['Apontar',[aponta(x('C1-10'),x('C1-17'),'parana'),aponta(x('C1-18'),x('C1-19'),'ygara'),aponta(x('C1-20'),x('C1-21'),'aba'),aponta(x('C1-22'),x('C1-23'),'ybytyra'),aponta(x('C1-24'),x('C1-25'),'karaiba')]],
 ...dar()]
 .concat([['Esperar',()=>{if(m&&!F('velho'))S.f.nC1=9;else if(m)tarde();else gasta(3)}]])},
 saidas(){const m=S.turno==='manhã';return[
  m?{t:x('C1-26'),nao:x('C1-27')}:{t:x('C1-28'),to:'C3',curto:1},
  {t:x('C1-29'),nao:m?x('C1-30'):x('C1-31')},
  ...(m&&!F('voltar')?[{t:x('C1-32'),do(){set('voltar');rp(-1);say(P(x('C1-33')))}}]:[])]},
 depois(){if(S.turno==='manhã'&&!F('velho')&&(S.f.nC1=(S.f.nC1||0)+1)>=2&&!S.q){set('velho');
  say(P(x('C1-34'),
  comRosario()?x('C1-35'):x('C1-36'),
  x('C1-37'),x('C1-38')));S.q='velho'}}};
const dar=()=>{const i=[];
 if(S.inv.biscoito)i.push({t:x('dar-01'),do(){S.inv.biscoito=0;rt(1);say(P(x('dar-02')))}});
 if(S.inv.rosario)i.push({t:x('dar-03'),do(){S.inv.rosario=0;rt(1);say(P(x('dar-04')))}});
 if(S.inv.guizo)i.push({t:x('dar-05'),do(){S.inv.guizo=0;rt(1);say(P(x('dar-06')))}});
 return i.length?[['Dar',i]]:[]};
const velhoFim=()=>{say(P(x('velhoFim-01')));cod(x('velhoFim-02'));
 nota(F('ouro')?voz({fato:x('velhoFim-03'),fe:x('velhoFim-04'),duvida:x('velhoFim-05')}):voz({fato:x('velhoFim-03'),fe:x('velhoFim-06'),duvida:x('velhoFim-07')}))};
Q.velho=()=>[
 {t:x('Q-velho-01'),do(){set('ouro');rp(2);say(P(x('Q-velho-02')));velhoFim()}},
 {t:x('Q-velho-03'),do(){say(comRosario()?P(x('Q-velho-04'),x('Q-velho-05')):P(x('Q-velho-06'),x('Q-velho-07')));velhoFim()}},
 {t:x('Q-velho-08'),do(){rp(-1);say(P(x('Q-velho-09')));velhoFim()}}];
const praiaTarde=()=>{S.luz=S.turno==='tarde'?'tarde':'ocaso';say(P(x('praiaTarde-01')),'')};
const tarde=()=>{S.turno='tarde';S.passos=3;S.log=[];praiaTarde()};
const gasta=n=>{if(S.turno!=='tarde')return;S.passos-=n;if(S.passos<=0){S.turno=x('gasta-01');S.luz='ocaso';say(P(x('gasta-02')))}};

L.C3={nome:x('C3-01'),tupi:'y',parte:'Rio',enter(){S.luz=S.turno==='tarde'?'tarde':'ocaso';
 if(F('afogou')&&!F('voltou')){set('voltou');S.turno=x('C3-02');S.luz='ocaso';
  say(P(x('C3-03'),x('C3-04'),x('C3-05')),'');
  if(F('caderno')){S.notas.forEach(n=>n.b=1);if(S.lista)S.lista=2;say(x('C3-06'),'nota')}return}
 say(P(x('C3-07'),x('C3-08'),x('C3-09')),'')},
 verbos(){const v=[
 ['Olhar',[olha('mulh',x('C3-10'),x('C3-11')),
  olha('men',x('C3-12'),x('C3-13')),
  olha('barra',x('C3-14'),x('C3-15'))]],
 ['Ouvir',()=>{say(P(x('C3-16'),x('C3-17'),x('C3-18')));ouve('y');ouve('kunumi')}],
 ['Apontar',[aponta(x('C3-19'),x('C3-20'),'y'),aponta(x('C3-12'),x('C3-21'),'kunumi'),aponta(x('C3-22'),x('C3-23'),'kunha')]]];
 const f=[];
 if(!F('bebeu'))f.push({t:x('C3-24'),do(){set('bebeu');rt(1);say(P(x('C3-25')))}});
 if(!F('cabaca'))f.push({t:x('C3-26'),do(){set('cabaca');say(P(x('C3-27')));S.q='cabaca'}});
 if(S.turno==='tarde'){if(!F('afogou'))f.push({t:x('C3-28'),do(){say(P(x('C3-29')));S.q='barra'}});
 if(!F('rasa'))f.push({t:x('C3-30'),do(){set('rasa');say(P(x('C3-31')));gasta(1)}})}
 if(f.length)v.push(['Fazer',f]);
 if(S.turno==='tarde')v.push(['Esperar',()=>{if(!F('canoa')){set('canoa');say(P(x('C3-32'),x('C3-33'),x('C3-34')));S.q='canoa'}else gasta(3)}]);
 return v},
 saidas:()=>[{t:x('C3-35'),to:'A4',longo:1},...(S.turno==='tarde'?[{t:x('C3-36'),to:'C1',curto:1}]:[])]};
Q.cabaca=()=>[
 {t:x('Q-cabaca-01'),do(){rt(1);say(P(x('Q-cabaca-02')));ouve('kunha')}},
 {t:x('Q-cabaca-03'),do(){say(P(x('Q-cabaca-04')))}}];
Q.barra=()=>[
 {t:x('Q-barra-01'),do(){set('afogou');S.mortes++;say(P(x('Q-barra-02')));S.q='afunda'}},
 {t:x('Q-barra-03'),do(){say(P(x('Q-barra-04')))}}];
Q.afunda=()=>[{t:x('Q-afunda-01'),do(){vai('E1')}}];
const canoaFim=(k)=>{say(P(x('canoaFim-01')));cod(x('canoaFim-02'));
 nota(k?'':voz({fato:x('canoaFim-03'),fe:x('canoaFim-04'),duvida:x('canoaFim-05')}))};
Q.canoa=()=>[
 {t:x('Q-canoa-01'),do(){rt(1);say(P(x('Q-canoa-02')));canoaFim(1)}},
 {t:x('Q-canoa-03'),do(){say(P(x('Q-canoa-04')));canoaFim()}},
 {t:x('Q-canoa-05'),do(){rt(-1);say(P(x('Q-canoa-06')));canoaFim()}}];

L.E1={nome:'',parte:'Morte',enter(){S.luz='nada';S.f.turnoAntes=S.turno;S.turno='';
 say(P(x('E1-01'),x('E1-02'),
 x('E1-03'),S.rp>S.rt?x('E1-04'):S.rt>S.rp?x('E1-05'):x('E1-06')),'');S.q='morte'},verbos:()=>[],saidas:()=>[{t:x('E1-07'),to:'C3'}]};
Q.morte=()=>[
 {t:x('Q-morte-01'),do(){rp(1);say(P(x('Q-morte-02')))}},
 {t:x('Q-morte-03'),do(){rt(1);say(P(x('Q-morte-04')))}},
 {t:x('Q-morte-05'),do(){say(P(x('Q-morte-06')))}}];

L.A4={nome:x('A4-01'),tupi:'ko',get parte(){return S.turno==='amanhecer'?'Roça':'Taba'},enter(){
 if(S.turno!=='amanhecer'){S.turno=x('A4-02');S.luz='ocaso';say(P(x('A4-03'),x('A4-04')),'');return}
 S.luz='aurora';S.data=x('A4-05');
 say(P(x('A4-06'),x('A4-07')),'')},
 verbos(){const cinza=olha('cinza',x('A4-08'),x('A4-09'));
 if(S.turno!=='amanhecer')return[['Olhar',[cinza]]];
 const f=[];
 if((S.f.raiz||0)<3)f.push({t:[x('A4-10'),x('A4-11'),x('A4-12')][S.f.raiz||0],do(){const n=S.f.raiz=(S.f.raiz||0)+1;
  if(n===1)say(P(x('A4-13')));else if(n===2)say(P(x('A4-14')));
  else{rt(1);say(P(x('A4-15'),x('A4-16')));ouve('katu',3)}}});
 if(F('caderno')&&!S.resp.comem)f.push({t:x('A4-17'),do(){say(P(x('A4-18')));S.q='comem'}});
 if(F('ouviuA4')&&!F('reviu')&&F('caderno'))f.push({t:x('A4-19'),do(){say(P(x('A4-20')));S.q='glosa'}});
 return[['Olhar',[olha('raizes',x('A4-21'),x('A4-22')),cinza]],
 ['Ouvir',()=>{set('ouviuA4');say(P(x('A4-23'),x('A4-24'),x('A4-25'),x('A4-26'),x('A4-27')))}],
 ['Apontar',[aponta(x('A4-28'),x('A4-29'),'ko'),aponta(x('A4-30'),x('A4-31'),'manioka')]],
 ...(f.length?[['Fazer',f]]:[]),
 ['Esperar',()=>{say(P(x('A4-32'),x('A4-33')));S.q='trombeta'}]]},
 saidas:()=>S.turno==='amanhecer'?[{t:x('A4-34'),nao:x('A4-35')}]:[{t:x('A4-36'),to:'A1',curto:1}]};
Q.comem=()=>[
 {t:x('Q-comem-01'),do(){S.resp.comem=x('Q-comem-02');cod('Roça');say(P(x('Q-comem-03')))}},
 {t:x('Q-comem-04'),do(){S.resp.comem=x('Q-comem-05');rp(1);cod('Roça');say(P(x('Q-comem-06')))}}];
Q.glosa=()=>[x('Q-glosa-01'),'vieste?',x('Q-glosa-02')].map(g=>({t:x('Q-glosa-03')+cap(g)+x('Q-glosa-04'),do(){set('reviu');S.w.ereiupe=g;say(P(x('Q-glosa-05',{g})))}}));
const acaba=t=>{S.fim=t;say(P(t))};
Q.trombeta=()=>[
 {t:x('Q-trombeta-01'),do(){rp(1);acaba(x('Q-trombeta-02'))}},
 {t:x('Q-trombeta-03'),do(){rt(1);acaba(x('Q-trombeta-04'))}},
 {t:x('Q-trombeta-05'),do(){rp(-2);acaba(x('Q-trombeta-06'))}}];

L.A1={nome:x('A1-01'),tupi:'okara',parte:'Taba',enter(){S.luz='ocaso';
 say(P(x('A1-02'),x('A1-03'),x('A1-04')),'');S.q='choro'},
 verbos(){const n=S.turno==='noite',f=[];
 if(!F('comida'))f.push({t:x('A1-05'),do(){set('comida');rt(1);say(P(x('A1-06')))}},{t:x('A1-07'),do(){set('comida');rt(-1);say(P(x('A1-08')))}});
 if(F('caderno')&&S.lista&&!S.resp.ouro)f.push({t:x('A1-09'),do(){say(P(x('A1-10')));S.q='ouroA1'}});
 return[
 ['Olhar',[olha('casas',x('A1-11'),x('A1-12')),olha('fogo',x('A1-13'),x('A1-14')),
  olha('maior',x('A1-15'),x('A1-16')),olha('enf',x('A1-17'),x('A1-18'))]],
 ['Ouvir',()=>{say(P(x('A1-19'),x('A1-20')));['okara','taba','tata'].forEach(k=>ouve(k))}],
 ['Apontar',[aponta(x('A1-21'),x('A1-22'),'okara'),aponta(x('A1-23'),x('A1-24'),'taba'),aponta(x('A1-25'),x('A1-26'),'oka'),aponta(x('A1-13'),x('A1-27'),'tata'),aponta(x('A1-28'),x('A1-29'),'pira'),...(F('o-maior')?[aponta(x('A1-30'),x('A1-31'),'morubixaba')]:[])]],
 ...(f.length?[['Fazer',f]]:[]),
 ...(n?[]:[['Esperar',()=>{S.turno='noite';S.luz='noite';say(P(x('A1-32')))}]])]},
 saidas:()=>[S.turno==='noite'?{t:x('A1-33'),to:'A3',curto:1}:{t:x('A1-34'),nao:x('A1-35')},
  {t:x('A1-36'),visto:F('porta'),do(){set('porta');say(P(x('A1-37')))}}]};
Q.choro=()=>{const fim=()=>cod(x('Q-choro-01'));return[
 {t:x('Q-choro-02'),do(){rt(1);say(P(x('Q-choro-03')));fim()}},
 {t:x('Q-choro-04'),do(){rt(2);say(P(x('Q-choro-05')));fim()}},
 {t:x('Q-choro-06'),do(){rt(-1);say(P(x('Q-choro-07')));fim()}},
 {t:x('Q-choro-08'),do(){rt(-2);say(P(x('Q-choro-09')));fim()}}]};
Q.ouroA1=()=>[
 {t:x('Q-ouroA1-01'),do(){S.resp.ouro=x('Q-ouroA1-02');say(P(x('Q-ouroA1-03')))}},
 {t:x('Q-ouroA1-04'),do(){S.resp.ouro=x('Q-ouroA1-05');rp(1);say(P(x('Q-ouroA1-06')))}}];

L.A3={nome:x('A3-01'),tupi:'oka',parte:'Taba',enter(){S.luz='noite';S.turno='noite';
 say(P(x('A3-02'),x('A3-03'),x('A3-04'),x('A3-05'),x('A3-06')),'');
 S.w.ereiupe=W.ereiupe[1];say(F('caderno')?x('A3-07'):x('A3-08'),'nota');S.q='ereiupe'},
 verbos:()=>[
 ['Olhar',[olha('rede',x('A3-09'),x('A3-10')),
  olha('velho',x('A3-11'),x('A3-12')),
  olha('fresta',x('A3-13'),x('A3-14'))]],
 ['Ouvir',()=>say(P(x('A3-15')))],
 ['Apontar',[aponta(x('A3-09'),x('A3-16'),'ini',1),aponta(x('A3-17'),x('A3-18'),'iasy',1),{t:x('A3-19'),visto:F('kvelho'),do(){set('kvelho');say(P(x('A3-20')));ouve('karaiba')}}]],
 ['Dormir',()=>{say(P(x('A3-21')));S.q='acorda'}]],
 saidas:()=>[{t:x('A3-22'),visto:F('sair'),do(){set('sair');say(P(x('A3-23')))}}]};
Q.ereiupe=()=>[
 {t:x('Q-ereiupe-01'),do(){say(P(x('Q-ereiupe-02'),x('Q-ereiupe-03')))}},
 {t:x('Q-ereiupe-04'),do(){say(P(x('Q-ereiupe-05')))}},
 {t:x('Q-ereiupe-06'),do(){rt(-1);say(P(x('Q-ereiupe-07')))}},
 ...(S.rt>=4?[{t:x('Q-ereiupe-08'),do(){rt(2);set('paaiur');say(P(x('Q-ereiupe-09')))}}]:[])];
Q.acorda=()=>[{t:x('Q-acorda-01'),do(){S.turno='amanhecer';vai('A4')}}];


/* ---------- Percurso ---------- */
export const vai=id=>{S.at=id;S.log=[];S.vb=null;S.q=null;if(!S.vis.includes(id))S.vis.push(id);L[id].enter();S.novas=0};
/* executa uma ação e devolve os blocos de texto que ela acrescentou */
export const agir=fn=>{const n=S.log.length,at=S.at;fn();if(S.at===at){if(L[at].depois&&!S.fim)L[at].depois();S.novas=S.log.length>n?n:S.log.length-1}return S.log.slice(S.at===at&&S.log.length>n?n:0)};
export const escolhe=o=>agir(()=>{S.q=null;S.vb=null;o.do()});
export const sai=o=>agir(()=>{if(o.do){S.vb=null;o.do();return}o.antes&&o.antes();
 if(o.curto&&S.turno==='tarde'){S.passos--;if(S.passos<=0)S.turno='fim de tarde'}
 if(o.longo)S.turno='fim de tarde';vai(o.to)});
export const nomeia=n=>agir(()=>{S.nome=n;S.inv.rosario=1;say(P(x('nome-01'),x('nome-02')));S.q='desp'});
export const nomeLugar=id=>{const l=L[id];return l.tupi&&S.w[l.tupi]?cap(W[l.tupi][0]):l.nome};
export const comeca=()=>{S=novo();vai('P1')};
/* entrada direta na praia, para a prova da etapa 2: mesmo estado do atalho "Dia 1" do protótipo */
export const naPraia=()=>{S=novo();S.nome='Martim';S.inv.rosario=1;S.inv.camisa=1;S.inv.biscoito=1;S.cam='confia';S.data='25 de abril, talvez';S.turno='manhã';S.f.caderno=1;S.lista=1;S.f.monte=1;S.vis=['M2','M3'];
 S.notas=[{t:'21 de abril. Ervas no mar.',b:0},{t:'22 de abril. Terra.',b:0}];vai('C1')};
