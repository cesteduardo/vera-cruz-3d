// Renderizador WebGPU: sombra, cena, reconstrução temporal, brilho, tom e pintura.
// O laço (quadro) só escreve em buffers já criados; os únicos objetos por quadro são os que a API obriga a criar.
import * as W from './sombreadores.js';
import {perspectiva,visao,visaoSol,orto,mul,inversa} from './mat.js';
import {ruidoTex} from './malha.js';import {sorteio} from './mat.js';
import {resolve,OSSOS} from './figura.js';
export const NIVEIS={baixo:{esc:.75,folhas:.45,pintura:0,sombra:1024},medio:{esc:.85,folhas:.8,pintura:3,sombra:2048},alto:{esc:1,folhas:1,pintura:3,sombra:2048}};
const HDR='rgba16float',PRF='depth32float';
export const criaGPU=async(canvas,nivel='medio',fora=false)=>{
 if(!navigator.gpu)throw Error('Este navegador não oferece WebGPU.');
 const ad=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});if(!ad)throw Error('Nenhuma placa disponível para WebGPU.');
 const temTS=ad.features.has('timestamp-query'),dv=await ad.requestDevice({requiredFeatures:temTS?['timestamp-query']:[]}),fila=dv.queue,U=GPUBufferUsage,X=GPUTextureUsage;
 /* fora: desenha numa textura e copia para um canvas 2D; só para testes em máquinas sem placa */
 const ctx=fora?null:canvas.getContext('webgpu'),fmt=fora?'rgba8unorm':navigator.gpu.getPreferredCanvasFormat();if(ctx)ctx.configure({device:dv,format:fmt,alphaMode:'opaque'});
 const info=ad.info||{},e={dv,fila,ad,info,fallback:!!(info.isFallbackAdapter||ad.isFallbackAdapter),erros:[],nivel,Q:NIVEIS[nivel]};dv.addEventListener('uncapturederror',x=>{e.erros.push(x.error.message);console.error(x.error.message)});
 const buf=(d,u)=>{const b=dv.createBuffer({size:Math.max(16,d.byteLength+3&~3),usage:u|U.COPY_DST});fila.writeBuffer(b,0,d);return b};
 const mod=c=>dv.createShaderModule({code:c});
 /* uniformes */
 const G=new Float32Array(136),gb=dv.createBuffer({size:G.byteLength,usage:U.UNIFORM|U.COPY_DST});
 const vista=o=>G.subarray(o,o+16),VP=vista(0),VPN=vista(16),VPP=vista(32),INV=vista(48),SH=vista(64);const at=80,CAM=at,SOL=at+4,CSOL=at+8,CZEN=at+12,CHOR=at+16,CSOM=at+20,CREB=at+24,NEV=at+28,AG1=at+32,AG2=at+36,PAR=at+40,POS=at+44,JIT=at+48,EXT=at+52;
 e.G=G;e.IND={CAM,SOL,CSOL,CZEN,CHOR,CSOM,CREB,NEV,AG1,AG2,PAR,POS,EXT};
 /* texturas geradas */
 const mips=(d,N,c,f)=>{const L=Math.log2(N)+1|0,t=dv.createTexture({size:[N,N],format:f,mipLevelCount:L,usage:X.TEXTURE_BINDING|X.COPY_DST});let s=d,n=N;for(let l=0;l<L;l++){fila.writeTexture({texture:t,mipLevel:l},s,{bytesPerRow:n*c},[n,n]);if(n===1)break;const m=n>>1,q=new Uint8Array(m*m*c);for(let y=0;y<m;y++)for(let x=0;x<m;x++)for(let k=0;k<c;k++)q[(y*m+x)*c+k]=(s[(y*2*n+x*2)*c+k]+s[(y*2*n+x*2+1)*c+k]+s[((y*2+1)*n+x*2)*c+k]+s[((y*2+1)*n+x*2+1)*c+k])/4;s=q;n=m}return t};
 e.mips=mips;const tRu=mips(ruidoTex(256,sorteio(41)),256,4,'rgba8unorm');
 const amL=dv.createSampler({addressModeU:'repeat',addressModeV:'repeat',magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',maxAnisotropy:4}),amC=dv.createSampler({magFilter:'linear',minFilter:'linear'}),amS=dv.createSampler({compare:'less',magFilter:'linear',minFilter:'linear'});
 const MAXF=48,STR=56*4,SO=new Float32Array(MAXF*STR),ob=dv.createBuffer({size:SO.byteLength,usage:U.STORAGE|U.COPY_DST});e.SO=SO;e.STR=STR;
 const OC=new Float32Array(4*64),ocb=dv.createBuffer({size:OC.byteLength,usage:U.STORAGE|U.COPY_DST});e.OC=OC;
 const VF=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,FR=GPUShaderStage.FRAGMENT;
 const l0=dv.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}},{binding:1,visibility:VF,texture:{}},{binding:2,visibility:VF,sampler:{}},{binding:3,visibility:FR,texture:{sampleType:'depth'}},{binding:4,visibility:FR,sampler:{type:'comparison'}},{binding:5,visibility:VF,buffer:{type:'read-only-storage'}},{binding:6,visibility:VF,texture:{}},{binding:7,visibility:VF,buffer:{type:'read-only-storage'}}]});
 const lG=dv.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}}]}),lT=dv.createBindGroupLayout({entries:[{binding:0,visibility:FR,texture:{}},{binding:1,visibility:FR,texture:{sampleType:'depth'}},{binding:2,visibility:FR,texture:{}},{binding:3,visibility:FR,sampler:{}}]}),lB=dv.createBindGroupLayout({entries:[{binding:0,visibility:FR,texture:{}},{binding:1,visibility:FR,sampler:{}}]}),lM=dv.createBindGroupLayout({entries:[{binding:0,visibility:FR,texture:{}},{binding:1,visibility:FR,texture:{}},{binding:2,visibility:FR,sampler:{}}]}),lP=dv.createBindGroupLayout({entries:[{binding:0,visibility:FR,texture:{}},{binding:1,visibility:FR,texture:{sampleType:'depth'}}]});
 const PL=(...l)=>dv.createPipelineLayout({bindGroupLayouts:l}),p0=PL(l0);
 const vb=(s,a,inst)=>({arrayStride:s,stepMode:inst?'instance':'vertex',attributes:a.map(([f,o],i)=>({format:f,offset:o,shaderLocation:i}))});
 const VQ=[vb(8,[['float32x2',0]])],VO=[vb(48,[['float32x3',0],['float32x3',12],['float32x3',24],['float32x3',36]])],VL=[vb(32,[['float32x4',0],['float32x4',16]],1)],VI=[vb(24,[['float32x3',0],['snorm16x4',12],['uint8x4',20]])];
 const cena=(cod,vs,cull='back',extra={})=>{const m=mod(W.COMUM+cod);return dv.createRenderPipelineAsync({layout:p0,vertex:{module:m,entryPoint:'vs',buffers:vs},fragment:{module:m,entryPoint:'fs',targets:[{format:HDR,...(extra.blend?{blend:extra.blend}:{})}]},primitive:{topology:'triangle-list',cullMode:cull},depthStencil:{format:PRF,depthWriteEnabled:extra.dw??true,depthCompare:extra.dc||'greater'}})};
 const som=(cod,vs,fs,cull='none')=>{const m=mod(W.COMUM+cod);return dv.createRenderPipelineAsync({layout:p0,vertex:{module:m,entryPoint:'vsS',buffers:vs},...(fs?{fragment:{module:m,entryPoint:'fsS',targets:[]}}:{}),primitive:{topology:'triangle-list',cullMode:cull},depthStencil:{format:PRF,depthWriteEnabled:true,depthCompare:'less',depthBias:2,depthBiasSlopeScale:2}})};
 const tela=(cod,lay,f,fs='fs',blend)=>{const m=mod(cod);return dv.createRenderPipelineAsync({layout:PL(...lay),vertex:{module:m,entryPoint:'vs'},fragment:{module:m,entryPoint:fs,targets:[{format:f,...(blend?{blend}:{})}]},primitive:{topology:'triangle-list'}})};
 const PM={color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}},AL={color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'zero'}};
 const[pA,pM,pO,pL,pF,pC,sO,sL,sF,pT,pD,pU,pX,pP]=await Promise.all([cena(W.AREIA,VQ,'none'),cena(W.MAR,VQ,'none',{blend:PM}),cena(W.OBJ,VO,'none'),cena(W.FOLHA,VL,'none'),cena(W.FIG,VI,'none'),cena(W.CEU,[],'none',{dw:false,dc:'equal'}),som(W.OBJ,VO),som(W.FOLHA,VL,1),som(W.FIG,VI),tela(W.TEMPO,[lG,lT],HDR),tela(W.BRILHO,[lB],HDR,'desce'),tela(W.BRILHO,[lB],HDR,'sobe',AL),tela(W.TOM,[lG,lM],'rgba8unorm'),tela(W.PINTURA,[lG,lP],fmt)]);
 /* alvos que dependem do tamanho */
 const tex=(w,h,f,u)=>dv.createTexture({size:[w,h],format:f,usage:u|X.TEXTURE_BINDING|X.RENDER_ATTACHMENT}),nulo=dv.createTexture({size:[1,1],format:PRF,usage:X.TEXTURE_BINDING|X.RENDER_ATTACHMENT}).createView();
 const NS=e.Q.sombra,tS=tex(NS,NS,PRF,0),vS=tS.createView();let A={},bg0,bgS,peg=mips(new Uint8Array(4),2,1,'r8unorm');
 const grupos=()=>{const E=s=>[{binding:0,resource:{buffer:gb}},{binding:1,resource:tRu.createView()},{binding:2,resource:amL},{binding:3,resource:s},{binding:4,resource:amS},{binding:5,resource:{buffer:ocb}},{binding:6,resource:peg.createView()},{binding:7,resource:{buffer:ob}}];bg0=dv.createBindGroup({layout:l0,entries:E(vS)});bgS=dv.createBindGroup({layout:l0,entries:E(nulo)})};grupos();
 const bgG=dv.createBindGroup({layout:lG,entries:[{binding:0,resource:{buffer:gb}}]});
 e.pegadas=(d,N)=>{peg.destroy();peg=mips(d,N,1,'r8unorm');grupos()};
 let quente=0,vez=0;
 e.mede=(w,h)=>{if(fora){e.tf?.destroy();e.tf=dv.createTexture({size:[w,h],format:fmt,usage:X.RENDER_ATTACHMENT|X.COPY_SRC});e.vf=e.tf.createView()}for(const k in A)if(A[k]?.destroy)A[k].destroy();(A.ni||[]).forEach(t=>t.destroy());canvas.width=w;canvas.height=h;const iw=Math.round(w*e.Q.esc),ih=Math.round(h*e.Q.esc);A={w,h,iw,ih,cor:tex(iw,ih,HDR,0),prf:tex(iw,ih,PRF,0),h0:tex(w,h,HDR,0),h1:tex(w,h,HDR,0),tom:tex(w,h,'rgba8unorm',0),ni:[]};
  let a=w,b=h;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);A.ni.push(tex(a,b,HDR,0))}
  const vc=A.cor.createView(),vp=A.prf.createView(),v0=A.h0.createView(),v1=A.h1.createView(),vn=A.ni.map(t=>t.createView()),vt=A.tom.createView();
  A.gt=[v1,v0].map(h=>dv.createBindGroup({layout:lT,entries:[{binding:0,resource:vc},{binding:1,resource:vp},{binding:2,resource:h},{binding:3,resource:amC}]}));
  const gb2=v=>dv.createBindGroup({layout:lB,entries:[{binding:0,resource:v},{binding:1,resource:amC}]});A.gd0=[gb2(v0),gb2(v1)];A.gn=vn.map(gb2);
  A.gm=[v0,v1].map(h=>dv.createBindGroup({layout:lM,entries:[{binding:0,resource:h},{binding:1,resource:vn[0]},{binding:2,resource:amC}]}));A.gp=dv.createBindGroup({layout:lP,entries:[{binding:0,resource:vt},{binding:1,resource:vp}]});
  const pas=(v,op='clear')=>({colorAttachments:[{view:v,loadOp:op,storeOp:'store',clearValue:[0,0,0,1]}]});
  A.pc={colorAttachments:[{view:vc,loadOp:'clear',storeOp:'store',clearValue:[0,0,0,1]}],depthStencilAttachment:{view:vp,depthClearValue:0,depthLoadOp:'clear',depthStoreOp:'store'}};A.pt=[pas(v0),pas(v1)];A.pd=vn.map(v=>pas(v));A.pu=vn.map(v=>pas(v,'load'));A.pm=pas(vt);A.pf=pas(null);quente=0;
  if(temTS){A.pt[0].timestampWrites=A.pt[1].timestampWrites=undefined}
  G[PAR]=iw;G[PAR+1]=ih};
 const pS={colorAttachments:[],depthStencilAttachment:{view:vS,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'store'}};
 /* cronômetro da placa */
 let qs,qb,anel=[],med=0;if(temTS){qs=dv.createQuerySet({type:'timestamp',count:2});qb=dv.createBuffer({size:16,usage:U.QUERY_RESOLVE|U.COPY_SRC});anel=Array.from({length:4},()=>({b:dv.createBuffer({size:16,usage:U.COPY_DST|U.MAP_READ}),livre:1}))}
 e.tempos=new Float32Array(8192);e.nT=0;e.cronometra=v=>{med=v&&temTS?1:0;e.nT=0};const iniT=temTS?{querySet:qs,beginningOfPassWriteIndex:0}:0,fimT=temTS?{querySet:qs,endOfPassWriteIndex:1}:0;
 /* conteúdo do lugar */
 let C=null;e.carrega=c=>{if(C)for(const k in C)if(C[k]?.destroy)C[k].destroy();
  const inter=m=>{const n=m.p.length/3,d=new ArrayBuffer(n*24),f=new Float32Array(d),s=new Int16Array(d),b=new Uint8Array(d);for(let i=0;i<n;i++){f[i*6]=m.p[i*3];f[i*6+1]=m.p[i*3+1];f[i*6+2]=m.p[i*3+2];for(let k=0;k<3;k++)s[i*12+6+k]=m.n[i*3+k]*32767;s[i*12+9]=m.w[i]*32767;b[i*24+20]=m.b[i*2];b[i*24+21]=m.b[i*2+1];b[i*24+22]=m.mat[i];b[i*24+23]=m.cor?m.cor[i]:0}return d};
  if(!e.mf){e.mf={};for(const k in c.malhas)e.mf[k]={v:buf(inter(c.malhas[k]),U.VERTEX),i:buf(new Uint32Array(c.malhas[k].i),U.INDEX),n:c.malhas[k].i.length}}
  C={av:buf(c.areia.v,U.VERTEX),ai:buf(c.areia.i,U.INDEX),an:c.areia.i.length,mv:buf(c.mar.v,U.VERTEX),mi:buf(c.mar.i,U.INDEX),mn:c.mar.i.length,ov:buf(c.obj.v,U.VERTEX),oi:buf(c.obj.i,U.INDEX),on:c.obj.i.length,os:c.obj.sombra,lv:buf(c.folhas,U.VERTEX),ln:c.folhas.length/8,lp:c.folhasPerto,figs:c.figs,partes:c.obj.partes};quente=0};
 const P=new Float32Array(16),V=new Float32Array(16),VS=new Float32Array(16),PS=new Float32Array(16),HX=[.5,.25,.75,.125,.625,.375,.875,.0625],HY=[.333,.667,.111,.444,.778,.222,.556,.889],cen=[0,1,-6];
 const desF=(p,f,k)=>{const m=e.mf[k];p.setVertexBuffer(0,m.v);p.setIndexBuffer(m.i,'uint32');p.drawIndexed(m.n,1,0,0,f)};
 const VX=[{penas:'penas',pano:'pano',colar:'colar'},{penas:'penasV',pano:'panoV',colar:'colarV'}];
 const pessoas=(p,sombra)=>{const F=C.figs;for(let i=0;i<F.length;i++){const f=F[i];if(!f.vis)continue;const l=!f.perto;desF(p,i,f.corpo==='velho'||f.corpo==='armado'?f.corpo:l?f.corpo+'L':f.corpo);const vx=f.corpo==='velho'?1:0;if(f.saia)desF(p,i,VX[vx][f.saia]);if(f.testa)desF(p,i,f.testa);if(f.capa)desF(p,i,'capa');if(f.espada)desF(p,i,'espada');if(f.perto&&!sombra){if(f.colar)desF(p,i,VX[vx].colar);if(f.bracos)desF(p,i,'bracos')}if(!f.semCab)desF(p,i,'c_'+f.cab);if(!l||!sombra){desF(p,i,'e_'+f.maoE);desF(p,i,'d_'+f.maoD)}if(f.osso&&!sombra&&f.perto)desF(p,i,'osso');if(f.ros)desF(p,i,'rosario');if(f.conta>.5){desF(p,i,'conta');if(f.ramal)desF(p,i,'ramal')}}};
 const cl=[null];let quadros=0;
 /* c: {pos,yaw,pit,rol,fov}, tempo em segundos */
 e.quadro=(c,tempo)=>{const w=A.w,h=A.h;perspectiva(P,c.fov,w/h,.06);visao(V,c.pos,c.yaw,c.pit,c.rol);VPP.set(VPN);mul(VPN,P,V);const j=vez%8,jx=HX[j]-.5,jy=HY[j]-.5;P[8]+=jx*2/A.iw;P[9]+=jy*2/A.ih;mul(VP,P,V);inversa(INV,VP);
  G[JIT]=-jx;G[JIT+1]=jy;G[JIT+2]=j/8;G[JIT+3]=quente?1:0;if(!quente)VPP.set(VPN);G[CAM]=c.pos[0];G[CAM+1]=c.pos[1];G[CAM+2]=c.pos[2];G[CAM+3]=tempo;
  const s=G.subarray?SOLv:0;s[0]=G[SOL];s[1]=G[SOL+1];s[2]=G[SOL+2];visaoSol(VS,cen,s,70);orto(PS,34,30,1,150);mul(SH,PS,VS);G[NEV+3]=1.3/NS;G[POS+3]=e.Q.pintura;
  const F=C.figs;let n=0;for(let i=0;i<F.length;i++){const f=F[i],o=i*STR;if(!f.vis)continue;const dx=f.x-c.pos[0],dz=f.z-c.pos[2];f.perto=dx*dx+dz*dz<(e.nivel==='alto'?260:130);resolve(f,SO,o);const q=o+204;SO[q]=f.pele[0];SO[q+1]=f.pele[1];SO[q+2]=f.pele[2];SO[q+3]=f.sem;SO[q+4]=f.cab_[0];SO[q+5]=f.cab_[1];SO[q+6]=f.cab_[2];SO[q+7]=f.pinta+(f.puxa||0)*.9;SO[q+8]=f.pano[0];SO[q+9]=f.pano[1];SO[q+10]=f.pano[2];SO[q+11]=f.cinto?1:0;SO[q+12]=f.calca[0];SO[q+13]=f.calca[1];SO[q+14]=f.calca[2];SO[q+15]=(f.cab==='terra'?1:2)+(f.riso?.4:0);
   if(n<40&&f.y>-.05){n++;OC[n*4]=f.x+f.qx;OC[n*4+1]=f.z+f.qz*Math.cos(f.giro);OC[n*4+2]=f.quadril<.5?.46:.32;OC[n*4+3]=f.quadril<.5?.62:.42}}
  const fx=e.fixos||0;for(let i=0;i<fx&&n<62;i++){n++;for(let k=0;k<4;k++)OC[n*4+k]=e.ocf[i*4+k]}OC[0]=n;
  fila.writeBuffer(gb,0,G);fila.writeBuffer(ob,0,SO,0,F.length*STR);fila.writeBuffer(ocb,0,OC);
  const en=dv.createCommandEncoder();pS.timestampWrites=med?iniT:undefined;let p=en.beginRenderPass(pS);p.setBindGroup(0,bgS);p.setPipeline(sO);p.setVertexBuffer(0,C.ov);p.setIndexBuffer(C.oi,'uint32');p.drawIndexed(C.os);p.setPipeline(sF);pessoas(p,1);p.setPipeline(sL);p.setVertexBuffer(0,C.lv);p.draw(240,C.lp);p.end();
  p=en.beginRenderPass(A.pc);p.setBindGroup(0,bg0);p.setPipeline(pF);pessoas(p,0);p.setPipeline(pO);p.setVertexBuffer(0,C.ov);p.setIndexBuffer(C.oi,'uint32');p.drawIndexed(C.on);p.setPipeline(pL);p.setVertexBuffer(0,C.lv);p.draw(240,C.ln*e.Q.folhas|0);p.setPipeline(pA);p.setVertexBuffer(0,C.av);p.setIndexBuffer(C.ai,'uint32');p.drawIndexed(C.an);p.setPipeline(pC);p.draw(3);p.setPipeline(pM);p.setVertexBuffer(0,C.mv);p.setIndexBuffer(C.mi,'uint32');p.drawIndexed(C.mn);p.end();
  const k=vez&1;p=en.beginRenderPass(A.pt[k]);p.setPipeline(pT);p.setBindGroup(0,bgG);p.setBindGroup(1,A.gt[k]);p.draw(3);p.end();
  for(let i=0;i<5;i++){p=en.beginRenderPass(A.pd[i]);p.setPipeline(pD);p.setBindGroup(0,i?A.gn[i-1]:A.gd0[k]);p.draw(3);p.end()}for(let i=3;i>=0;i--){p=en.beginRenderPass(A.pu[i]);p.setPipeline(pU);p.setBindGroup(0,A.gn[i+1]);p.draw(3);p.end()}
  p=en.beginRenderPass(A.pm);p.setPipeline(pX);p.setBindGroup(0,bgG);p.setBindGroup(1,A.gm[k]);p.draw(3);p.end();
  A.pf.colorAttachments[0].view=fora?e.vf:ctx.getCurrentTexture().createView();A.pf.timestampWrites=med?fimT:undefined;p=en.beginRenderPass(A.pf);p.setPipeline(pP);p.setBindGroup(0,bgG);p.setBindGroup(1,A.gp);p.draw(3);p.end();
  let a=null;if(med){a=anel.find(livre)||null;if(a){en.resolveQuerySet(qs,0,2,qb,0);en.copyBufferToBuffer(qb,0,a.b,0,16);a.livre=0}}
  cl[0]=en.finish();fila.submit(cl);if(a)a.b.mapAsync(1).then(()=>{const t=new BigUint64Array(a.b.getMappedRange());if(e.nT<8192)e.tempos[e.nT++]=Number(t[1]-t[0])/1e6;a.b.unmap();a.livre=1});
  vez++;quente=1;quadros++};
 const SOLv=new Float32Array(3),livre=a=>a.livre;e.le=async()=>{const w=A.w,h=A.h,l=w*4+255&~255,b=dv.createBuffer({size:l*h,usage:U.COPY_DST|U.MAP_READ}),n=dv.createCommandEncoder();n.copyTextureToBuffer({texture:e.tf},{buffer:b,bytesPerRow:l},[w,h]);fila.submit([n.finish()]);await b.mapAsync(1);const o=new Uint8ClampedArray(w*h*4),d=new Uint8Array(b.getMappedRange());for(let y=0;y<h;y++)o.set(d.subarray(y*l,y*l+w*4),y*w*4);b.destroy();canvas.getContext('2d').putImageData(new ImageData(o,w,h),0,0)};
 e.corta=()=>{quente=0};e.temTS=temTS;e.pronto=()=>fila.onSubmittedWorkDone();return e};
