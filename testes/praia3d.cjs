// A praia em 3D só com teclado: chegada, episódio do velho, tarde, trocas, saída para o rio (que segue em texto).
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
(async()=>{const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(path.join(raiz,'index.html')))}).listen(0);const er=[];const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--disable-gpu-watchdog']});const p=await b.newPage({viewport:{width:640,height:360},reducedMotion:'reduce'});p.on('pageerror',e=>er.push(e.message+(e.stack||'').slice(0,200)));
 await p.goto(`http://localhost:${s.address().port}/?teste`);await p.waitForFunction('document.body.dataset.pronto');await p.click('#b-praia');await p.waitForFunction(()=>document.getElementById('texto').textContent.length>10);
 const est=()=>p.evaluate(()=>({at:jogo.H.S.at,q:jogo.H.S.q,l:jogo.U.lendo,tu:jogo.H.S.turno,v:jogo.cena.D.vel,f:jogo.cena.D.fase,t:document.getElementById('texto').textContent.slice(0,50),n:Object.keys(jogo.H.S.w).length,x:[jogo.cam.pos[0],jogo.cam.pos[2]]}));
 const passa=s=>p.evaluate(s=>jogo.passa(s),s);const ler=async()=>{let k=0;while((await est()).l&&k++<60){await passa(1.5);await p.keyboard.press('e')}};
 await ler();let e=await est();console.log('chegada lida; rapaz em',e.f);
 /* cara a cara com o rapaz: olhar, ouvir, afastar-se andando */
 await p.evaluate(()=>{jogo.passa(6);jogo.U.encara('rapaz')});await p.keyboard.press('o');await ler();const f1=await p.evaluate(()=>[jogo.U.face,jogo.cam.conv,document.querySelectorAll('#opcoes .verbos button').length]);await p.keyboard.press('w');await passa(1);console.log('cara a cara:',JSON.stringify(f1),'depois de andar:',JSON.stringify(await p.evaluate(()=>[jogo.U.face,jogo.cam.conv,+jogo.cam.fov.toFixed(2)])));
 /* ouve até o velho chegar, responde ao mestre diante dele, e só então aponta duas vezes a mesma coisa */
 for(let i=0;i<4&&!(await est()).q;i++){await p.keyboard.press('u');await ler()}e=await est();const op=await p.$$eval('.escolha .op',v=>v.length);console.log('pergunta:',e.q,'| respostas na tela:',op,'| fala visível:',e.t);
 await passa(3);await p.keyboard.press('1');const di=await p.textContent('#dito');await ler();e=await est();console.log('resposta dita:',di,'| velho:',e.v,'| pergunta pendente:',e.q);
 for(let i=0;i<2;i++){await p.keyboard.press('p');await p.keyboard.press('1');await ler()}console.log('palavras depois de apontar o mar:',(await est()).n);
 for(let i=0;i<8;i++){const l=await p.$$eval('#opcoes .verbos [data-n]',v=>v.map(x=>x.dataset.n));if(!l.includes('r'))break;await p.keyboard.press('r');await p.keyboard.press('1');await ler()}
 console.log('trocas:',JSON.stringify(await p.evaluate(()=>jogo.H.S.inv)));for(let i=0;i<4&&(await est()).tu==='manhã';i++){if((await est()).q==='velho')await p.keyboard.press('3');else await p.keyboard.press('t');await ler()}
 e=await est();console.log('turno:',e.tu,'| luz da cena trocada:',await p.evaluate(()=>jogo.cena.velho.vis===0),'| palavras',e.n);
 await p.keyboard.press('Tab');const ab=await p.evaluate(()=>document.getElementById('painel').classList.contains('on'));await p.keyboard.press('Tab');console.log('Tab abre e fecha o caderno:',ab&&!await p.evaluate(()=>document.getElementById('painel').classList.contains('on')));
 await p.keyboard.press('c');await p.keyboard.press('1');await p.waitForTimeout(200);e=await est();console.log('saída:',e.at,'| em texto:',await p.evaluate(()=>document.body.classList.contains('texto')),'|',e.t);
 console.log('erros:',er.length,er.slice(0,2),'gpu:',await p.evaluate(()=>jogo.e?jogo.e.erros.length:'-'));await b.close();s.close()})()
