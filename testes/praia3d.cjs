// A praia em 3D só com teclado: chegada, episódio do velho, tarde, trocas, saída para o rio (que segue em texto).
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
(async()=>{const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(path.join(raiz,'index.html')))}).listen(0);const er=[];const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--disable-gpu-watchdog']});const p=await b.newPage({viewport:{width:640,height:360},reducedMotion:'reduce'});p.on('pageerror',e=>er.push(e.message+(e.stack||'').slice(0,200)));
 await p.goto(`http://localhost:${s.address().port}/?teste`);await p.waitForFunction('document.body.dataset.pronto');await p.click('#b-praia');await p.waitForFunction(()=>document.getElementById('texto').textContent.length>10);
 const est=()=>p.evaluate(()=>({at:jogo.H.S.at,q:jogo.H.S.q,l:jogo.U.lendo,tu:jogo.H.S.turno,v:jogo.cena.D.vel,f:jogo.cena.D.fase,t:document.getElementById('texto').textContent.slice(0,50),n:Object.keys(jogo.H.S.w).length,x:[jogo.cam.pos[0],jogo.cam.pos[2]]}));
 const passa=s=>p.evaluate(s=>jogo.passa(s),s);const ler=async()=>{let k=0;while((await est()).l&&k++<30){await passa(1.5);await p.keyboard.press('e')}};
 await ler();let e=await est();console.log('chegada lida; rapaz em',e.f);
 for(const k of['u','p','1','1','2','2'])await p.keyboard.press(k).then(()=>ler());e=await est();console.log('fase do velho:',e.v,'pergunta:',e.q);
 if(e.q==='velho'){await p.keyboard.press('1');await ler()}
 for(let i=0;i<8;i++){const l=await p.$$eval('#opcoes .verbos [data-n]',v=>v.map(x=>x.dataset.n));if(!l.includes('r'))break;await p.keyboard.press('r');await p.keyboard.press('1');await ler()}
 console.log('trocas:',JSON.stringify(await p.evaluate(()=>jogo.H.S.inv)));for(let i=0;i<4&&(await est()).tu==='manhã';i++){if((await est()).q==='velho')await p.keyboard.press('3');else await p.keyboard.press('t');await ler()}
 e=await est();console.log('turno:',e.tu,'| luz da cena trocada:',await p.evaluate(()=>jogo.cena.velho.vis===0),'| palavras',e.n);
 await p.keyboard.press('Tab');const ab=await p.evaluate(()=>document.getElementById('painel').classList.contains('on'));await p.keyboard.press('Tab');console.log('Tab abre e fecha o caderno:',ab&&!await p.evaluate(()=>document.getElementById('painel').classList.contains('on')));
 await p.keyboard.press('c');await p.keyboard.press('1');await p.waitForTimeout(200);e=await est();console.log('saída:',e.at,'| em texto:',await p.evaluate(()=>document.body.classList.contains('texto')),'|',e.t);
 console.log('erros:',er.length,er.slice(0,2),'gpu:',await p.evaluate(()=>jogo.e?jogo.e.erros.length:'-'));await b.close();s.close()})()
