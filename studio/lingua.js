'use strict';
/* RF Voce dentro Regia. Le regole di lingua NON stanno qui: arrivano da voce.js, generato dalla skill .claude/skills/rf-voce/SKILL.md.
   Qui ci sono solo il modo di passarle a Claude, la rotazione di aperture e chiusure e i controlli che la pagina fa da sola, senza chiamate. */
window.Lingua = (() => {
  const V = window.RFVOCE || {versione: '', sezioni: {}};
  const blocco = titoli => titoli.filter(t => V.sezioni[t]).map(t => t.toUpperCase() + '\n' + V.sezioni[t]).join('\n\n');
  const scrivere = () => blocco(['La voce di Riccardo', 'Come lavorare', 'Cosa deve sentirsi nella voce', 'Esempi di revisione', 'Esempio completo di tono'])
    + '\n\nQueste regole di voce valgono per ogni parola da dire e, se contrastano con la struttura, vincono loro. Gli esempi mostrano il tono: non riusarne le frasi.';
  // l'ultima rilettura, dentro la stessa chiamata: i difetti trovati facendo giudicare i copioni di prova
  const RILETTURA = 'Prima di rispondere rileggi tutto ad alta voce, frase per frase, e riscrivi in modo più semplice: le frasi con l\'ordine rovesciato o che al primo ascolto non si capiscono, le immagini da decifrare, le chiuse che suonano come una morale, le frasi che spiegano un\'emozione già mostrata dalla scena.';
  const giudicare = () => blocco(['La voce di Riccardo', 'Cosa deve sentirsi nella voce', 'Esempi di revisione']);

  /* ---------- varietà: a ogni copione tocca la combinazione usata meno di recente ---------- */
  const GIRI = {
    attacco: {pensiero: 'un pensiero che chi guarda si dice davvero, detto ad alta voce', scena: 'un gesto o un oggetto che si capisce al primo ascolto, detto in modo semplice', ironia: 'un\'osservazione ironica e affettuosa su un\'abitudine', battuta: 'una frase che si sente dire spesso, detta così com\'è tra virgolette, senza introdurla', ammissione: 'una cosa semplice che si ammette a fatica', consiglio: 'il gesto da fare, detto subito, e poi il perché'},
    percorso: {giornata: 'segue un momento della giornata, dall\'inizio alla fine', dialogo: 'procede come un botta e risposta con chi guarda', errore: 'parte dal tentativo che non funziona, spiega perché e lo aggiusta', confronto: 'mette vicini due modi di fare la stessa cosa', ritroso: 'parte da come va a finire e torna al punto in cui si poteva cambiare'},
    chiusura: {prova: 'invita a provare una cosa precisa e a raccontare com\'è andata', manda: 'dice a chi potrebbe servire e di mandarglielo', analisi: 'invita a scrivere ANALISI in privato, con un motivo che nasce dalla scena', commento: 'fa una domanda semplice a cui rispondere nei commenti'}
  };
  function turno(usati) { // usati: dal più recente al più vecchio
    return Object.fromEntries(Object.entries(GIRI).map(([giro, voci]) => {
      const visti = usati.map(u => u && u[giro]), eta = k => { const i = visti.indexOf(k); return i < 0 ? 1e6 : i; };
      return [giro, Object.keys(voci).reduce((a, b) => eta(b) > eta(a) ? b : a)];
    }));
  }
  const descrivi = t => Object.entries(GIRI).map(([giro, voci]) => `- ${giro}: ${voci[t[giro]]}`).join('\n');

  /* ---------- lettura di un copione a parti ---------- */
  const TITOLI = {'HOOK': 'hook', 'CORPO CENTRALE': 'corpo', 'SECONDO HOOK': 'rehook', 'SVILUPPO': 'sviluppo', 'CTA': 'cta'};
  const TITOLO = /^[\s*#]*(TIPO|HOOK|CORPO CENTRALE|SECONDO HOOK|SVILUPPO|CTA|ALTRI DUE HOOK|NOTE DI REGIA|IDENTITÀ VISIVA)(?![\p{L}])[\s*]*(?:\([^)]*\))?[\s*]*:?\s*(.*)$/u;
  function leggi(testo) {
    const parti = {}; let ora = null;
    String(testo || '').split('\n').forEach(r => {
      const m = r.match(TITOLO);
      if (m) { ora = TITOLI[m[1]] || null; if (ora) parti[ora] = m[2] ? [m[2]] : []; }
      else if (ora && r.trim()) parti[ora].push(r.trim());
    });
    const p = Object.fromEntries(Object.entries(parti).map(([k, v]) => [k, v.join('\n').trim()]));
    return Object.values(TITOLI).every(k => p[k]) ? p : null;
  }
  /* rimette le parti corrette al loro posto, lasciando com'è tutto il resto */
  function sostituisci(testo, nuove) {
    const esce = []; let salta = false;
    String(testo).split('\n').forEach(r => {
      const m = r.match(TITOLO); if (m) { const k = TITOLI[m[1]]; salta = !!k; if (k) return esce.push(m[1], nuove[k], ''); }
      if (!salta) esce.push(r);
    });
    return esce.join('\n').trim();
  }
  const parlato = p => Object.values(TITOLI).map(k => p[k] || '').join('\n').trim();

  /* ---------- controlli locali, gratuiti ---------- */
  const PAROLE_MINUTO = 140; // la skill indica 130–150: si sta nel mezzo
  const parole = t => String(t).toLowerCase().replace(/[’']/g, ' ').match(/[\p{L}\d]+/gu) || [];
  const conta = t => String(t).split(/\s+/).filter(x => /[\p{L}\d]/u.test(x)).length;
  const secondi = t => Math.round(conta(t) * 60 / PAROLE_MINUTO);
  const pezzi = (t, n = 8) => { const p = parole(t); return p.slice(0, Math.max(0, p.length - n + 1)).map((_, i) => p.slice(i, i + n).join(' ')); };
  // le formule da evitare e le frasi d'esempio si leggono dalla skill: se la skill cambia, cambia anche il controllo
  const virgolette = t => [...String(t || '').matchAll(/«([^»]+)»/g)].map(m => m[1]);
  const riga = (V.sezioni['Cosa deve sentirsi nella voce'] || '').split('\n').find(r => /formule intercambiabili/i.test(r)) || '';
  const FORMULE = virgolette(riga).map(f => parole(f).join(' ')).filter(Boolean);
  const ESEMPI = virgolette(V.sezioni['Esempi di revisione']).concat(virgolette(V.sezioni['Esempio completo di tono']));
  // «scrivimi nei commenti com'è andata» è un invito solo: scrivere, raccontare e dire contano insieme
  const INVITI = [/\bscriv(?:imi|etemi|ilo|i)\b|\bdimmi\b|\braccontami\b|\bfammi sapere\b|\bcommenta\b/i, /\bmanda(?:lo|glielo|telo|teglielo)\b|\bgira(?:lo|glielo)\b|\bcondividi(?:lo)?\b/i, /\bsalva(?:lo|telo)?\b/i, /\bsegui(?:mi)?\b/i];
  function ripetute(testo, altri) {
    const miei = new Set(pezzi(testo)); if (!miei.size) return [];
    const trova = [];
    altri.forEach(a => {
      const comuni = [...new Set(pezzi(a))].filter(x => miei.has(x) && !/\banalisi\b/.test(x));
      if (comuni.length && comuni.length / miei.size < .35) trova.push(comuni[0]); // oltre un terzo in comune è un'altra versione dello stesso copione
    });
    return trova;
  }
  /* p = {hook, corpo, rehook, sviluppo, cta}. Ogni voce: ok, testo da mostrare e, se serve, cosa chiedere a Claude */
  function controlla(p, altri = [], durata) {
    const testo = parlato(p), frasi = testo.split(/\n+|(?<=[.!?…])\s+/).map(x => x.trim()).filter(Boolean), piane = ' ' + parole(testo).join(' ') + ' ';
    const v = [], metti = (nome, ok, bene, male, correggi) => v.push({nome, ok, t: ok ? bene : male, correggi: ok ? '' : correggi || male});
    const h = conta(p.hook || '');
    metti('hook', h > 0 && h <= 12, `Hook di ${h} ${h === 1 ? 'parola' : 'parole'}`, `Hook di ${h} parole (massimo 12)`, `l'hook ha ${h} parole: devono essere al massimo 12 in totale`);
    const s = durata || secondi(testo);
    metti('durata', s >= 40 && s <= 62, `${durata ? 'Dura' : 'Circa'} ${Math.round(s)} s`, `${durata ? 'Dura' : 'Circa'} ${Math.round(s)} s (ideale 45–60)`, `a voce dura circa ${s} secondi: portalo tra 45 e 60 (da 105 a 140 parole in tutto)`);
    const formule = FORMULE.filter(f => piane.includes(' ' + f + ' ')), finte = testo.match(/\bnon (?:è|sono) (?:solo |una questione di )?[^.!?\n,:;]{2,45}[.,:;]\s*(?:ma )?(?:è|sono)(?![\p{L}])/iu);
    metti('artificiali', !formule.length && !finte, 'Nessuna frase fatta', 'Frase da spot: «' + (formule[0] || (finte && finte[0].replace(/\s+/g, ' ') + '…')) + '»', `suona da spot: "${formule[0] || (finte && finte[0])}". Dillo in modo diretto, partendo dalla scena`);
    let dom = 0, serie = 0; frasi.forEach(f => { dom = /\?["”»]?$/.test(f) ? dom + 1 : 0; serie = Math.max(serie, dom); });
    const quante = frasi.filter(f => /\?/.test(f)).length;
    metti('domande', serie < 3 && quante <= 4, 'Domande nella misura giusta', 'Troppe domande in serie', 'ci sono troppe domande retoriche: tieni solo quelle che faresti davvero a voce');
    let corte = 0, fila = 0; frasi.forEach(f => { corte = conta(f) <= 4 ? corte + 1 : 0; fila = Math.max(fila, corte); });
    metti('ritmo', fila < 4, 'Ritmo da conversazione', 'Frasi troppo spezzate, da trailer', 'ci sono troppi frammenti brevissimi di fila: legali come in una conversazione');
    const falso = testo.match(/\b(?:un[oa]? mi[oa]|una delle mie|uno dei miei|le mie|i miei|tant[ei] mi[ei]) (?:client|alliev|ragazz)[a-z]+|\b\d+ ?%|\bgarantit[oaie]|\brisultati (?:sicuri|certi)|€|\beuro\b/i);
    metti('credibilita', !falso, 'Niente clienti, numeri o promesse inventate', 'Da togliere: «' + (falso && falso[0]) + '»', `"${falso && falso[0]}" è un cliente, un dato o una promessa che Riccardo non ha fornito: toglilo`);
    const inviti = INVITI.filter(r => r.test(p.cta || '')).length, prova = /\bprova\b|\?/i.test(p.cta || '');
    metti('cta', inviti === 1 || (!inviti && prova), 'Un solo invito finale', inviti > 1 ? 'Più di un invito finale' : 'Manca l\'invito finale', inviti > 1 ? 'nella CTA ci sono più richieste: lasciane una' : 'manca un invito finale chiaro');
    const rip = ripetute(testo, altri), copiate = ripetute(testo, ESEMPI);
    metti('ripetizione', !rip.length && !copiate.length, 'Nessuna frase già usata', 'Già sentita: «' + (rip[0] || copiate[0]) + '…»', `"${rip[0] || copiate[0]}" è già in un altro copione o negli esempi: dillo con parole nuove`);
    return v;
  }
  const formula = testo => { const p = ' ' + parole(testo).join(' ') + ' '; return FORMULE.some(f => p.includes(' ' + f + ' ')); };
  return {versione: V.versione, RILETTURA, scrivere, giudicare, turno, descrivi, leggi, sostituisci, parlato, controlla, secondi, formula};
})();
