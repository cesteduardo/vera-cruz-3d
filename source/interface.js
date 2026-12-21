// Texto, verbos, escolhas, mapa e caderno. Serve ao 3D e ao modo texto com o mesmo percurso.
import * as H from './historia.js';
const $=i=>document.getElementById(i),TECLA={Olhar:'o',Ouvir:'u',Falar:'v',Apontar:'p',Dar:'r',Pegar:'g',Fazer:'f',Esperar:'t',Dormir:'n'};
export const LUZTEXTO={restelo:'#4b5f58',mar:'#0f4c55',porao:'#1e1613',praia:'#ffffff',tarde:'#cde2bd',ocaso:'#8c2a1b',noite:'#15172f',aurora:'#e1ebae',nada:'#3a3c3d'};
export const criaInterface=(cb)=>{const U={fila:[],tresD:false,ops:[],verbo:null,alvo:null,aberto:false};const CH='vera-cruz-3d-1';let teclas={},rel=0;
 const salva=()=>{try{localStorage.setItem(CH,JSON.stringify(H.S))}catch{}};U.salvo=()=>{try{const g=JSON.parse(localStorage.getItem(CH));return g&&H.L[g.at]&&g.log.length?g:null}catch{return null}};U.apaga=()=>{try{localStorage.removeItem(CH)}catch{}};
 const pars=b=>b.flatMap(l=>l.c==='nota'?[{h:`<p>${l.h}</p>`,c:'nota'}]:l.h.split(/(?=<p>)/).filter(Boolean).map(h=>({h,c:l.c})));
 U.recebe=b=>{U.fila.push(...pars(b));U.verbo=null;if(U.tresD)proximo();else tudo()};
 const cab=()=>{$('lugar').textContent=H.nomeLugar(H.S.at);$('quando').textContent=[H.S.data,H.S.turno].filter(Boolean).join(', ');document.body.dataset.luz=H.S.luz};
 /* 3D: um parágrafo por vez, no ritmo do jogador */
 const proximo=()=>{const p=U.fila.shift();if(!p){$('texto').classList.add('lido');opcoes();return}$('texto').classList.remove('lido');$('texto').innerHTML=`<div class="${p.c==='nota'?'nota':''}">${p.h}</div>`;U.lendo=true;$('opcoes').innerHTML=U.fila.length||1?`<button class="segue" id="segue">${U.fila.length?'Continuar':'Seguir'} <kbd>E</kbd></button>`:'';$('segue').onclick=avanca;teclas={e:avanca,enter:avanca,' ':avanca};cb.paragrafo&&cb.paragrafo(p.h);painel()};
 const avanca=()=>{U.lendo=false;proximo()};U.avanca=avanca;
 const tudo=()=>{const n=U.fila.length;$('texto').classList.remove('lido');const L=pars(H.S.log);$('texto').innerHTML=L.map((p,i)=>`<div class="${p.c==='nota'?'nota':''} ${i<L.length-n?'antes':''}" data-i="${i}">${p.h}</div>`).join('');U.fila=[];U.lendo=false;opcoes();const e=$('texto').querySelector(`[data-i="${L.length-n}"]`);if(e&&n<L.length)scrollTo({top:e.getBoundingClientRect().top+scrollY-120,behavior:U.calmo?'auto':'smooth'});else scrollTo(0,0)};
 const faz=(fn)=>{const at=H.S.at,b=fn();salva();if(H.S.at!==at){cab();cb.muda&&cb.muda(at,H.S.at);if(!U.tresD)U.fila=[]}else cab();cb.depois&&cb.depois();U.recebe(H.S.at!==at?H.S.log:b)};
 U.faz=faz;
 const li=(o,fn,n)=>{if(o.nao)return`<div class="op nao"><i>·</i><span>${o.t}<em>${o.nao}</em></span></div>`;teclas[n]=()=>fn(o);return`<button class="op${o.visto?' visto':''}" data-n="${n}"><i>${n}</i><span>${o.t}</span></button>`};
 const liga=()=>$('opcoes').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>teclas[b.dataset.n]());
 const opcoes=()=>{teclas={};U.lendo=false;const A=$('opcoes');cab();painel();if(H.S.fim){A.innerHTML=`<p class="fimt">${resumo()}</p><button class="segue" id="segue">Voltar ao início</button>`;$('segue').onclick=()=>{U.apaga();location.reload()};return}
  if(H.S.q){const o=H.Q[H.S.q]();if(o.pede){A.innerHTML='<form id="fn"><label for="nome">Como você se chama?</label><input id="nome" maxlength="24" autocomplete="off" required><button class="segue">Dizer o nome</button></form>';$('fn').onsubmit=e=>{e.preventDefault();const n=$('nome').value.trim();if(n)faz(()=>H.nomeia(n))};$('nome').focus();return}
   let k=0;A.innerHTML=`<div class="escolha">${o.map(x=>li(x,y=>{cb.escolha&&cb.escolha(H.S.q,o.indexOf(y));faz(()=>H.escolhe(y))},++k)).join('')}</div>`;liga();return}
  const vs=H.L[H.S.at].verbos(),sa=H.L[H.S.at].saidas();let h='<div class="verbos">';
  vs.forEach(([v,x])=>{const t=TECLA[v]||v[0].toLowerCase(),f=()=>{if(typeof x==='function')faz(()=>H.agir(x));else{U.verbo=U.verbo===v?null:v;opcoes()}};teclas[t]=f;h+=`<button data-n="${t}" ${typeof x!=='function'?`aria-expanded="${U.verbo===v}"`:''}>${v}<kbd>${t.toUpperCase()}</kbd></button>`});
  teclas.c=()=>{U.verbo=U.verbo==='Caminhos'?null:'Caminhos';opcoes()};if(U.tresD)h+=`<button data-n="c" aria-expanded="${U.verbo==='Caminhos'}">Caminhos<kbd>C</kbd></button>`;h+='</div>';let k=0;const ab=vs.find(v=>v[0]===U.verbo);
  if(ab&&typeof ab[1]!=='function')h+='<div class="lista">'+ab[1].map(o=>li(o,y=>faz(()=>H.agir(()=>y.do())),++k)).join('')+'</div>';
  if(!U.tresD||U.verbo==='Caminhos')h+=`<div class="lista">${U.tresD?'':'<h2>Caminhos</h2>'}${sa.map(o=>li(o,y=>faz(()=>H.sai(y)),o.nao?0:++k)).join('')}</div>`;
  A.innerHTML=h;liga();mira(U.alvo,1)};
 U.opcoes=opcoes;
 /* gesto a partir do que está no centro da visão */
 const mira=(a,forca)=>{if(a===U.alvo&&!forca)return;U.alvo=a;const M=$('mira');if(!a||U.lendo||H.S.q||H.S.fim){M.innerHTML='';delete teclas.e;return}const o=cb.gestos(a);if(!o.length){M.innerHTML='';delete teclas.e;return}
  M.innerHTML=`<b>${a.nome()}</b>`+o.map((g,i)=>`<span><kbd>${i?g.k.toUpperCase():'E'}</kbd> ${g.v}${g.nao?`: <em>${g.nao}</em>`:''}</span>`).join('');o.forEach((g,i)=>{if(!g.nao){if(!i)teclas.e=g.f;else teclas['x'+g.k]=g.f}});U.gestos=o};
 U.mira=a=>mira(a);
 /* teclado */
 addEventListener('keydown',e=>{if(!U.aberto||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='tab'){e.preventDefault();$('painel').classList.contains('on')?fecha():abre();return}if(k==='escape'){fecha();return}if($('painel').classList.contains('on')||$('ajustes').classList.contains('on'))return;if((k==='enter'||k===' ')&&e.target.tagName==='BUTTON')return;const f=teclas['x'+k]&&U.alvo&&!U.verbo?teclas['x'+k]:teclas[k];if(f&&!e.repeat){e.preventDefault();f()}});
 const abre=()=>{painel();$('painel').classList.add('on');document.exitPointerLock?.();$('fechar').focus()},fecha=()=>{$('painel').classList.remove('on')};U.abre=abre;$('fechar').onclick=fecha;$('babre').onclick=abre;
 /* mapa e caderno, como no protótipo */
 const N={M2:[352,58],M3:[322,118],C1:[262,150],C3:[252,232],A4:[166,262],A1:[118,186],A3:[164,112]},AR=[['M2','M3'],['M3','C1'],['C1','C3'],['C1','A1'],['C3','A4'],['A4','A1'],['A1','A3']];
 const V=[['P1',350,40,'Restelo'],['F1',296,96,'Canárias'],['F2',256,152,'São Nicolau'],['F3',222,196,'falta uma nau'],['F4',160,226,'dias iguais'],['F5',98,254,'ervas'],['M0',46,288,'terra']];
 const mapa=()=>{const S=H.S;let h='';if(S.at==='E1')return'<rect width="400" height="320" class="ag"/><circle cx="200" cy="160" r="7"/>';const via=V.findIndex(v=>v[0]===S.at);
  if(via>=0){const v=V.slice(0,via+1);return`<rect width="400" height="320" class="ag"/><path d="M${v.map(p=>p[1]+' '+p[2]).join('L')}" class="ln" stroke-dasharray="2 6"/>`+v.map((p,i)=>`<circle cx="${p[1]}" cy="${p[2]}" r="${i===via?8:5}" class="${i===via?'aq':p[0]==='F3'?'va':''}"/><text x="${p[1]-14+(i===6?28:0)}" y="${p[2]+(i===6?-12:5)}" text-anchor="${i===6?'start':'end'}">${p[3]}</text>`).join('')}
  const vis=id=>S.vis.includes(id);h='<path d="M302 0C288 40 312 84 288 128S276 196 292 236 270 290 280 320H400V0Z" class="ag"/>';
  if(S.f.monte)h+=`<g class="rumo">${Array.from({length:13},(_,i)=>{const a=(-35+i*11)*Math.PI/180;return`<path d="M44 66L${44+520*Math.cos(a)} ${66+520*Math.sin(a)}"/>`}).join('')}</g><path d="M10 74C16 46 28 32 44 32S74 46 80 74Z"/><text x="10" y="94">${S.w.ybytyra?'Ybytyra':'Monte Pascoal'}</text>`;
  AR.forEach(([a,b])=>{if(vis(a)&&vis(b))h+=`<path d="M${N[a]}L${N[b]}" class="ln"/>`});if(S.lista&&!vis('A1'))h+='<circle cx="118" cy="186" r="7" class="va" stroke-dasharray="2 3"/><text x="118" y="210" text-anchor="middle">aldeia?</text>';
  Object.keys(N).filter(vis).forEach(id=>{const[x,y]=N[id],E={A1:[-13,20],A3:[0,-15],A4:[0,27],C1:[-14,-12],C3:[14,24],M3:[14,6],M2:[0,-15]}[id],an={C1:'end',A1:'end',C3:'start',M3:'start'}[id]||'middle',n=id==='M2'?'Nau':id==='A1'&&!S.w.okara?'Terreiro':id==='A3'&&!S.w.oka?'Casa':H.nomeLugar(id);h+=`<circle cx="${x}" cy="${y}" r="7" class="${id===S.at?'aq':''}"/><text x="${x+E[0]}" y="${y+E[1]}" text-anchor="${an}">${n}</text>`});return h};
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
 U.inicia=(tresD)=>{U.tresD=tresD;U.aberto=true;document.body.classList.toggle('tresd',tresD);document.body.classList.toggle('texto',!tresD);cab();U.fila=[];U.recebe(H.S.log);salva()};
 U.modo=t=>{U.tresD=t;document.body.classList.toggle('tresd',t);document.body.classList.toggle('texto',!t);U.fila=[];if(!t){U.fila=pars(H.S.log);tudo()}else opcoes()};return U};
