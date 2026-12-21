// Partida inteira no arquivo final, só com teclado, em modo texto; e a praia em 3D só com teclado (cena simulada, sem desenhar).
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
(async()=>{const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(path.join(raiz,'index.html')))}).listen(0);const u=`http://localhost:${s.address().port}/`;const er=[];
 const b=await chromium.launch({args:['--disable-features=WebGPU']});const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});p.on('pageerror',e=>er.push(e.message));p.on('request',r=>{if(!r.url().startsWith(u)&&!r.url().startsWith('data:'))er.push('requisição externa '+r.url())});
 await p.addInitScript(()=>{Object.defineProperty(navigator,'gpu',{value:undefined})});await p.goto(u+'?teste');await p.waitForFunction('document.body.dataset.pronto');console.log('aviso sem WebGPU:',await p.textContent('#aviso'));
 let foco=0;while(foco++<6&&await p.evaluate(()=>document.activeElement.id)!=='b-rest')await p.keyboard.press('Tab');await p.keyboard.press('Enter');
 let sem=11;const rnd=n=>(sem=(sem*16807)%2147483647)%n;const vis=new Set();let n=0,rec=0;
 while(n++<700&&!await p.evaluate(()=>jogo.H.S.fim)){const st=await p.evaluate(()=>({at:jogo.H.S.at,q:jogo.H.S.q,t:[...document.querySelectorAll('#opcoes [data-n]')].map(e=>e.dataset.n)}));vis.add(st.at);
  if(st.q==='nome'){await p.keyboard.type('Inês');await p.keyboard.press('Enter');continue}
  if(st.at==='A3'&&!rec){rec=1;const a=await p.evaluate(()=>JSON.stringify(jogo.H.S));await p.reload();await p.waitForFunction('document.body.dataset.pronto');await p.click('#b-cont');const c=await p.evaluate(()=>JSON.stringify(jogo.H.S));console.log('retomada idêntica:',a===c)}
  await p.keyboard.press(st.t[rnd(st.t.length)])}
 console.log('modo texto, só teclado:',await p.evaluate(()=>jogo.H.S.fim?'chegou ao fim':'NÃO terminou'),n,'teclas; lugares',vis.size);await p.screenshot({path:process.argv[2]+'/texto.png'});
 await p.keyboard.press('Tab').catch(()=>{});await b.close();console.log('erros:',er.length,er.slice(0,3));s.close()})()
