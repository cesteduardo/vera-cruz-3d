// Verificação da história: textos contra a fonte, percurso por todas as escolhas, 20 palavras, salvamento.
import fs from 'fs';import {TEXTOS} from '../source/dados/textos.js';import * as H from '../source/historia.js';
const norm=s=>s.replace(/[“”"]/g,'').replace(/[‘’]/g,'’').replace(/\s+/g,' ').replace(/^> /gm,'').trim();
const doc=norm(['prologo','recorte'].map(f=>fs.readFileSync(`historia/${f}.md`,'utf8')).join('\n').replace(/\n> /g,' ')),proto=norm(fs.readFileSync('historia/prototipo.html','utf8'));
const lim=s=>norm(s.replace(/\{T:(\w+)(\W)?\}/g,(m,k,f)=>k==='k'?'§':`[${H.cap(H.W[k][0])}${f||'.'}]`).replace(/<\/?\w+>/g,''));
const fr=s=>s.split(/(?<=[.!?:])\s+(?=[—A-ZÀ-Ú\[])/);
let plano=0,liga=[],rot=[];
for(const[id,t]of Object.entries(TEXTOS)){const s=lim(t);if(doc.includes(s)){plano++;continue}
 const f=fr(s).filter(q=>!doc.includes(q));if(!f.length){plano++;continue}
 (s.split(' ').length<=9&&!/[.!?]$/.test(s)?rot:liga).push([id,t,f])}
if(process.argv[2]==='lista'){console.log(liga.map(([i,t,f])=>i+' | '+f.join(' // ')).join('\n'));console.log('\nROTULOS',rot.map(r=>r[0]+': '+r[1]).join(' · '))}
// conversa: os trechos somados são o texto original
import {roteiro} from '../source/conversa.js';H.comeca();let dif=0;for(const id in TEXTOS)for(const sabe of[0,1]){if(sabe)for(const k in H.W)H.S.w[k]=H.W[k][1];else H.S.w={};const t=H.x(id,{k:'parana',a:'o mar'});for(const lim of[0,260])if(roteiro(t,lim).map(b=>b.h).join(' ')!==t)dif++}
console.log(`trechos da conversa: ${dif} diferenças em ${Object.keys(TEXTOS).length} textos`);
// percurso
let sem=7;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;H.semente(rnd);
const vistos=new Set(),feitas=new Set(),todas=new Set();let fins=0,max=0,mortes=0,erros=[];
const corre=(pol)=>{H.comeca();let n=0;while(!H.S.fim){if(n++>900){erros.push('laço em '+H.S.at);return}
 if(H.S.q==='nome'){H.nomeia('Ana <b>');continue}
 const ops=[];if(H.S.q)H.Q[H.S.q]().forEach(o=>ops.push(['q:'+H.S.q+':'+o.t.replace(/<.*?>|\(.*?\)/g,''),()=>H.escolhe(o)]));
 else{H.L[H.S.at].verbos().forEach(([v,a])=>typeof a==='function'?ops.push([H.S.at+':'+v,()=>H.agir(a)]):a.forEach(o=>ops.push([H.S.at+':'+v+':'+o.t,()=>H.agir(()=>o.do())])));H.L[H.S.at].saidas().filter(s=>!s.nao).forEach(o=>ops.push([H.S.at+':sai:'+o.t,()=>H.sai(o)]))}
 if(!ops.length){erros.push('beco em '+H.S.at+' '+H.S.turno);return}
 ops.forEach(o=>todas.add(o[0]));vistos.add(H.S.at);const o=pol(ops);feitas.add(o[0]);
 const j=JSON.parse(JSON.stringify(H.S));o[1]();if(/undefined|NaN|\{[a-zT]/.test(H.S.log.map(l=>l.h).join()))erros.push('texto em '+o[0]);
 if(rnd()<.02){const d=JSON.stringify(H.S);H.troca(JSON.parse(d));if(JSON.stringify(H.S)!==d)erros.push('salvamento')}}
 fins++;mortes+=H.S.mortes;max=Math.max(max,Object.keys(H.S.w).length)};
for(let i=0;i<1500;i++)corre(o=>o[Math.floor(rnd()*o.length)]);
for(let i=0;i<300;i++)corre(o=>{const n=o.filter(q=>!feitas.has(q[0]));return(n.length?n:o)[Math.floor(rnd()*(n.length||o.length))]});
// partida minuciosa: esgota tudo antes de esperar, dormir ou sair
const usos=new Map();for(let i=0;i<40;i++){usos.clear();corre(o=>{const l=o.filter(q=>!/:(Esperar|Dormir|sai)/.test(q[0])&&(usos.get(q[0])||0)<4);const q=(l.length?l:o)[Math.floor(rnd()*(l.length||o.length))];usos.set(q[0],(usos.get(q[0])||0)+1);return q})}
const nao=[...todas].filter(t=>!feitas.has(t));
console.log(`textos: ${Object.keys(TEXTOS).length}; literais do plano: ${plano}; rótulos do protótipo: ${rot.length}; frases do protótipo: ${liga.length}`);
console.log(`partidas: ${fins}; lugares: ${vistos.size}/15; escolhas percorridas: ${feitas.size}/${todas.size}; palavras: ${max}/20; mortes: ${mortes}; erros: ${erros.length}`,[...new Set(erros)].slice(0,5),nao.slice(0,5));
process.exit(dif||erros.length||nao.length||max<20?1:0)
