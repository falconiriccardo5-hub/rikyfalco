"""Suoni di "Le ginocchia si cercano": identità LABORATORIO (laser, metro, fotocopiatrice, rullo, ferro, telecamera, respiro).
Da lanciare dentro video/, poi: audio/sound_design.py e3_squat n2_squat"""
import json
E=[]
def a(t,s,db,**k): E.append(dict(t=round(t,3),s=s,db=db,**k))
# 1 · risali
a(.0,'thud',-3,lp=700); a(.42,'s_respiro',-8,dur=1.2,out=.3); a(.55,'s_laser',-15,st=5,pan=.3,dur=.4,out=.15)
for i in range(5): a(1.0+i*.17,'s_conta',-19,st=-4+i*2,pan=.4*(-1)**i)
a(1.62,'whoosh2',-9,st=2); a(2.4,'s_corda',-1); a(2.4,'thud',-2); a(2.4,'subdrop',-5,dur=.6,out=.4)
# 2 · le tre ripetizioni: sempre più acute, sempre peggio
a(2.9,'whdown',-5); a(3.06,'clack',-6)
for i,(t,st) in enumerate(((3.0,0),(4.2,3),(5.44,6))):
    a(t+.1,'s_conta',-7,st=st,pan=(-.6,0,.6)[i]); a(t+.6,'s_metro',-9+i*2,st=st*.7,pan=(-.6,0,.6)[i])
a(4.34,'s_respiro2',-7,dur=1.1,out=.3); a(6.1,'s_corda',-6,st=2); a(6.9,'s_errore',-7)
# 3 · fotocopie
a(7.4,'whdown',-9,st=2)
for i,t in enumerate((7.5,7.86,8.2,8.58)): a(t+.02,f's_copia{i%3+1}',-6,inizio=True,dur=.32,out=.06); a(t+.02,'s_laser',-17,st=-5+i*2,dur=.3,out=.1)
a(8.44,'s_errore',-9,st=-2)
a(10.4,'riser',-6,st=3,dur=.7,out=.02); a(10.42,'s_ferro',-5,dur=1.4,out=.5); a(10.42,'impact',-4,lp=1400); a(10.44,'subdrop',-3,dur=.9,out=.5); a(10.5,'crinkle',-8)
# 4 · il rullo
a(11.22,'whdown',-6); a(11.5,'s_rullo',-5,inizio=True,dur=1.4,out=.05); a(12.98,'s_rullostop',-2); a(12.98,'thud',-7)
# 5 · giù ai piedi
a(14.3,'whdown',-1,st=-4); a(14.5,'thud',1,voce=False); a(14.5,'sub',-1,dur=.8,out=.5); a(14.52,'s_piede2',-2)
# 6 · tre appoggi: tre note che salgono
a(15.2,'whoosh2',-7,st=-2); a(15.3,'s_salva',-6)
for i,t in enumerate((16.74,17.52,18.1)): a(t,f's_piede{i+1}',-1,st=i); a(t,'s_sonar',-7,st=(0,4,7)[i],pan=(.1,-.5,.5)[i],rev=False)
a(18.4,'s_laser',-10,st=3,dur=.5,out=.2)
# 7 · direzione
a(18.86,'whoosh',-5,rev=True); a(18.96,'s_salva',-6,st=2); a(19.95,'s_metro',-5); a(20.02,'s_laser',-11,dur=.4,out=.2); a(20.5,'swish',-5,pan=[0,-.8]); a(20.56,'swish',-5,st=2,pan=[0,.8]); a(21.02,'ding2',-13)
# 8 · la livella
a(21.76,'whdown',-6,st=1); a(21.92,'s_salva',-6,st=4); a(22.05,'s_ferro',-3,dur=.9,out=.4); a(22.05,'thud',-1)
for i in range(4): a(22.3+i*.22,'s_sonar',-17,st=-7+i,pan=.5*(-1)**i)
for i in range(10): a(23.08+i*.16,'s_conta',-13+i*.7,st=-5+i*1.2)
a(24.6,'ding2',-9,st=2); a(24.6,'clack',-8)
# 9 · la telecamera
a(25.02,'whoosh2',-5,st=-1); a(25.24,'clack',-9); a(25.5,'s_rec',-6); a(26.26,'s_nastro',-7,inizio=True,dur=.42,out=.03); a(26.7,'s_scatto',-2)
# 10 · fermati
a(27.2,'whdown',-8)
for i in range(4): a(28.0+i*.17,'thud',-9+i*2,lp=260)
a(28.52,'s_freno',-6,inizio=False,dur=.6,out=.05); a(28.62,'s_manico',0,voce=False); a(28.62,'impact',0,voce=False); a(28.62,'sub',-1,dur=.9,out=.5)
a(29.14,'pop',-8)
# 11 · salvalo
a(29.94,'whoosh',-6,st=2); a(30.12,'thud',-5); a(30.44,'s_salva',2); a(30.46,'ding',-7); a(30.9,'pop2',-11)
json.dump({'suoni':E,'silenzi':[[10.36,10.42],[14.43,14.485],[28.53,28.6]]},open('src/clone/e3_squat_suoni.json','w'),indent=0); print(len(E))
