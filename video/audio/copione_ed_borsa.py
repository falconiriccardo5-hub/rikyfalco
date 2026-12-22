"""Copione dei suoni di "La borsa alla porta": scrive src/clone/ed_borsa_suoni.json (da lanciare dentro video/), poi audio/sound_design.py ed_borsa n4_borsa"""
import json
E=[]
def a(t,s,db,**k): E.append(dict(t=round(t,3),s=s,db=db,**k))
# 1 · sette di mattina → sette di sera
a(.03,['es_sveglia','syn:beep'],-9,inizio=True,dur=.42,out=.06)
a(1.22,'flick',-7); a(1.42,'pop3',-9,st=-3)
a(1.69,['es_timbro','syn:stamp'],1,voce=False); a(1.69,'thud',-3,lp=400); a(1.69,'sub',-5,dur=.7,out=.4)
a(2.42,'ratchet',-6,inizio=True,dur=.82,out=.05); a(3.2,['es_scatto','clack'],-4)
a(2.75,'whdown',-11,lp=1800); a(3.0,['es_grilli','es_grilli_x','syn:tick'],-12 ,inizio=True,dur=.75,out=.3,**{'in':.2})
a(3.42,'swish',-8,st=-3)
# 2 · di corsa
a(3.9,'whoosh',-1,pan=[-.8,.8],voce=False)
for i,t in enumerate((3.97,4.3,4.63,4.96,5.29)): a(t,[f'es_passo{i}','syn:step'],-5+i*.5,pan=-.3+i*.15)
a(4.02,'thud',-7); a(4.3,'thud',-8,st=2); a(4.66,'pop',-9)
a(5.42,'slice',-3,pan=[-.2,.95])
for i in range(8): a(6.42+i*.045,'click',-13+i*.5,st=i*1.0,pan=-.6+i*.17)
a(6.46,['es_corda','syn:stretch'],-4,inizio=True,dur=.6,out=.15)
# 3 · casa e divano
a(7.2,'whdown',-4,voce=False); a(7.24,['es_pennarello','syn:scribble'],-8,inizio=True,dur=.6,out=.1); a(7.76,['es_chiave','dclick'],-4)
a(8.34,'riser',-6,st=9,dur=1.5,out=.02)
a(8.42,'impact',3,voce=False); a(8.42,['es_divano','thud'],0,voce=False); a(8.42,'subdrop',0,dur=1.0,out=.6,voce=False)
a(9.03,'bloop',-7,st=-7); a(9.06,'whoosh',-8,rev=True)
# 4 · il problema non è la sera
a(9.78,'pop',-6,st=-7); a(10.04,'thud',-6); a(10.6,'swish',-4,pan=[-.7,.7])
a(11.0,['es_lama','slice'],0,voce=False); a(11.06,'tear',-7); a(11.08,'sub',-3,dur=.8,out=.5)
for i in range(9): a(11.24+i*.03,'click',-15,st=3+i*.5,pan=-.5+i*.12)
a(12.0,'pop3',-8)
a(12.2,['es_spegni','power'],-8,inizio=True,dur=1.4,out=.25)
for i,q in enumerate((0,.1,.21,.33,.46,.61,.78,.97)): a(12.22+q,'click',-15,st=2-i*1.2)
a(13.22,'clatter2',-15,dur=.6,out=.2); a(13.4,['es_scarica','syn:beep'],-11); a(13.64,['es_scarica','syn:beep'],-11,st=-2)
# 5 · la sera prima
a(13.72,['es_riavvolgi','rewind'],0,inizio=True,dur=.72,out=.03,pan=[.8,-.8]); a(14.45,['es_stop','clack'],-3)
a(14.56,'thud',-5); a(14.9,'thud',-2,st=-2); a(14.9,'pop',-7,st=-2)
a(15.36,'pop3',-6,st=-5); a(15.68,'riser',-5,st=7,dur=1.4,out=.03); a(15.74,'subwh',-3,da=.3,dur=.9,out=.5)
# 6 · tre cose
a(16.28,'whthud',0); a(16.28,'thud',-3,st=-2); a(16.54,'click',-8)
a(17.0,['es_porta','clack'],1,voce=False); a(17.26,'whoosh2',-8,pan=[.6,-.6]); a(17.3,'ding',-9)
a(18.84,['es_pagina','page'],-5,pan=[.7,-.7]); a(18.86,'ding',-11,st=2); a(19.24,['es_penna','syn:scribble'],-5,inizio=True,dur=.9,out=.15)
a(20.42,'flick',-6); a(20.44,'ding',-9,st=4); a(20.95,['es_forbici','dclick'],0,voce=False); a(21.1,'swish',-9)
a(21.86,'whoosh2',-6)
for i in range(3): a(21.99+i*.09,'pop',-7,st=i*2)
# 7 · domani
a(22.66,'slice',-5,st=-4); a(22.8,'ratchet',-8,inizio=True,dur=.7,out=.05); a(23.48,['es_scatto','clack'],-5)
a(23.84,'pop',-6,st=-7)
for i in range(11): a(24.32+i*.022,'click',-16,pan=-.6+i*.12)
a(24.96,['es_crollo','clatter'],0,inizio=True,dur=.75,out=.25,voce=False)
a(25.42,'riser',-9,st=12,dur=1.2,out=.02)
a(25.5,'impact',0,st=2,voce=False); a(25.5,['es_borsa_giu','thud'],-2); a(25.5,'sub',-3,dur=.7,out=.4)
a(26.2,'swish',-6); a(26.24,['es_borsa_su','crinkle'],-2); a(26.36,'ding2',-9)
# 8 · mandalo
a(27.06,'whoosh',-3,pan=[-.7,.7]); a(27.55,'whoosh2',-9,st=4,pan=[-.9,.9]); a(27.12,'thud',-8)
a(28.02,'bloop',-7,dur=.5,out=.2)
for i in range(13): a(28.66+i*.055,[f'es_tasto{i%4}','dclick'],-9+(i%3),st=(i*5%4)-1.5)
a(29.26,'pop3',-9); a(29.56,'dclick',-4,voce=False); a(29.8,['es_invio','whoosh2'],-5,voce=False); a(29.8,'whoosh2',-9,st=3,voce=False)
json.dump({'suoni':E,'silenzi':[[8.36,8.415],[11.0-.07,10.99],[25.44,25.495]]},open('src/clone/ed_borsa_suoni.json','w'),indent=0)
print(len(E))
