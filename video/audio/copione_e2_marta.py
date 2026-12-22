"""Suoni di "Marta, le sette di sera": identità DI CASA (orologio, legno, carta, pentola, timer da cucina).
Da lanciare dentro video/, poi: audio/sound_design.py e2_marta n1_marta"""
import json
E=[]
def a(t,s,db,**k): E.append(dict(t=round(t,3),s=s,db=db,**k))
# 1 · l'orologio
a(.0,'m_ingranaggi',-4,inizio=True,dur=.66,out=.08); a(.7,'m_dom2',-5,lp=900); a(.7,'m_tic0',-3)
for i,t in enumerate((1.25,1.6,2.4)): a(t,f'm_tic{i}',-10,pan=.3*(-1)**i)
a(1.82,'whdown',-6,st=-3,lp=2400); a(1.92,'power',-11,st=-4,dur=.6,out=.2)
a(2.8,'whoosh2',-6,st=-4,pan=[-.8,0]); a(2.92,'m_borsa',-1,pan=-.6); a(3.0,'m_coperchio',-7,pan=.6,dur=.7,out=.3)
for i,t in enumerate((3.14,3.3,3.43,3.54,3.63,3.71)): a(t,f'm_tic{i%4}',-9+i)
a(3.84,'riser',-6,st=4,dur=1.0,out=.02); a(3.88,'subwh',-3,dur=.9,out=.5)
# 2 · chi è
a(3.98,'thud',-3); a(3.98,'m_dom1',-8,lp=1800)
for i in range(9): a(4.24+i*.047,'m_tic1',-15+i*.6,st=i*.6)
a(4.68,'m_dom2',-6,st=3); a(5.4,'whoosh2',-6,st=-2,rev=True); a(5.62,'m_foglietto',-3); a(5.98,'m_cerchio',-5,inizio=True,dur=.3,out=.06)
a(7.12,'m_matita',-5,inizio=True,dur=.46,out=.05); a(7.74,'m_strappo',-1,voce=False)
for i in range(3): a(7.87+i*.09,'m_spunta',-6,st=i)
a(8.0,'m_timbro',1,voce=False); a(8.0,'thud',-2,lp=420); a(8.0,'sub',-4,dur=.7,out=.4)
a(8.98,'whdown',-4,st=2)
# 3 · domino
for i in range(4): a(9.12+i*.05,'m_dom1',-15,st=6-i,dur=.2,out=.1)
a(9.62,'whoosh2',-13,st=-6)
a(9.9,'m_dom1',-2,pan=-.5); a(10.24,'m_dom2',-1,pan=-.1,st=-1); a(10.58,'m_dom1',0,pan=.4,st=-3)
a(11.24,'riser',-7,st=6,dur=.8,out=.02); a(11.3,'m_dom3',2,st=-3,voce=False); a(11.3,'impact',0,voce=False); a(11.3,'subdrop',-1,dur=.9,out=.5)
# 4 · copertina e lunedì
a(11.9,'m_rivista',-1); a(12.03,'m_tratto2',-2,inizio=True,dur=.16,pan=-.3); a(12.17,'m_tratto',-1,inizio=True,dur=.18,pan=.3)
a(13.62,'whip',-4,pan=[-.2,.9]); a(13.74,'m_rivista',-6,pan=.8); a(13.9,'whoosh2',-9,st=-3)
for i in range(7): a(14.98+i*.085,'swish',-13+i*.4,st=-5+i,pan=.5*(-1)**i)
a(15.57,'m_tratto',-1,inizio=True,dur=.42,out=.1); a(15.72,'slice',-7)
# 5 · la borsa e la pentola
a(16.18,'whip',-4,pan=[-.8,.6]); a(16.44,'m_borsa',1); a(16.44,'thud',-5,lp=500)
a(17.18,'whip',-4,st=-2,pan=[-.6,.8]); a(17.42,'m_coperchio',-3,dur=.8,out=.3); a(17.1,'m_bolle',-10,inizio=True,dur=1.7,**{'in':.2,'out':.5})
a(18.3,'whoosh',-7,rev=True,st=-3)
a(19.04,'m_scorre',-3,inizio=True,dur=1.0,out=.2); a(19.16,'thud',-3); a(19.6,'impact',-2,voce=False); a(19.6,'m_vetro',-12,dur=1.2,out=.7)
# 6 · né tutto né niente
a(20.42,'thud',-6,st=2); a(21.14,'thud',0,st=-2); a(21.14,'subdrop',-3,dur=.8,out=.5); a(21.5,'whdown',-7,st=4,lp=3000)
a(22.14,'m_scorre',-6,st=2,inizio=True,dur=.6,out=.15)
a(22.92,'m_carica',-3,inizio=True,dur=.6,out=.04); a(23.54,'clack',-5); a(23.8,'m_campanello',-13,inizio=True,dur=.45,out=.25)
for i in range(3): a(24.62+i*.17,'m_dom2',-5,st=4+i*3,dur=.25,out=.1)
a(25.52,'m_foglietto',0); a(25.54,'thud',-7); a(25.56,'m_biro',-6,inizio=True,dur=.55,out=.08)
# 7 · tre esercizi
a(26.52,'whoosh2',-4,st=-3); a(26.64,'thud',-1,st=-2)
a(27.2,'whoosh2',-5,pan=[-.9,0]); a(27.32,'thud',-1); a(27.32,'clack',-10)
a(28.02,'whoosh2',-5,pan=[.9,0]); a(28.14,'m_elastico',0); a(28.14,'thud',-3,st=2)
a(29.02,'whoosh',-6,rev=True); a(29.07,'m_dom3',-6,lp=700)
# 8 · il segreto
a(29.36,'sub',-3,dur=.9,out=.6); a(29.98,'swish',-9)
a(30.46,'m_carta',0,voce=False); a(30.52,'ding2',-12); a(31.2,'m_carta2',-8)
a(31.6,'m_uccelli',-11,inizio=True,dur=3.0,**{'in':.3,'out':1.2}); a(31.9,'m_vetro',-10,dur=1.4,out=.8)
a(33.24,'m_foglietto',-2,pan=-.4); a(33.7,'m_foglietto',-1,st=2,pan=.4); a(33.72,'ding2',-14,st=3)
a(35.08,'m_biro',-7,inizio=True,dur=.9,out=.15)
a(36.98,'subwh',-3,dur=.9,out=.5); a(37.76,'thud',-3); a(37.86,'m_vetro',-6,dur=1.0,out=.5)
a(38.86,'thud',-4,st=2)
for i in range(7): a(38.72+i*.062,f'm_tasto{i%4}',-6,st=(i*5%4)-1.5)
a(39.24,'dclick',-6); a(39.34,'m_inviato',-4,voce=False)
a(40.14,'whdown',-8); a(40.62,'m_foglietto',0); a(40.62,'m_dom2',-3); a(40.62,'sub',-6,dur=.6,out=.4)
a(41.52,'m_cerchio',-2,inizio=True,dur=.36,out=.06); a(41.88,'m_campanello',-9,inizio=True,dur=.8,out=.5)
for i in range(3): a(42.4+i*.35,f'm_tic{i}',-8-i*2)
json.dump({'suoni':E,'silenzi':[[7.93,7.985],[11.23,11.285],[19.53,19.585]]},open('src/clone/e2_marta_suoni.json','w'),indent=0); print(len(E))
