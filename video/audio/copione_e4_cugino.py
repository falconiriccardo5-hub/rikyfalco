"""Suoni di "Tuo cugino dice": identità FUMETTO (boing, bolle, gocce, timbri, carte, risata, fischiettio).
Da lanciare dentro video/, poi: audio/sound_design.py e4_cugino n3_cugino"""
import json
E=[]
def a(t,s,db,**k): E.append(dict(t=round(t,3),s=s,db=db,**k))
# 1 · te lo dico io
a(.0,'c_pop1',0); a(.08,'c_righello',-7,st=2)
for i,t in enumerate((.5,.68)): a(t,'c_boing',-9,st=i*3)
a(1.24,'c_bolla',-3); a(1.24,'whip',-9)
for i in range(6): a(1.74+i*.13,f'c_goccia{i%2}',-6+i*.4,st=(0,3,-2,5,1,4)[i],pan=.6*(-1)**i,dur=.3,out=.15)
a(2.33,'c_timbro',2,voce=False); a(2.33,'thud',0); a(2.33,'subdrop',-4,dur=.6,out=.4)
# 2 · la tessera
a(3.12,'slice',-5); a(3.6,'c_boing',-4,st=-3); a(4.3,'whoosh2',-9); a(4.44,'c_strisciata',-1); a(5.16,'c_timbro2',0); a(5.16,'thud',-3)
for i in range(2): a(5.12+i*.12,f'c_pop{i}',-9)
a(5.9,'c_proiettore',-7,inizio=True,dur=1.25,**{'in':.1,'out':.2}); a(5.9,'whdown',-8,st=-4)
# 3 · davanti a tutti
a(7.28,'c_piatto',-13,dur=.7,out=.5)
for i in range(8): a(7.42+i*.12,f'c_pop{i%4}',-6,st=(0,2,4,5,7,9,11,12)[i]*.6,pan=.6*(-1)**(i+1))
a(7.95,'c_risata',-13,inizio=True,dur=1.0,**{'in':.15,'out':.4})
a(8.44,'c_disco',-13,inizio=True,dur=.55,out=.1); a(8.62,'whoosh2',-10); a(8.98,'thud',-2); a(8.98,'c_boing',-5,st=-6)
# 4 · il foglio
a(9.52,'page',-6)
for i in range(3): a(9.6+i*.1,'flick',-8,st=i*2)
a(9.98,'c_righello',-7,st=-3); a(10.32,'c_accartoccia',0,inizio=True,dur=.7,out=.15); a(10.92,'c_scivola',-13,st=2,dur=.4,out=.1)
a(11.1,'c_riapre',-3,inizio=True,dur=.4,out=.1); a(11.3,'c_pallina',-9,pan=.4); a(11.59,'c_timbro',1,voce=False); a(11.59,'thud',-1)
# 5 · l'asso
a(12.74,'slice',-5,st=-2); a(12.9,'c_boing',-8); a(13.25,'c_mazzo',-10,dur=.7,out=.2); a(14.04,'c_gira',-1); a(14.12,'ding2',-11,st=5)
a(14.72,'whoosh',-4,st=-2); a(14.96,'c_piatto',-7,voce=False,dur=1.4,out=.8); a(14.96,'impact',-3)
for i in range(3): a(15.34+i*.12,'c_righello',-8,st=-5+i*2)
# 6 · il termometro
a(16.7,'slice',-6,st=1); a(17.02,f'c_goccia0',-5); a(17.3,f'c_goccia1',-6)
a(18.0,'c_vapore',-7,inizio=True,dur=.95,out=.35); a(18.25,'c_scivola',-11,inizio=True,dur=.6,out=.15); a(18.64,'ding',-12,st=5)
a(18.98,'c_boing',-6,st=-2); a(19.42,'c_pop1',-2,pan=-.5); a(20.2,'c_zip',-4); a(20.22,'c_pop2',-3); a(21.08,'c_pop3',-1,pan=.5,st=3)
# 7 · da soli
a(21.56,'slice',-6,st=2); a(21.9,'thud',-3); a(22.44,'power',-9,dur=.5,out=.15); a(22.52,'c_goccia0',-8,rev=False,st=-3)
for i in range(6): a(23.08+i*.2,'c_righello',-13+(i%2)*2,st=(-2,3,0,5,-3,4)[i],pan=.4*(-1)**i,dur=.3,out=.12)
a(23.86,'c_bolla',-8,st=3)
# 8 · tre vignette
a(24.74,'c_piatto',-12,dur=.6,out=.4); a(25.12,'c_boing',-7)
a(25.42,'whoosh2',-7,pan=[-.8,0]); a(25.6,'c_manubri',-2,dur=.9,out=.4); a(25.6,'thud',-3)
a(26.5,'whoosh2',-7,pan=[.8,0]); a(26.68,'thud',-3,st=2)
for i in range(3): a(26.64+i*.2,'click',-4,st=i*3)
a(27.46,'whoosh2',-7,pan=[-.8,0]); a(27.64,'thud',-3,st=4); a(27.7,'ding2',-11,st=2)
# 9 · il diario
a(28.32,'slice',-6); a(28.8,'c_diario',-4,inizio=True,dur=1.3,out=.3); a(29.72,'riser',-12,st=5,dur=.5,out=.02); a(29.98,'thud',-1); a(29.98,'ding',-8)
a(31.04,'c_pop0',-6); a(31.2,'c_bolla',-9); a(31.56,'c_bolla',-7,st=5)
# 10 · cambia discorso
a(32.54,'slice',-6,st=-2); a(32.75,'c_fischio',-14,inizio=True,dur=1.45,**{'in':.05,'out':.25})
for i in range(14): a(33.06+i*.052,'ratchet' if i%2 else 'flick',-15,st=(i%5)-2,dur=.12,out=.05)
a(33.5,'c_pop2',-10,pan=-.4)
# 11 · nei commenti
a(34.24,'slice',-6,st=3); a(34.96,'c_boing',-5); a(35.64,'c_bolla',-6)
for i in range(20): a(35.85+i*.05,f'c_tasto{i%4}',-9,st=(i*5%4)-1.5)
a(36.18,'thud',-5,st=2); a(36.54,'c_pop1',-4,pan=-.4); a(36.8,'c_pop3',-4,pan=.4); a(36.97,'dclick',-5); a(37.02,'ding',-7)
json.dump({'suoni':E,'silenzi':[[2.27,2.32],[11.53,11.58],[14.9,14.95]]},open('src/clone/e4_cugino_suoni.json','w'),indent=0); print(len(E))
