// Gera index.html: um arquivo, sem requisição externa. uso: npm run build
import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['source/principal.js'],bundle:true,minify:true,format:'esm',target:'chrome120',write:false,charset:'utf8',legalComments:'none',plugins:[{name:'wgsl',setup(b){b.onLoad({filter:/sombreadores\.js$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace(/\/\*wgsl\*\/`([^`]*)`/g,(m,c)=>'`'+c.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'\n').replace(/\n+/g,'\n')+'`'),loader:'js'}))}}]});
const f=(n,p,s)=>`@font-face{font-family:Alegreya;font-weight:${p};font-style:${s};src:url(data:font/woff2;base64,${fs.readFileSync('source/fonte/'+n+'.woff2').toString('base64')}) format("woff2")}`;
const css=(await build({stdin:{contents:fs.readFileSync('source/estilo.css','utf8'),loader:'css'},minify:true,write:false})).outputFiles[0].text;
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const h=fs.readFileSync('source/pagina.html','utf8').replace('<!--ESTILO-->',()=>`<style>/* Alegreya: Copyright 2011 The Alegreya Project Authors, SIL Open Font License 1.1 */${f('r',400,'normal')+f('b','700 800','normal')+f('i',400,'italic')}${css}</style>`).replace('<!--CODIGO-->',()=>`<script type="module">${js}</script>`);
fs.writeFileSync('index.html',h);console.log(`index.html ${(Buffer.byteLength(h)/1024).toFixed(1)} KB (código ${(js.length/1024).toFixed(1)}, fonte ${(['r','b','i'].reduce((a,n)=>a+fs.statSync('source/fonte/'+n+'.woff2').size*4/3,0)/1024).toFixed(1)})`);
