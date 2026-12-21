# Subconjuntos das letras de 1500: português, tupi e sinais usados. Gera source/fonte/{r,i,g}.woff2
# r e i: Cardo, sobre os tipos que Francesco Griffo abriu para Aldo Manúcio (Veneza, 1495). g: Grenze Gotisch, gótica de título.
from fontTools.ttLib import TTFont;from fontTools.varLib.instancer import instantiateVariableFont as I;from fontTools import subset
import os
B='source/fonte/';ler=lambda *a:''.join(open(p,encoding='utf8').read() for p in a)
txt=ler('source/dados/textos.js','source/dados/palavras.js','source/pagina.html','source/interface.js','source/principal.js','source/estilo.css')
base=set(range(32,127))|set(map(ord,'áàâãéêíîĩóôõúüçñýỹÁÀÂÃÉÊÍÎĨÓÔÕÚÜÇÑÝỸ’‘“”—–…·«»º¶'));tudo={ord(c) for c in txt if ord(c)>=32}|base
for src,out,peso,feat,nome in(('Cardo-Regular.ttf','r',None,['kern','liga','dlig','onum','mark','mkmk','ccmp','locl'],'Vera Cruz Texto'),('Cardo-Italic.ttf','i',None,['kern','liga','onum','mark','mkmk','ccmp','locl'],'Vera Cruz Cursiva'),('GrenzeGotisch.ttf','g',520,['kern','liga','onum','mark','ccmp','locl'],'Vera Cruz Gotica')):
    f=TTFont(B+src);f=I(f,{'wght':peso}) if peso else f
    for n in f['name'].names:
        if n.nameID in(1,3,4,6,16):n.string=nome.replace(' ','') if n.nameID==6 else nome
    uni=tudo if out=='r' else base
    o=subset.Options();o.flavor='woff2';o.layout_features=feat;o.name_IDs=[0,1,2,13,14];o.hinting=False;o.desubroutinize=True
    s=subset.Subsetter(o);s.populate(unicodes=uni);s.subset(f);f.flavor='woff2';f.save(B+out+'.woff2');cm=f.getBestCmap();print(out,os.path.getsize(B+out+'.woff2'),'faltam:',''.join(chr(u) for u in sorted(uni) if u not in cm))
