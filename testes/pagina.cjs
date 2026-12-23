// Capturas do jogo montado (index.html?teste). uso: node testes/pagina.cjs saida "id,id" [w] [h]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..'),D=process.argv[2],W=+(process.argv[4]||1280),A=+(process.argv[5]||720);
const seg=`for(let i=0;i<40&&jogo.U.lendo;i++)jogo.U.avanca();`,ler=t=>`{let k=0;while(jogo.U.lendo&&k++<60&&!document.getElementById('texto').textContent.includes('${t}')){jogo.passa(.5);jogo.U.avanca()}}`,espera=c=>`{let k=0;while(!(${c})&&k++<900)jogo.passa(.05)}`,para=(f,g,p)=>`{const v=jogo.cena.${f};jogo.cam.yaw=Math.atan2(-(v.x-jogo.cam.pos[0]),-(v.z-jogo.cam.pos[2]))+(${g});jogo.cam.pit=${p}}`,DI='jogo.cena.D';
const verbo=(t,n)=>`document.querySelector('[data-n="${t}"]').click();`+(n!==undefined?`document.querySelectorAll('.lista .op')[${n}].click();`:'');
const ate=`{let k=0;while(jogo.H.S.q!=='velho'&&k++<12){while(jogo.U.lendo&&jogo.H.S.q!=='velho')jogo.U.avanca();if(jogo.H.S.q==='velho')break;document.querySelector('[data-n="u"]').click()}while(jogo.U.lendo)jogo.U.avanca()}`;
const velho=ate+`jogo.passa(1);document.querySelectorAll('.escolha .op')[0].click();`+seg;
const indo=seg+verbo('o',0)+seg+verbo('u')+``+ler('Ele para');
const pos=(x,z,g,p)=>`jogo.cam.pos=[${x},jogo.C1.alt(${x},${z})+1.62,${z}];jogo.cam.yaw=${g};jogo.cam.pit=${p};`;
const CAS={
 abre:null,chegada:'jogo.passa(1)',rapaz:ler('Toca a manga')+espera(DI+`.fase==='toca'&&${DI}.t>2.45`)+`jogo.passa(.2)`,
 batel:pos(0,11,.1,-.12)+seg+verbo('o',0)+seg+`jogo.cena.D.alvo=jogo.C1.ALVOS.batel;jogo.cena.D.fila=[];jogo.cena.D.vai('aponta');`+espera(DI+'.t>1.9'),
 velho:pos(0,11,.1,-.1)+indo+ler('Toma uma')+espera(DI+`.vel==='conta'&&${DI}.tv>2.4`)+`jogo.passa(1.5)`,
 aponta:pos(0,11,.18,.02)+indo+ler('Depois a solta')+espera(DI+`.vel==='monte'&&${DI}.tv>3.6`),
 mestre:pos(0,11,.1,-.05)+indo+ler('Que diz ele')+`jogo.passa(4)`,
 escolha:pos(0,11,.1,-.05)+ate+`jogo.passa(9);`,
 resposta:pos(0,11,.1,-.05)+ate+`jogo.passa(6);document.querySelectorAll('.escolha .op')[1].click();jogo.passa(2)`,
 ossos:pos(0,11,.1,-.05)+ate+`jogo.passa(6);document.querySelectorAll('.escolha .op')[1].click();jogo.passa(1);jogo.U.avanca();jogo.passa(2)`,
 longe:pos(0,11,.1,-.05)+ate+`jogo.passa(6);document.querySelectorAll('.escolha .op')[0].click();`+ler('Quando você se vira')+`jogo.passa(4)`,
 nau:pos(0,11,.1,-.05)+ate+`jogo.passa(6);document.querySelectorAll('.escolha .op')[0].click();`+ler('Quando chega')+`jogo.passa(3)`,
 cara:seg+`jogo.passa(9);jogo.U.encara('rapaz');jogo.passa(3)`,
 dar:seg+`jogo.passa(9);jogo.U.encara('rapaz');jogo.passa(3);`+verbo('r'),
 tupi:seg+`jogo.passa(9);jogo.U.encara('rapaz');jogo.passa(2);`+verbo('p',0)+`jogo.passa(2);jogo.U.avanca();jogo.passa(3)`,
 eumar:seg+`jogo.passa(9);jogo.U.encara('rapaz');jogo.passa(2);`+verbo('p',0)+`jogo.passa(3)`,
 mar:seg+`jogo.passa(18);`+pos(-3,10.5,3.35,-.06)+`jogo.passa(3)`,
 eu:seg+`jogo.passa(1);jogo.cam.pit=-1.12`,
 canoas:seg+`jogo.passa(18);`+pos(2.6,8.4,-1.22,-.10)+`jogo.passa(3)`,
 tarde:velho+verbo('t')+`jogo.passa(2);`+pos(0,11,.12,-.06)+`jogo.passa(3)`,
 tardemar:velho+verbo('t')+seg+`jogo.passa(2);`+pos(2,9.5,2.2,-.16)+`jogo.passa(3)`,
 /* lugares sem imagem: vai:LUGAR:trechos lidos */
 ocaso:velho+verbo('t')+seg+pos(0,10.6,.12,-.03)+verbo('t')+espera(DI+`.fase==='aponta'&&${DI}.t>1.9`)};
const vai=id=>{const[,l,n]=id.split(':');return`jogo.H.S.nome='Inês';jogo.H.S.f.caderno=1;jogo.H.vai('${l}');jogo.U.modo(false,false);jogo.U.inicia(false,false);for(let i=0;i<${+n||99}&&jogo.U.lendo;i++)jogo.U.avanca();${n==='caderno'?`jogo.H.S.vis=['M2','M3','C1','C3','A1'];jogo.H.S.w={parana:'o mar'};jogo.U.abre()`:n==='ajustes'?`document.getElementById('bajustes').click()`:n==='inteiro'?`jogo.U.modo(false,true)`:''}`};
/* sem lista própria, abre a página uma vez por caso */
(async()=>{const s=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync(path.join(raiz,'index.html')))}).listen(0);const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--disable-gpu-watchdog']});
 for(const id of process.argv[3].split(',')){const p=await b.newPage({viewport:{width:W,height:A},reducedMotion:'reduce'});p.setDefaultTimeout(600000);p.on('pageerror',e=>console.log(id,'ERRO',e.message.slice(0,300),(e.stack||'').slice(0,300)));p.on('console',m=>m.type()==='error'&&console.log(id,m.text().slice(0,300)));
  await p.goto(`http://localhost:${s.address().port}/?teste`);await p.waitForFunction('document.body.dataset.pronto');if(id.startsWith('vai:')){await p.click('#b-rest');await p.evaluate(vai(id));await p.waitForTimeout(150)}else if(CAS[id]!==null&&id in CAS){await p.click('#b-praia');await p.waitForFunction(()=>document.getElementById('texto').textContent.length>10);await p.waitForTimeout(250);try{await p.evaluate(CAS[id])}catch(e){console.log(id,'FALHA',e.message.slice(0,300))}await p.evaluate(()=>jogo.passa(.034));await p.waitForTimeout(200);if(process.env.VISTA)await p.evaluate(v=>{const[x,z,y,q]=v.split(',').map(Number);jogo.cam.pos[0]=x;jogo.cam.pos[2]=z;jogo.cam.yaw=y;jogo.cam.pit=q},process.env.VISTA);if(process.env.ZOOM)await p.evaluate(z=>{jogo.cam.fov=z},+process.env.ZOOM);if(process.env.LIMPA)await p.evaluate(()=>document.querySelectorAll('header,main,#mira,#ponto').forEach(e=>e.style.visibility='hidden'));if(!id.startsWith('vai:'))await p.evaluate(n=>jogo.pinta(n),+(process.env.N||7));const er=await p.evaluate(()=>jogo.e.erros);if(er.length)console.log(id,er[0])}
  await p.screenshot({path:`${D}/${id.replace(/:/g,'-')}.png`});
  /* CONTRASTE=1: pior ponto do fundo sob cada texto, medido com as letras escondidas */
  if(process.env.CONTRASTE){const cx=await p.evaluate(()=>{const o=[];for(const q of['#lugar','#quando','#babre','#babre kbd','#bajustes','#texto p','#texto b','#opcoes button span','#opcoes button','#opcoes kbd','#opcoes em','#mira b','#mira span','#mira kbd'])for(const e of document.querySelectorAll(q)){const r=e.getBoundingClientRect();if(r.width>2)o.push([q,getComputedStyle(e).color,r.x|0,r.y|0,r.width|0,r.height|0])}const s=document.createElement('style');s.textContent='header *,main *,#mira *,main *::first-letter{color:transparent!important;border-color:transparent!important;text-decoration:none!important}.mao{visibility:hidden}';document.head.append(s);return o});await p.waitForTimeout(150);
   const im=(await p.screenshot()).toString('base64');const R=await p.evaluate(async([im,cx])=>{const b=await createImageBitmap(await(await fetch('data:image/png;base64,'+im)).blob()),c=new OffscreenCanvas(b.width,b.height),g=c.getContext('2d');g.drawImage(b,0,0);const l=(r,v,a)=>[r,v,a].map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0),o={};for(const[q,cor,x,y,w,h]of cx){const k=l(...cor.match(/[\d.]+/g).map(Number)),d=g.getImageData(Math.max(0,x),Math.max(0,y),w,h).data;let m=99;for(let i=0;i<d.length;i+=4){const f=l(d[i],d[i+1],d[i+2]);m=Math.min(m,(Math.max(f,k)+.05)/(Math.min(f,k)+.05))}o[q]=Math.min(o[q]||99,+m.toFixed(2))}return o},[im,cx]);console.log(id,JSON.stringify(R))}
  await p.close()}
 await b.close();s.close()})()
