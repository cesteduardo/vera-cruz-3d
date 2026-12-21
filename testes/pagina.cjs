// Capturas do jogo montado (index.html?teste). uso: node testes/pagina.cjs saida "id,id" [w] [h]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..'),D=process.argv[2],W=+(process.argv[4]||1280),A=+(process.argv[5]||720);
const seg=`for(let i=0;i<9&&jogo.U.lendo;i++)jogo.U.avanca();`,rapaz=`jogo.passa(8.2);{const a=Math.atan2(-(jogo.cena.rapaz.x-jogo.cam.pos[0]),-(jogo.cena.rapaz.z-jogo.cam.pos[2]));jogo.cam.yaw=a+.10;jogo.cam.pit=-.30}`;
const verbo=(t,n)=>`document.querySelector('[data-n="${t}"]').click();`+(n!==undefined?`document.querySelectorAll('.lista .op')[${n}].click();`:'');
const ate=`{let k=0;while(jogo.H.S.q!=='velho'&&k++<12){while(jogo.U.lendo&&jogo.H.S.q!=='velho')jogo.U.avanca();if(jogo.H.S.q==='velho')break;document.querySelector('[data-n="u"]').click()}while(jogo.U.lendo)jogo.U.avanca()}`;
const velho=ate+`jogo.passa(1);document.querySelectorAll('.escolha .op')[0].click();`+seg;
const indo=seg+verbo('o',0)+seg+verbo('u')+`while(jogo.U.lendo&&!document.getElementById('texto').textContent.includes('Ele para'))jogo.U.avanca();`;
const CAS={
 abre:null,chegada:'jogo.passa(1)',rapaz:`jogo.U.avanca();jogo.U.avanca();${rapaz}`,
 velho:indo+`jogo.passa(9.4);{const v=jogo.cena.velho;jogo.cam.yaw=Math.atan2(-(v.x-jogo.cam.pos[0]),-(v.z-jogo.cam.pos[2]))+.06;jogo.cam.pit=-.24}`,
 aponta:indo+`jogo.passa(15.2);{const v=jogo.cena.velho;jogo.cam.yaw=Math.atan2(-(v.x-jogo.cam.pos[0]),-(v.z-jogo.cam.pos[2]))+.18;jogo.cam.pit=.02}`,
 escolha:ate+`jogo.passa(16);{const v=jogo.cena.velho;jogo.cam.yaw=Math.atan2(-(v.x-jogo.cam.pos[0]),-(v.z-jogo.cam.pos[2]))+.1;jogo.cam.pit=-.05}`,
 mar:seg+`jogo.passa(9);jogo.cam.pos=[-3,jogo.C1.alt(-3,10.5)+1.62,10.5];jogo.cam.yaw=3.35;jogo.cam.pit=-.06`,
 eu:seg+`jogo.passa(1);jogo.cam.pit=-1.12`,
 canoas:seg+`jogo.passa(9);jogo.cam.pos=[4.5,jogo.C1.alt(4.5,8.6)+1.62,8.6];jogo.cam.yaw=-1.25;jogo.cam.pit=-.08`,
 tarde:velho+verbo('t')+`jogo.passa(2);jogo.cam.pos=[0,jogo.C1.alt(0,11)+1.62,11];jogo.cam.yaw=.12;jogo.cam.pit=-.06`,
 tardemar:velho+verbo('t')+seg+`jogo.passa(2);jogo.cam.pos=[2,jogo.C1.alt(2,9.5)+1.62,9.5];jogo.cam.yaw=2.2;jogo.cam.pit=-.16`,
 ocaso:velho+verbo('t')+seg+verbo('t')+`jogo.passa(2);jogo.cam.yaw=.12;jogo.cam.pit=.0`};
(async()=>{const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(path.join(raiz,'index.html')))}).listen(0);const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--disable-gpu-watchdog']});
 for(const id of process.argv[3].split(',')){const p=await b.newPage({viewport:{width:W,height:A},reducedMotion:'reduce'});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log(id,'ERRO',e.message.slice(0,300),(e.stack||'').slice(0,300)));p.on('console',m=>m.type()==='error'&&console.log(id,m.text().slice(0,300)));
  await p.goto(`http://localhost:${s.address().port}/?teste`);await p.waitForFunction('document.body.dataset.pronto');if(CAS[id]!==null&&id in CAS){await p.click('#b-praia');await p.waitForFunction(()=>document.getElementById('texto').textContent.length>10);await p.waitForTimeout(250);try{await p.evaluate(CAS[id])}catch(e){console.log(id,'FALHA',e.message.slice(0,300))}await p.evaluate(()=>jogo.passa(.034));await p.waitForTimeout(200);if(process.env.LIMPA)await p.evaluate(()=>document.querySelectorAll('header,main,#mira,#ponto').forEach(e=>e.style.visibility='hidden'));await p.evaluate(n=>jogo.pinta(n),+(process.env.N||7));const er=await p.evaluate(()=>jogo.e.erros);if(er.length)console.log(id,er[0])}
  await p.screenshot({path:`${D}/${id}.png`});await p.close()}
 await b.close();s.close()})()
