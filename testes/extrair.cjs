// Separa texto e lógica do protótipo: gera source/dados/textos.js e source/historia.js. Roda uma vez, na etapa de leitura.
const ts=require(require('child_process').execSync('npm root -g').toString().trim()+'/typescript'),fs=require('fs');
let src=fs.readFileSync('historia/prototipo.html','utf8');src=src.slice(src.lastIndexOf('<script>')+8,src.lastIndexOf('</script>'));
const a=src.indexOf('/* ---------- Palavras'),b=src.indexOf('/* ---------- Motor');let cod=src.slice(a,b);
const sf=ts.createSourceFile('h.js',cod,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const T={},cont={},troca=[],usado=new Map();let lugar='geral';
const grava=(t,tipo)=>{const k0=lugar+'|'+t;if(usado.has(k0))return usado.get(k0);cont[lugar]=(cont[lugar]||0)+1;const id=lugar+'-'+String(cont[lugar]).padStart(2,'0');T[id]=t;usado.set(k0,id);return id};
const lit=n=>ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n);
const conv=n=>{if(lit(n))return n.text;if(!ts.isTemplateExpression(n))return null;let s=n.head.text;for(const p of n.templateSpans){const e=p.expression.getText();let m;
 if(m=e.match(/^T\('(\w+)'(?:,'(.)')?\)$/))s+=`{T:${m[1]}${m[2]||''}}`;else if(e==='esc(S.nome)')s+='{nome}';else if(m=e.match(/^nT\('(\w+)','(.*?)','(.*?)'\)$/))s+=`{se:${m[1]}|${m[2]}|${m[3]}}`;
 else if(/^T\(k\)$/.test(e))s+='{T:k}';else if(e==='a')s+='{a}';else if(e==='t')s+='{t}';else if(e==='g')s+='{g}';else if(/^W\[k\]\[[01]\]$/.test(e))s+=e.includes('[1]')?'{glosa}':'{palavra}';else return null;s+=p.literal.text}return s};
const args={say:[0],nota:[0],cod:[],acaba:[0],P:'*',olha:[1,2],aponta:[0,1],cap:[]};
const falta=[];
const visita=(n)=>{
 if(ts.isExpressionStatement(n)&&/^L\.(\w+)=/.test(n.getText()))lugar=n.getText().match(/^L\.(\w+)=/)[1];
 else if(ts.isExpressionStatement(n)&&/^Q\.(\w+)=/.test(n.getText()))lugar='Q-'+n.getText().match(/^Q\.(\w+)=/)[1];
 else if(ts.isExpressionStatement(n)&&/^frag\('(\w+)'/.test(n.getText()))lugar=n.getText().match(/^frag\('(\w+)'/)[1];
 else if(ts.isVariableStatement(n)&&n.parent===sf)lugar=n.declarationList.declarations[0].name.getText();
 const s=conv(n);
 if(s!==null&&lugar!=='W'){let ok=false,p=n.parent,q=n;
  while(p&&(ts.isConditionalExpression(p)&&p.condition!==q||ts.isBinaryExpression(p)||ts.isParenthesizedExpression(p)||ts.isArrayLiteralExpression(p)||ts.isElementAccessExpression(p)&&p.expression===q)){q=p;p=p.parent}
  if(ts.isCallExpression(p)){const f=p.expression.getText(),i=p.arguments.indexOf(q);if(args[f]==='*'||args[f]?.includes(i))ok=true;if(f==='frag'&&i===1||f==='frag'&&i===4)ok=true;if(f==='frag'&&i===6&&q.elements?.[1]===n)ok=true;if(/\.map$/.test(f))ok=false}
  if(ts.isPropertyAssignment(p)){const k=p.name.getText();if(['t','nao','nome'].includes(k))ok=true;if(['fato','fe','duvida','confia','desconfia','neutro'].includes(k)&&/ /.test(s))ok=true;if(k==='parte')ok=false}
  if(ts.isArrowFunction(p)&&/k\)=>/.test(p.getText()))ok=true;
  if(/^S\.resp\./.test(p.getText())&&ts.isExpressionStatement(p))ok=true;
  if(!ok&&/ /.test(s)&&/[a-zà-ú]{3}/.test(s)){falta.push(lugar+': '+s.slice(0,90));ok=true}
  if(ok&&s.trim()){const id=grava(s);const ex=/\{(a|t|g|glosa|palavra|T:k)\}/.test(s)?`x('${id}',{${['a','t','g','k'].filter(v=>s.includes(`{${v}}`)||v==='k'&&/glosa|palavra|T:k/.test(s)).join(',')}})`:`x('${id}')`;troca.push([n.getStart(),n.getEnd(),ex]);return}}
 ts.forEachChild(n,visita)};
visita(sf);
troca.sort((p,q)=>q[0]-p[0]).forEach(([i,f,e])=>cod=cod.slice(0,i)+e+cod.slice(f));
fs.writeFileSync('source/dados/textos.js','// Todos os textos do jogo. Extraídos das fontes por testes/extrair.cjs; não editar frases aqui sem mudar a fonte.\n// {T:palavra} é fala em tupi; {nome}, o protagonista; {se:palavra|a|b}, a se a palavra é desconhecida e b se conhecida.\nexport const TEXTOS={\n'+Object.entries(T).map(([k,v])=>`${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')+'\n};\n');
fs.writeFileSync('/tmp/historia-bruta.js',cod);
console.log(Object.keys(T).length,'textos; por contexto indireto:',falta.length);console.log(falta.join('\n'))
