'use strict';
/* Le due scene animate di Regia: la sfera di energia della Skill e l'apertura di Oggi.
   Usa $, $$, G, anima, S, cop, reelDi, dec di app.js, che si carica subito dopo. */

/* ---------- sfera di energia (WebGL, tutta in codice) ---------- */
const Sfera = (() => {
  const vs = 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
  const fs = `precision highp float;
uniform vec2 r;uniform float t,e,l,o,a,cx;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return n(p)*.5+n(p*2.03+7.)*.27+n(p*4.1+3.)*.15+n(p*8.3)*.08;}
const vec3 buio=vec3(.07,.02,.26),viola=vec3(.36,.13,1.05),lilla=vec3(.92,.58,1.9),luce=vec3(3.,2.6,3.4);
const float R=.5,TERRA=-.66;
vec3 corpo(vec2 p){
 float d=length(p),k=1.-a;vec3 c=vec3(0);
 float f=fbm(vec3(p.x*3.4,p.y*2.3-t*(1.1+e),t*.3));
 vec2 q=vec2(p.x+(f-.5)*.5*max(p.y,0.),p.y>0.?p.y/(1.+1.05*e):p.y);
 float fi=smoothstep(.12*e+.02,-.06,length(q)-R*.94-(f-.5)*.62*e)*smoothstep(.1,.6,e);
 c+=mix(viola,lilla,smoothstep(.35,.75,f))*fi*(.3+.8*e)*(.35+1.3*smoothstep(.3,.7,f))*(1.-smoothstep(.55,1.02,p.y));
 c+=mix(viola,lilla,e*.6)*exp(-max(d-R,0.)*(8.-3.4*e))*(.14+.42*e);
 if(d<R){
  float z=sqrt(R*R-d*d)/R,rr=d/R,an=atan(p.y,p.x)+t*(.35+.7*e)-3.6*(1.-rr);
  vec3 s=vec3(rr*cos(an),rr*sin(an),z);
  float g=fbm(s*2.6+vec3(0,0,t*.22)),g2=fbm(s*5.5+vec3(4,t*.3,2));
  float caldo=smoothstep(1.02-.40*e,1.40-.38*e,g+.45*g2+(1.-rr)*.34*e);
  vec3 i=mix(buio,viola*.95,smoothstep(.28,.72,g));
  i=mix(i,lilla,caldo);i=mix(i,luce,caldo*caldo*caldo*(.15+.7*e)*(1.-rr*.45));
  i+=pow(1.-z,2.4)*mix(viola,lilla,.35+.5*e)*(.7+.5*e);
  vec3 no=vec3(p/R,z);
  i+=pow(max(dot(no,normalize(vec3(-.55,.62,.56))),0.),46.)*1.5+pow(max(dot(no,normalize(vec3(.6,-.35,.6))),0.),18.)*.12*lilla;
  c=mix(c,i,smoothstep(R,R-.012,d));
 }
 return c*k;}
void main(){
 vec2 p=(gl_FragCoord.xy*2.-r)/r.y;p.x-=cx;p.y+=.02;
 vec3 c=mix(vec3(.035,.02,.075),vec3(.085,.045,.19),exp(-dot(p,p)*.9))*(1.+e*.6);
 if(p.y>TERRA)c+=corpo(p);
 else{float g=TERRA-p.y;vec2 m=vec2(p.x+(n(vec3(p.x*9.,p.y*34.,t*.6))-.5)*.1*(.4+g*3.),TERRA+g*1.15);
  c*=.6;c+=corpo(m)*(.42-g*.7);c+=viola*exp(-p.x*p.x*3.)*exp(-g*7.)*(.12+.5*e);}
 vec2 w=vec2(p.x,(p.y-TERRA)*3.4);float an=abs(length(w)-o);
 c+=mix(lilla,luce,.3)*exp(-an*26.)*l*step(.01,o)*1.2;
 for(int i=0;i<3;i++){float k=float(i),sc=5.+k*3.;vec2 u=vec2(p.x+sin(t*.4+k*2.+p.y*2.)*.05,p.y-t*(.1+.05*k)*(.5+e))*sc;
  vec2 id=floor(u);float z=h(vec3(id,k+1.)),y=h(vec3(id,k+9.));vec2 g=fract(u)-.5-vec2(z-.5,y-.5)*.7;
  float v=step(.86-.34*e,h(vec3(id,k+21.)))*(.5+.5*sin(t*(1.+z*3.)+y*6.28));
  c+=mix(viola,lilla,z)*smoothstep(.13-.02*k,0.,length(g))*v*(.35+.75*e)*exp(-abs(p.x)*.45);}
 c+=mix(lilla,luce,.6)*l*exp(-dot(p,p)*2.)*.6;
 gl_FragColor=vec4(1.-exp(-c*1.35),1.);}`;
  const tela = document.createElement('canvas'), v = {e: .1, l: 0, o: 0, a: 0}; tela.setAttribute('aria-hidden', 'true');
  let gl, u, giro = 0, qualita = 1.5, lento = 0, prima = 0, tempo = 0, fallita = false, salta = 0, conta = 0;
  function prepara() {
    if (gl || fallita) return;
    gl = tela.getContext('webgl', {antialias: false, alpha: false, powerPreference: 'low-power'});
    if (!gl) { fallita = true; return; }
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([tipo, codice]) => { const s = gl.createShader(tipo); gl.shaderSource(s, codice); gl.compileShader(s); gl.attachShader(p, s); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { fallita = true; gl = null; return; }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const q = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, gl.FLOAT, false, 0, 0);
    u = Object.fromEntries(['r', 't', 'e', 'l', 'o', 'a', 'cx'].map(k => [k, gl.getUniformLocation(p, k)]));
  }
  function quadro(ora) {
    giro = 0;
    if (!gl || !tela.isConnected) return;
    if (salta && conta++ % (salta + 1)) { giro = requestAnimationFrame(quadro); return; }
    const passo = Math.min(100, ora - prima); prima = ora; tempo += passo / 1000;
    // se il dispositivo fatica, la sfera si disegna più piccola invece di andare a scatti
    lento = passo > 30 * (salta + 1) ? lento + 1 : Math.max(0, lento - .5);
    if (lento > 14) { if (qualita > .8) qualita *= .75; else if (salta < 2) salta++; lento = 0; }
    const L = tela.clientWidth, A = tela.clientHeight, k = Math.min(devicePixelRatio || 1, qualita), w = Math.max(1, Math.round(L * k)), h = Math.max(1, Math.round(A * k));
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    gl.viewport(0, 0, w, h); gl.uniform2f(u.r, w, h); gl.uniform1f(u.t, tempo + 20); gl.uniform1f(u.cx, w / h * .34);
    ['e', 'l', 'o', 'a'].forEach(x => gl.uniform1f(u[x], v[x]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (anima) giro = requestAnimationFrame(quadro);
  }
  const accendi = () => { if (!giro) giro = requestAnimationFrame(quadro); };
  const onda = forza => { if (anima) G.timeline().fromTo(v, {l: forza, o: .05}, {l: 0, o: 2.6, duration: 1.3, ease: 'power2.out'}); };
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; });
  tela.addEventListener('webglcontextrestored', () => { prepara(); accendi(); });
  let ultimo = null;
  return {
    v, accendi, onda, fissa: k => { qualita = k; lento = -1e9; },
    /* dopo ogni ridisegno: rimette la stessa tela nel posto nuovo e la porta all'energia giusta */
    posa() {
      const posto = $('[data-sfera]'); if (!posto) { ultimo = null; return; }
      prepara(); posto.prepend(tela); posto.classList.toggle('piatta', fallita);
      const energia = +posto.dataset.sfera, cifra = $('[data-cifra]', posto), voto = +cifra.dataset.cifra;
      if (ultimo === null) { Object.assign(v, {e: anima ? .02 : energia, l: 0, o: 0, a: 0}); tempo = 0; }
      if (!anima) { v.e = energia; return accendi(); }
      G.to(v, {e: energia, duration: ultimo === null ? 1.6 : 2.4, ease: 'power2.inOut', overwrite: 'auto'});
      if (ultimo !== null && voto !== ultimo) {
        const o = {v: ultimo};
        G.to(o, {v: voto, duration: .9, ease: 'power2.out', onUpdate: () => cifra.textContent = dec(o.v)});
        if (voto > ultimo) { onda(.9); G.fromTo(cifra, {scale: 1.45}, {scale: 1, duration: .8, ease: 'elastic.out(1,.45)'}); }
      }
      ultimo = voto; accendi();
    }
  };
})();

/* la sfera si apre come un fiore e dentro c'è la copertina del reel */
async function fiorisci(da, a) {
  const posto = $('[data-sfera]'); if (!anima || !posto) return;
  S.entrata = Date.now() + 5200;
  posto.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  const r = S.sk.reel && reelDi(S.sk.reel), f = document.createElement('div'), petalo = (g, k) => `<i style="--g:${g}deg;--k:${k}"></i>`;
  f.className = 'fiore'; f.setAttribute('aria-hidden', 'true');
  f.innerHTML = `<div class="petali">${[-78, 78, -52, 52, -26, 26, 0].map(g => petalo(g, 1)).join('')}</div>
    <div class="dentro">${r ? `<img src="${cop(r)}" alt="">` : '<b>Copione pronto</b>'}</div>
    <div class="petali davanti">${[-64, 64, -34, 34].map(g => petalo(g, .56)).join('')}</div>`;
  posto.append(f);
  const guadagno = document.createElement('em'); guadagno.textContent = '+' + dec(a - da); $('.lettura', posto).append(guadagno);
  const p = $$('.petali i', f), dentro = $('.dentro', f), sfera = Sfera.v;
  G.set(p, {rotate: 0, scale: 0}); G.set(dentro, {xPercent: -50, y: 40, scale: .15, rotateY: -200, opacity: 0, transformPerspective: 700}); G.set(guadagno, {scale: 0, rotate: -20});
  const tl = G.timeline()
    .to(sfera, {e: 1.15, duration: .7, ease: 'power2.in'}, 0)
    .to(posto, {x: 3, duration: .05, repeat: 9, yoyo: true, ease: 'none'}, .3)
    .set(posto, {x: 0}, .8)
    .add(() => Sfera.onda(1.5), .8)
    .to(sfera, {a: 1, duration: .45, ease: 'power2.out'}, .82)
    .to(p, {rotate: (i, el) => parseFloat(el.style.getPropertyValue('--g')), scale: (i, el) => +el.style.getPropertyValue('--k'), duration: 1.15, stagger: .035, ease: 'elastic.out(1,.62)'}, .82)
    .to(dentro, {y: 0, scale: 1, rotateY: 0, opacity: 1, duration: 1, ease: 'back.out(1.5)'}, 1)
    .to(guadagno, {scale: 1, rotate: -5, duration: .5, ease: 'back.out(3)'}, 1.5)
    .to(sfera, {e: .75, duration: 1}, 1.4)
    .to(dentro, {y: -8, duration: .8, ease: 'sine.inOut', yoyo: true, repeat: 1}, 2)
    .to([f, guadagno], {opacity: 0, duration: .3}, 3.7);
  await new Promise(ok => setTimeout(ok, 4050)); tl.kill();
  S.entrata = 0;
}

/* ---------- apertura di Oggi: REGIA e il kettlebell ---------- */
const Apertura = (() => {
  const CHIAVE = 'regia-apertura-2', oggi = () => new Date().toLocaleDateString('sv-SE');
  let attiva = false;
  const serve = () => { if (!anima || attiva) return false; try { return localStorage.getItem(CHIAVE) !== oggi(); } catch (e) { return true; } };
  const segna = () => { try { localStorage.setItem(CHIAVE, oggi()); } catch (e) {} };
  function carica(url) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }); }
  /* si segna come vista solo quando si è vista davvero (colpo a terra) o quando la salti tu */
  /* entraPagina: disegna Oggi con le sue animazioni, nel momento del colpo a terra */
  async function parti(entraPagina) {
    if (attiva) return; attiva = true;
    const lettera = i => `<b class="l${i}" aria-hidden="true">${'REGIA'[i]}</b>`;
    const el = document.createElement('div'); el.className = 'apertura';
    el.innerHTML = `<div class="fondale"><i class="alone"></i>${lettera(0)}${lettera(2)}${lettera(4)}</div><div class="fondale davanti">${lettera(1)}${lettera(3)}</div>
      <canvas class="scintille" aria-hidden="true"></canvas><i class="onda"></i><canvas class="kb" width="420" height="420" aria-hidden="true"></canvas><button class="bottone" type="button">Salta</button>`;
    document.body.append(el); document.body.style.overflow = 'hidden';
    const fondali = $$('.fondale', el), kb = $('.kb', el), sc = $('.scintille', el), onda = $('.onda', el), lett = [0, 1, 2, 3, 4].map(i => $('.l' + i, el)), c = kb.getContext('2d'), cs = sc.getContext('2d');
    let entrata = false, finita = false, tl = null, foglio = null;
    const entra_ = () => { if (!entrata) { entrata = true; entraPagina(); } };
    const fine = () => {
      if (finita) return; finita = true; attiva = false;
      if (tl) tl.kill();
      ['keydown', 'wheel', 'touchmove'].forEach(x => removeEventListener(x, salta, true));
      document.body.style.overflow = ''; entra_(); el.remove();
    };
    function salta(e) {
      if (finita) return;
      if (e && e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      if (e) segna();
      if (tl) tl.kill();
      entra_(); el.style.pointerEvents = 'none'; G.to(el, {opacity: 0, duration: .25, onComplete: fine}); setTimeout(fine, 500);
    }
    el.addEventListener('click', salta);
    ['keydown', 'wheel', 'touchmove'].forEach(x => addEventListener(x, salta, {capture: true, passive: true}));
    try {
      if (document.hidden) await new Promise(ok => { const v = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', v); ok(); } }; document.addEventListener('visibilitychange', v); });
      const attesa = new Promise((_, no) => setTimeout(no, 9000));
      [foglio] = await Promise.race([Promise.all([carica('kettlebell.webp'), document.fonts ? document.fonts.load('400 100px "Instrument Serif"', 'REGIA') : 0]), attesa]);
    } catch (e) { return salta(); }
    if (finita || entrata) return;

    const W = innerWidth, H = innerHeight, lato = Math.min(W * .62, H * .6, 520), v = $('.ventaglio'), q = v && v.getBoundingClientRect();
    const cx = q && q.width ? q.left + q.width / 2 : W / 2, fy = q && q.width ? q.top + q.height * .6 : H * .3;   // il centro del ventaglio
    const cy = H * (W > H ? .82 : .72), terra = cy - lato * .39, by = (cy + fy) / 2;   // il pavimento
    $('.alone', el).style.top = cy + 40 + 'px';
    kb.style.width = kb.style.height = lato + 'px';
    const o = {x: W * .95, y: H * 1.15, s: 3.7, g: -.6, i: 26, sx: 1, sy: 1, f: 1}, buco = {r: 0};
    const posa = () => {
      const n = ((Math.floor(o.g / Math.PI * 18) % 18) + 18) % 18;
      c.clearRect(0, 0, 420, 420); c.drawImage(foglio, n % 6 * 420, Math.floor(n / 6) * 420, 420, 420, 0, 0, 420, 420);
      G.set(kb, {x: o.x - lato / 2, y: o.y - lato / 2, scaleX: o.s * o.sx, scaleY: o.s * o.sy, rotate: o.i, opacity: o.f});
    };
    const dpr = Math.min(devicePixelRatio || 1, 1.5); sc.width = W * dpr; sc.height = H * dpr; cs.scale(dpr, dpr);
    let grani = [], prima = 0;
    const scintille = () => {
      const ora = tl.time(), d = Math.min(.05, Math.max(0, ora - prima)); prima = ora;
      cs.clearRect(0, 0, W, H); cs.globalCompositeOperation = 'lighter';
      grani.forEach(g => { g.vy += 1500 * d; g.x += g.vx * d; g.y += g.vy * d; g.t -= d; if (g.y > cy + 8 && g.vy > 0) { g.vy *= -.38; g.vx *= .7; }
        if (g.t > 0) { cs.globalAlpha = Math.min(1, g.t * 2.4); cs.strokeStyle = g.c; cs.lineWidth = g.r; cs.lineCap = 'round'; cs.beginPath(); cs.moveTo(g.x, g.y); cs.lineTo(g.x - g.vx * .022, g.y - g.vy * .022); cs.stroke(); } });
      cs.globalAlpha = 1;
    };
    const colpo = () => {
      segna();
      grani = Array.from({length: W < 700 ? 46 : 90}, () => { const an = Math.random() * Math.PI, f = 260 + Math.random() * 900; return {x: cx + (Math.random() - .5) * lato * .5, y: cy, vx: Math.cos(an) * f, vy: -Math.sin(an) * f * .85, t: .5 + Math.random() * .7, r: 1.5 + Math.random() * 3, c: ['#ffffff', '#cdbdf6', '#9a70f5', '#6d3bd2'][Math.floor(Math.random() * 4)]}; });
      entra_();
    };
    /* il kettlebell oscilla come un pendolo e urta le lettere che incontra */
    const posti = lett.map(b => { const z = b.getBoundingClientRect(); return z.left + z.width / 2; }), toccate = new Set();
    const urta = () => posti.forEach((x, i) => { if (!toccate.has(i) && tl.time() > .95 && o.x > x - lato * .1) { toccate.add(i); G.timeline().to(lett[i], {rotate: i % 2 ? 9 : -9, x: 22, duration: .12, ease: 'power2.out'}).to(lett[i], {rotate: 0, x: 0, duration: .8, ease: 'elastic.out(1,.35)'}); } });
    const pend = {a: -1.12}, su = () => { o.x = W / 2 + Math.sin(pend.a) * W * .47; o.y = H * .02 + Math.cos(pend.a) * H * .52; o.i = -pend.a * 26; };
    const ax = W / 2 + Math.sin(-1.12) * W * .47, ay = H * .02 + Math.cos(-1.12) * H * .52;
    const buca = () => { const m = `radial-gradient(circle at ${cx}px ${by + 40}px,transparent ${buco.r}px,#000 ${buco.r + Math.min(60, buco.r + 1)}px)`; fondali.forEach(f => { f.style.webkitMaskImage = m; f.style.maskImage = m; }); };
    G.set(lett, {y: H * .2, opacity: 0}); G.set(onda, {left: cx, top: cy, xPercent: -50, yPercent: -50, scale: 0, opacity: 0});
    el.classList.add('pronta');
    tl = G.timeline({onUpdate() { posa(); scintille(); urta(); }, onComplete: fine})
      .to(o, {x: ax, y: ay, s: 1, i: 29, duration: .95, ease: 'power3.inOut'}, 0)
      .to(o, {g: 5.6, duration: 2.12, ease: 'none'}, 0)
      .to(lett, {y: 0, opacity: 1, duration: .6, stagger: .08, ease: 'power3.out'}, .4)
      .to(pend, {a: .98, duration: .95, ease: 'sine.inOut', onUpdate: su}, .95)
      .to(o, {x: cx, duration: .5, ease: 'sine.inOut'}, 1.9)
      .to(o, {y: H * .1, i: 0, duration: .26, ease: 'power2.out'}, 1.9)
      .to(o, {y: terra, duration: .24, ease: 'power3.in'}, 2.16)
      .to(o, {g: Math.PI * 2 + .001, duration: .3, ease: 'power2.out'}, 2.12)
      .add(colpo, 2.4)
      .to(o, {sx: 1.16, sy: .84, duration: .05}, 2.4).to(o, {sx: 1, sy: 1, duration: .45, ease: 'elastic.out(1,.4)'}, 2.45)
      .fromTo(onda, {scale: 0, opacity: 1}, {scale: 1, opacity: 0, duration: .75, ease: 'power2.out', immediateRender: false}, 2.4)
      .fromTo(fondali, {y: 14}, {y: 0, duration: .5, ease: 'elastic.out(1.4,.25)', immediateRender: false}, 2.4)
      .to(lett, {x: i => (i - 2) * W * .16, y: i => -H * (.16 + (i % 2) * .1), rotate: i => (i - 2) * 16, opacity: 0, duration: .6, ease: 'power2.in', overwrite: 'auto'}, 2.44)
      .to(buco, {r: Math.hypot(W, H), duration: .85, ease: 'power2.in', onUpdate: buca}, 2.44)
      .to(o, {s: .3, y: fy, f: 0, duration: .5, ease: 'power2.inOut'}, 2.68)
      .to($('.bottone', el), {opacity: 0, duration: .2}, 2.4);
    posa();
  }
  return {serve, parti};
})();
