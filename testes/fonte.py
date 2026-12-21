# Subconjunto da Alegreya: português, tupi e sinais usados. Gera source/fonte/*.woff2
from fontTools.ttLib import TTFont;from fontTools.varLib.instancer import instantiateVariableFont as I;from fontTools import subset
import os
B='source/fonte/';txt=open('source/dados/textos.js').read()+open('source/dados/palavras.js').read()+open('source/pagina.html').read()+open('source/interface.js').read()+open('source/principal.js').read()
uni=set(map(ord,txt))|set(range(32,127))|set(map(ord,'áàâãéêíîĩóôõúüçñýỹÁÀÂÃÉÊÍÎĨÓÔÕÚÜÇÑÝỸ’‘“”—–…·«»º'));uni={u for u in uni if u>=32}
for src,w,out in(('Alegreya.ttf',400,'r'),('Alegreya.ttf',750,'b'),('Alegreya-Italic.ttf',400,'i')):
    f=TTFont(B+src);f=I(f,{'wght':w});o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga','mark','mkmk','ccmp','locl'];o.name_IDs=[0,1,2,13,14];o.hinting=False;o.desubroutinize=True
    s=subset.Subsetter(o);s.populate(unicodes=uni);s.subset(f);f.flavor='woff2';f.save(B+out+'.woff2');cm=f.getBestCmap();print(out,os.path.getsize(B+out+'.woff2'),'faltam:',[chr(u) for u in uni if u not in cm][:12])
