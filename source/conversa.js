// Conversa: parte cada parágrafo em falas curtas, diz quem fala, para onde a vista vai e o gesto de cada trecho. Não altera uma letra do texto.
import {TEXTOS} from './dados/textos.js';
/* id: [quem, [períodos, plano, alvo, gesto]...]. planos: busto, corpo, mao, longe, lugar */
const TOQUE=[1,'busto','rapaz'],MES=[1,'busto','mestre','vem'],CONTA=[[2,'busto','velho','chega'],[1,'mao','velho','conta'],[1,'lugar','monte','monte'],[1,'mao','velho','volta']];
const CENA={
 'C1-04':['rapaz',[1,'corpo','rapaz','aproxima'],[1,'toque','rapaz','toca'],[1,'busto','rapaz','ri']],
 'C1-05':['mestre',[1,'busto','mestre','segura']],'ordem-01':['mestre',MES,MES],
 'C1-07':['rapaz',[1,'busto','rapaz'],[2,'busto','rapaz']],'C1-09':['',[1,'lugar','canoas'],[1,'lugar','proa']],'C1-11':['',[1,'lugar','naus']],
 'C1-12':['rapaz',[1,'corpo','rapaz','batel']],'C1-14':['rapaz',TOQUE],'C1-15':['rapaz',[1,'corpo','rapaz','mar']],'C1-16':['rapaz',TOQUE],
 'C1-33':['mestre',[1,'longe','mestre'],[1,'lugar','batel']],
 'C1-34':['velho',[1,'longe','velho','vem'],[1,'lugar','batel']],'C1-35':['velho',...CONTA],'C1-36':['velho',...CONTA],
 'C1-37':['mestre',MES],'C1-38':['mestre',MES],
 'Q-velho-02':['mestre',[1,'busto','mestre','sorri'],[1,'lugar','batel','conta-a-outro'],[1,'lugar','naus']],
 'Q-velho-04':['mestre',[1,'busto','mestre','mostro']],'Q-velho-05':['mestre',[1,'busto','mestre']],'Q-velho-06':['mestre',[1,'busto','mestre']],'Q-velho-07':['mestre',[1,'busto','mestre']],'Q-velho-09':['mestre',[1,'busto','mestre']],
 'velhoFim-01':['velho',[1,'longe','velho','longe'],[1,'longe','velho']],
 'MODOS-01':['rapaz',[1,'coisa','','aponto'],TOQUE,TOQUE,TOQUE],'MODOS-02':['rapaz',[1,'coisa','','aponto'],TOQUE,[2,'busto','rapaz','ri2'],TOQUE],'MODOS-03':['rapaz',[1,'coisa','','aponto'],TOQUE,TOQUE,TOQUE,TOQUE],
 'dar-02':['rapaz',[1,'busto','rapaz','boca'],[2,'lugar','grupo']],'dar-04':['rapaz',[1,'busto','rapaz','pescoco']],'dar-06':['rapaz',[1,'busto','rapaz','ouvido']],
 'gasta-02':['rapaz',[1,'lugar','sol'],[1,'corpo','rapaz','trilha']]};
export const NOME={rapaz:'O rapaz',velho:'O velho',mestre:'O mestre'};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let moldes=null;
const acha=h=>{moldes=moldes||Object.keys(CENA).map(id=>[id,new RegExp('^'+TEXTOS[id].split(/(\{[^}]*\})/).map((s,i)=>i%2?s.startsWith('{T:')?'(?:<i>\\[[^\\]]*\\]</i>|<b>[^<]*</b>(?: <small>[^<]*</small>)?)':'.*?':esc(s)).join('')+'$')]);const m=moldes.find(m=>m[1].test(h));return m&&m[0]};
const TOK=/<i>\[[^\]]*\]<\/i>|<b>[^<]*<\/b>(?: <small>\([^)]*\)<\/small>)?/g,soTupi=u=>!u.replace(/^— /,'').replace(TOK,'').trim(),visivel=s=>s.replace(/<[^>]*>/g,'');
/* períodos: corta só no espaço entre frases, com as marcas fechadas */
const periodos=h=>{const o=[];let a=0;for(const m of h.matchAll(/ /g)){const i=m.index,p=h.slice(a,i),d=h.slice(i+1);if((p.match(/<\w/g)||[]).length!==(p.match(/<\//g)||[]).length)continue;const f=visivel(p).slice(-1),dash=/^— /.test(d);
  if(!(/[.!?…”\])]/.test(f)||f===':'&&dash)||!/^(?:<\w+>)*(?:—|[“‘’[\p{Lu}])/u.test(d))continue;o.push(p);a=i+1}o.push(h.slice(a));return o};
/* junta o que é da mesma boca: "— Que diz ele? — pergunta, baixo." é uma fala só */
export const falas=h=>{const o=[];let ab=0;for(const u of periodos(h)){const n=o.length-1,q=o[n];if(/^— \p{Ll}/u.test(u)&&q&&q.f){q.h+=' '+u;ab=0}else if(/^— /.test(u)){o.push({h:u,f:1});ab=!/ — \p{Ll}/u.test(u)&&!soTupi(u)}else if(q&&q.f&&(ab||soTupi(u)))q.h+=' '+u;else o.push({h:u,f:0})}return o};
/* `lim`: sem imagem não há gesto a esperar, e a narração vem em trechos maiores; a fala continua sozinha */
export const roteiro=(h,lim)=>{const F=falas(h),id=acha(h),c=id?CENA[id]:null,o=[];let k=0,i=1;while(k<F.length){const d=!lim&&c&&c[Math.min(i,c.length-1)],b={h:F[k].h,f:F[k].f,quem:c?c[0]:'',plano:d?d[1]:'',alvo:d?d[2]:'',gesto:d&&i<c.length?d[3]||'':'',id};k++;
  if(d&&i<c.length){for(let n=1;n<d[0]&&k<F.length;n++)b.h+=' '+F[k++].h}else if(!b.f)while(k<F.length&&!F[k].f&&visivel(b.h+F[k].h).length<(lim||112))b.h+=' '+F[k++].h;
  i++;o.push(b)}return o};
/* o que é dito em corpo maior; o que o narrador acrescenta, menor */
export const veste=h=>h.replace(/ — (?=\p{Ll})[\s\S]*$/u,m=>`<span class="inc">${m}</span>`);
