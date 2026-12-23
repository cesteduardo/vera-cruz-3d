// Texto, verbos, escolhas, mapa e caderno. Serve ao 3D e ao modo texto com o mesmo percurso.
import * as H from './historia.js';import {rosa,NOS as N,ROTA as V,atlantico,terra,linha,leguas} from './carta.js';import {roteiro,veste,NOME} from './conversa.js';
const $=i=>document.getElementById(i),TECLA={Olhar:'o',Ouvir:'u',Falar:'v',Apontar:'p',Dar:'r',Pegar:'g',Fazer:'f',Esperar:'t',Dormir:'n'};
export const criaInterface=(cb)=>{const U={fila:[],tresD:false,inteiro:false,ops:[],verbo:null,alvo:null,aberto:false,face:null,dito:''};const CH='vera-cruz-3d-1';let teclas={},rel=0;
 const salva=()=>{try{localStorage.setItem(CH,JSON.stringify(H.S))}catch{}};U.salvo=()=>{try{const g=JSON.parse(localStorage.getItem(CH));return g&&H.L[g.at]&&g.log.length?g:null}catch{return null}};U.apaga=()=>{try{localStorage.removeItem(CH)}catch{}};
 const pars=b=>b.flatMap(l=>l.c==='nota'?[{h:`<p>${l.h}</p>`,c:'nota'}]:l.h.split(/(?=<p>)/).filter(Boolean).map(h=>({h,c:l.c})));
 /* um trecho por vez; `ini` marca onde o parágrafo começa */
 const trechos=l=>l.flatMap(p=>(p.c==='nota'?[{h:p.h.slice(3,-4)}]:roteiro(p.h.replace(/^<p[^>]*>|<\/p>$/g,''),U.tresD?0:260)).map((t,i)=>({...t,c:p.c,ini:!i})));
 U.recebe=(b,novo)=>{const l=pars(b);U.verbo=null;if(novo){$('lidos').textContent='';atual=null}if(U.inteiro){U.fila.push(...l);tudo()}else{U.fila.push(...trechos(l));proximo()}};
 const cab=()=>{$('lugar').textContent=H.nomeLugar(H.S.at);$('quando').textContent=[H.S.data,H.S.turno].filter(Boolean).join(', ')};
 /* o trecho atual fica embaixo; o que já foi lido sobe e escurece, com os parágrafos refeitos. Na praia, o lugar de cima é da imagem */
 const CL=document.body.classList;let atual=null;const sobe=(h,ini,c)=>{const L=$('lidos');if(ini||!L.lastChild){const p=document.createElement('p');p.className=c||'';L.append(p)}L.lastChild.innerHTML+=(L.lastChild.innerHTML?' ':'')+h;$('antes').scrollTop=1e6},guarda=()=>{if(atual)sobe(atual.h,atual.ini,atual.c);atual=null},dito=t=>{U.dito='';$('dito').textContent=t};
 const mostra=p=>{const T=$('texto');const f=/^—/.test(p.h);T.className=f?'fala':'';T.innerHTML=f?`<b class="so">${NOME[p.quem]||''}</b><p>${veste(p.h)}</p>`:`<div class="${p.c==='nota'?'nota':''}"><p>${p.h}</p></div>`};
 const proximo=()=>{const p=U.fila.shift(),T=$('texto');CL.remove('pergunta');if(p||!H.S.q)guarda();if(!p){if(!H.S.q){T.className='lido';dito('');if(U.face)cb.encara(U.face);else cb.fim&&cb.fim()}opcoes();return}
  if(p.quem&&p.quem!==U.face)U.face=null;if(U.dito){sobe(U.dito,1);dito(U.dito)}else dito('');mostra(p);atual=p;U.lendo=true;$('opcoes').innerHTML=`<button class="segue" id="segue">${U.fila.length?'Continuar':'Seguir'} <kbd>E</kbd></button>`;$('segue').onclick=avanca;teclas={e:avanca,enter:avanca,' ':avanca};cb.trecho&&cb.trecho(p);painel()};
 const avanca=()=>{U.lendo=false;proximo()};U.avanca=avanca;
 const tudo=()=>{const n=U.fila.length;CL.remove('pergunta');dito('');$('texto').className='';const L=pars(H.S.log);$('texto').innerHTML=L.map((p,i)=>`<div class="${p.c==='nota'?'nota':''} ${i<L.length-n?'antes':''}" data-i="${i}">${p.h}</div>`).join('');U.fila=[];U.lendo=false;opcoes();const e=$('texto').querySelector(`[data-i="${L.length-n}"]`);if(e&&n<L.length)scrollTo({top:e.getBoundingClientRect().top+scrollY-120,behavior:U.calmo?'auto':'smooth'});else scrollTo(0,0)};
 const faz=(fn)=>{const at=H.S.at,b=fn();salva();if(H.S.at!==at){cab();cb.muda&&cb.muda(at,H.S.at);U.fila=[]}else cab();cb.depois&&cb.depois();U.recebe(H.S.at!==at?H.S.log:b,H.S.at!==at)};
 U.faz=faz;
 const li=(o,fn,n)=>{if(o.nao)return`<div class="op nao"><i aria-hidden="true">·</i><span>${o.t}<em>${o.nao}</em></span></div>`;teclas[n]=()=>fn(o);return`<button class="op${o.visto?' visto':''}" data-n="${n}" aria-keyshortcuts="${n}"><i aria-hidden="true">${n}</i><span>${o.t}</span></button>`};
 const liga=()=>$('opcoes').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>teclas[b.dataset.n]());
 const opcoes=()=>{teclas={};U.lendo=false;const A=$('opcoes');cab();painel();if(H.S.fim){A.innerHTML=`<p class="fimt">${resumo()}</p><button class="segue" id="segue">Voltar ao início</button>`;$('segue').onclick=()=>{U.apaga();location.reload()};return}
  if(H.S.q){const o=H.Q[H.S.q]();if(o.pede){A.innerHTML='<form id="fn"><label for="nome">Como você se chama?</label><input id="nome" maxlength="24" autocomplete="off" required><button class="segue">Dizer o nome</button></form>';$('fn').onsubmit=e=>{e.preventDefault();const n=$('nome').value.trim();if(n)faz(()=>H.nomeia(n))};$('nome').focus();return}
   let k=0;U.face=null;CL.add('pergunta');if(U.tresD)cb.pergunta();A.innerHTML=`<div class="escolha">${o.map(x=>li(x,y=>{cb.escolha&&cb.escolha(H.S.q,o.indexOf(y));U.dito=/^“/.test(y.t)?y.t:'';faz(()=>H.escolhe(y))},++k)).join('')}</div>`;liga();return}
  const cara=U.tresD&&U.face,vs=cara?H.L[H.S.at].verbos().filter(v=>v[0]!=='Esperar').map(v=>v[0]==='Olhar'?['Olhar',()=>v[1].find(o=>o.t===H.x('C1-06')).do()]:v):H.L[H.S.at].verbos(),sa=H.L[H.S.at].saidas();let h='<div class="verbos">';
  vs.forEach(([v,x])=>{const t=TECLA[v]||v[0].toLowerCase(),f=()=>{if(typeof x==='function')faz(()=>H.agir(x));else{U.verbo=U.verbo===v?null:v;opcoes()}};teclas[t]=f;h+=`<button data-n="${t}" ${typeof x!=='function'?`aria-expanded="${U.verbo===v}"`:''}>${v}<kbd>${t.toUpperCase()}</kbd></button>`});
  if(cara){teclas.x=()=>U.afasta();h+='<button data-n="x">Afastar-se<kbd>X</kbd></button>'}else if(!U.inteiro&&vs.length){teclas.c=()=>{U.verbo=U.verbo==='Caminhos'?null:'Caminhos';opcoes()};h+=`<button data-n="c" aria-expanded="${U.verbo==='Caminhos'}">Caminhos<kbd>C</kbd></button>`}h+='</div>';let k=0;const ab=vs.find(v=>v[0]===U.verbo);
  if(ab&&typeof ab[1]!=='function')h+='<div class="lista">'+ab[1].map(o=>li(o,y=>faz(()=>H.agir(()=>y.do())),++k)).join('')+'</div>';
  if(U.inteiro||!vs.length||U.verbo==='Caminhos'&&!cara)h+=`<div class="lista">${U.inteiro&&vs.length?'<h2>Caminhos</h2>':''}${sa.map(o=>li(o,y=>faz(()=>H.sai(y)),o.nao?0:++k)).join('')}</div>`;
  A.innerHTML=h;liga();mira(U.alvo,1)};
 U.opcoes=opcoes;U.encara=q=>{U.face=q;U.verbo=null;cb.encara(q);opcoes()};U.afasta=()=>{if(!U.face)return;U.face=null;U.verbo=null;cb.fim&&cb.fim();opcoes()};
 /* gesto a partir do que está no centro da visão */
 const mira=(a,forca)=>{if(a===U.alvo&&!forca)return;U.alvo=a;const M=$('mira');if(!a||U.lendo||U.face||H.S.q||H.S.fim){M.innerHTML='';delete teclas.e;return}const o=cb.gestos(a);if(!o.length){M.innerHTML='';delete teclas.e;return}
  M.innerHTML=`<b>${a.nome()}</b>`+o.map((g,i)=>`<span><kbd>${i?g.k.toUpperCase():'E'}</kbd> ${g.v}${g.nao?`: <em>${g.nao}</em>`:''}</span>`).join('');o.forEach((g,i)=>{if(!g.nao){if(!i)teclas.e=g.f;else teclas['x'+g.k]=g.f}});U.gestos=o};
 U.mira=a=>mira(a);
 /* teclado */
 addEventListener('keydown',e=>{if(!U.aberto||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='tab'){e.preventDefault();$('painel').classList.contains('on')?fecha():abre();return}if(k==='escape'){fecha();return}if($('painel').classList.contains('on')||$('ajustes').classList.contains('on'))return;if((k==='enter'||k===' ')&&e.target.tagName==='BUTTON')return;const f=teclas['x'+k]&&U.alvo&&!U.verbo?teclas['x'+k]:teclas[k];if(f&&!e.repeat){e.preventDefault();f()}});
 const abre=()=>{painel();$('painel').classList.add('on');document.exitPointerLock?.();$('fechar').focus()},fecha=()=>{$('painel').classList.remove('on')};U.abre=abre;$('fechar').onclick=fecha;$('babre').onclick=abre;
 /* agulha de marear: a rosa gira com o olhar. Norte à direita de quem encara a mata */
 $('agulha').innerHTML=`<svg viewBox="-66 -74 132 140"><g id="flor">${rosa(0,0,46)}</g><path class="rumo" d="M-5-73H5L0-62Z"/></svg>`;const FL=$('flor'),RT=Array.from({length:240},(_,i)=>`rotate(${i*1.5}deg)`);let ru=-1;U.rumo=y=>{const k=((Math.round((90+y*57.29578)/1.5)%240)+240)%240;if(k!==ru){ru=k;FL.style.transform=RT[k]}};
 /* mapa e caderno */
 const AR=[['M2','M3'],['M3','C1'],['C1','C3'],['C1','A1'],['C3','A4'],['A4','A1'],['A1','A3']];
 const mapa=()=>{const S=H.S,via=V.findIndex(v=>v[0]===S.at),M=$('mapa');M.classList.toggle('largo',via>=0||S.at==='E1');
  /* na travessia, a carta do Atlântico com a rota já navegada */
  if(via>=0||S.at==='E1'){M.setAttribute('viewBox','12 12 726 538');const v=V.slice(0,via+1);return atlantico({id:'mp',terra:via===6?1:0,nomes:0,larg:726,sobre:via<0?'':`<path d="${linha(v)}" class="rota"/>`+v.map((p,i)=>`<circle cx="${p[1]}" cy="${p[2]}" r="${i===via?10:6}" class="${i===via?'aq':p[0]==='F3'?'va':'no'}"/><text x="${p[1]+(i===6?18:-17)}" y="${p[2]+7}" text-anchor="${i===6?'start':'end'}">${p[3]}</text>`).join('')})+leguas(440,520)}
  M.setAttribute('viewBox','0 0 400 340');const vis=id=>S.vis.includes(id);let h='';
  AR.forEach(([a,b])=>{if(vis(a)&&vis(b))h+=`<path d="M${N[a]}L${N[b]}" class="ln"/>`});if(S.lista&&!vis('A1'))h+='<circle cx="112" cy="192" r="7" class="va" stroke-dasharray="2 3"/><text x="112" y="216" text-anchor="middle">aldeia?</text>';
  Object.keys(N).filter(vis).forEach(id=>{const[x,y]=N[id],E={A1:[-4,-36],A3:[0,24],A4:[0,20],C1:[-13,-9],C3:[-13,-9],M3:[13,18],M2:[-12,24]}[id],an={C1:'end',C3:'end',M3:'start'}[id]||'middle',n=id==='M2'?'Nau':id==='A1'&&!S.w.okara?'Terreiro':id==='A3'&&!S.w.oka?'Casa':H.nomeLugar(id);h+=`<circle cx="${x}" cy="${y}" r="${id===S.at?6.5:4}" class="${id===S.at?'aq':'no'}"/><text x="${x+E[0]}" y="${y+E[1]}" text-anchor="${an}">${n}</text>`});
  return terra(vis,S.f.monte?(S.w.ybytyra?'Ybytyra':'Monte Pascoal'):'',0,{sobre:h})};
 const borra=(t,s)=>[...t].map((c,i)=>/\p{L}/u.test(c)&&((i*7+s*5+t.length)%3===0)?'\u2009·':c).join('');
 const frRP=()=>H.S.rp>=4?'Os da nau contam com você.':H.S.rp>0?'Os da nau sabem que você existe.':H.S.rp===0?'Os da nau o têm por carga.':'Os da nau já o dão por perdido.';
 const frRT=()=>!H.S.vis.includes('C1')?'Do outro lado, ninguém sabe que você existe. Este lugar ainda está vazio.':H.S.rt>=5?'Na aldeia, abrem espaço quando você chega.':H.S.rt>0?'Os da terra o olham e não se afastam.':'Os da terra o observam de longe.';
 const palavras=()=>Object.keys(H.W).filter(k=>k in H.S.w||H.S.ex[k]);
 const painel=()=>{const S=H.S;$('mapa').innerHTML=mapa();let h='';if(S.f.caderno){h+='<h2>Caderno</h2>'+(S.notas.length?S.notas.map((n,i)=>n.t?`<p class="cad">${n.b?borra(n.t,i):n.t}</p>`:'<p class="cad branco" aria-label="Página em branco"></p>').join(''):'<p>As páginas estão em branco.</p>');
   if(S.lista)h+='<h3>O que o capitão quer saber</h3><ul>'+[['onde','Onde dormem',1],['comem','O que comem',0],['guardam','O que guardam',1],['ouro','Se têm ouro',0]].map(([k,t,b],i)=>`<li><span>${S.lista===2&&b?borra(t,i):t}</span><span>${S.resp[k]||'—'}</span></li>`).join('')+'</ul>'}
  const c=[['rosario','o rosário'],['camisa','uma camisa de linho'],['biscoito','meio biscoito'],['guizo','um guizo']].filter(x=>S.inv[x[0]]).map(x=>x[1]);if(c.length)h+=`<h3>O que você carrega</h3><p>${H.cap(c.join(', '))}.</p>`;
  const p=palavras();if(p.length)h+='<h2>Palavras</h2><ul>'+p.map(k=>`<li><b>${H.W[k][0]}</b><span>${S.w[k]||'ouvida, ainda sem sentido'}</span></li>`).join('')+'</ul>';h+=`<h2>Quem reconhece você</h2><p>${frRP()}</p><p>${frRT()}</p>`;
  if(S.cod.length)h+='<h2>Códice</h2>'+S.cod.map(t=>`<h3>${t}</h3><p>${t==='A canoa'?'Assim escreveram: nenhum cronista registra. Assim se conta: a quem chegou ontem, não se conta.':'Verbete ainda por escrever'}</p>`).join('');$('cad').innerHTML=h};
 const resumo=()=>`${Object.keys(H.S.w).length} de 20 palavras. ${frRP()} ${frRT()}`;
 /* três vistas: com imagem, sem imagem (um trecho por vez) e o texto inteiro, para quem prefere rolar */
 U.vista=(tresD,inteiro=U.inteiro)=>{U.tresD=tresD;U.inteiro=inteiro;if(!tresD)U.face=null;CL.toggle('tresd',tresD);CL.toggle('passo',!tresD&&!inteiro);CL.toggle('texto',!tresD&&inteiro)};
 /* refaz a página a partir do registro: tudo o que já veio sobe, menos o último trecho */
 const repoe=()=>{$('lidos').textContent='';atual=null;const l=trechos(pars(H.S.log));while(l.length>1){const t=l.shift();sobe(t.h,t.ini,t.c)}U.fila=l;proximo()};
 U.inicia=(tresD,inteiro,volta)=>{U.vista(tresD,inteiro);U.aberto=true;cab();U.fila=[];if(volta&&!tresD&&!inteiro)repoe();else U.recebe(H.S.log,1);salva()};
 U.modo=(tresD,inteiro)=>{U.vista(tresD,inteiro);U.verbo=null;if(inteiro){U.fila=pars(H.S.log);tudo()}else if(tresD){U.fila=[];opcoes()}else repoe()};
 /* quando as respostas ocupam mais altura, o fim do que foi lido continua à vista */
 new ResizeObserver(()=>{$('antes').scrollTop=1e6}).observe($('antes'));
 /* clicar no preto também segue */
 for(const q of['antes','corpo'])$(q).addEventListener('click',e=>{if(U.lendo&&!U.inteiro&&!e.target.closest('button,input')&&getSelection().isCollapsed)avanca()});return U};
