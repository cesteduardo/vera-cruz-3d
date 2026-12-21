// Capturas de prova. uso: node testes/captura.cjs saida.json; cada item: {arq,w,h,turno,passa,cam,js,n}
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..');const tipo={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
(async()=>{const s=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(er,d)=>{if(er){r.writeHead(404);return r.end()}r.setHeader('content-type',tipo[path.extname(f)]||'application/octet-stream');r.end(d)})}).listen(0);const porta=s.address().port;
 const itens=JSON.parse(fs.readFileSync(process.argv[2]));const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--disable-gpu-watchdog']});
 for(const it of itens){const p=await b.newPage({viewport:{width:it.w,height:it.h}});p.setDefaultTimeout(600000);p.on('console',m=>/error|warn/i.test(m.type())&&console.log('['+it.arq+']',m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERRO',e.message,(e.stack||'').split('\n')[1]));
  await p.goto(`http://localhost:${porta}/testes/prova.html`);await p.waitForFunction('window.pronta');const t=Date.now();console.log(it.arq,JSON.stringify(await p.evaluate(a=>prova.inicia(...a),[it.w,it.h,it.nivel||'alto',it.turno||'manhã'])));
  if(it.cam)await p.evaluate(c=>prova.cam(c),it.cam);if(it.js)await p.evaluate(it.js);if(it.passa)await p.evaluate(x=>prova.passa(x),it.passa);if(it.js2)await p.evaluate(it.js2);
  const er=await p.evaluate(n=>prova.quadros(n),it.n||12);if(er.length)console.log(er[0]);await p.screenshot({path:it.arq});console.log(' ',((Date.now()-t)/1000).toFixed(1)+'s');await p.close()}
 await b.close();s.close()})()
