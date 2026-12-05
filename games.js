// Jeux de Pépite : génération des manches (logique pure, sans affichage).
// Montants en centimes pour éviter les erreurs d'arrondi. Quatre niveaux : p (6-7 ans), m (8-9 ans), g (10-12 ans), a (ados, 13 ans et plus).
export const LEVELS = [['p', 'Petits', '6-7 ans'], ['m', 'Moyens', '8-9 ans'], ['g', 'Grands', '10-12 ans'], ['a', 'Ados', '13 ans et +']];
export const levelOfAge = a => (a === '' || a == null) ? 'm' : a <= 7 ? 'p' : a <= 9 ? 'm' : a <= 12 ? 'g' : 'a';
import { PRIX } from './prix.js';
export const ROUNDS = 5, WIN = 4, PER_DAY = 3;

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const mcq = (ic, q, right, wrongs, why) => { const ws = wrongs.filter((w, i) => w !== right[1] && wrongs.indexOf(w) === i), o = shuffle([[String(right[0]), right[1]], ...ws.map((w, i) => ['x' + i, w])]); return { kind: 'mcq', ic, q, opts: o, answer: String(right[0]), why }; };
export const eu = c => (c % 100 ? (c / 100).toFixed(2).replace('.', ',') : String(c / 100)) + ' €';

const ITEMS = [['🍎', 'une pomme'], ['📕', 'un livre'], ['🎈', 'un ballon'], ['🧸', 'un ours en peluche'], ['⚽', 'un ballon de foot'], ['🍦', 'une glace'], ['🖍️', 'des crayons'], ['🧃', 'un jus de fruits'], ['🪁', 'un cerf-volant'], ['🎲', 'un jeu de dés'], ['🥐', 'un croissant'], ['🔦', 'une lampe de poche'], ['🧩', 'un puzzle'], ['🎨', 'une boîte de peinture']];
const PRODUCTS = [['✏️', 'stylo', 'stylos', 'un'], ['🍪', 'paquet de biscuits', 'paquets de biscuits', 'un'], ['🧃', 'jus de fruits', 'jus de fruits', 'un'], ['📒', 'cahier', 'cahiers', 'un'], ['🎾', 'balle de tennis', 'balles de tennis', 'une'], ['🍫', 'tablette de chocolat', 'tablettes de chocolat', 'une']];

// ---------- Le Marché ----------
function marcheRound(lv) {
  if (lv === 'p') { // payer le compte juste
    const [ic, name] = pick(ITEMS), price = R(3, 12) * 100;
    return { kind: 'pay', ic, name, price, coins: [100, 200, 500], tray: [], q: `Paie ${name} : il coûte ${eu(price)}. Pose le compte juste sur le comptoir.` };
  }
  if (lv === 'm') { // rendre la monnaie
    const [ic, name] = pick(ITEMS), price = R(3, 19) * 50, given = price < 500 ? pick([500, 1000]) : price < 1000 ? pick([1000, 2000]) : 2000;
    return { kind: 'change', ic, name, price, given, coins: [50, 100, 200, 500], tray: [], q: `Tu es le marchand ! Le client achète ${name} à ${eu(price)} et paie avec un billet de ${eu(given)}. Rends-lui la monnaie.` };
  }
  if (lv === 'a') { // remises en cascade et frais de livraison
    if (Math.random() < 0.5) {
      const P = pick([40, 50, 60, 80, 100]) * 100, r1 = pick([20, 30, 40, 50]), r2 = pick([10, 20]), after = Math.round(P * (100 - r1) / 100 * (100 - r2) / 100), naive = Math.round(P * (100 - r1 - r2) / 100);
      return mcq('🏷️', `Soldes : −${r1} % sur une veste à ${eu(P)}, puis −${r2} % de plus en caisse. Combien paies-tu ?`, [after, eu(after)], [eu(naive), eu(Math.round(P * (100 - r1) / 100))], `−${r2} % s’applique au prix déjà réduit (${eu(Math.round(P * (100 - r1) / 100))}), pas au prix de départ. Ça fait ${eu(after)}, et pas ${eu(naive)} : deux remises ne s’additionnent pas.`);
    }
    const a = R(20, 45) * 100 - 10, fa = pick([399, 499, 599, 699]), b = a + pick([-1, 1]) * R(1, 3) * 100 + R(0, 9) * 10, ta = a + fa, best = ta < b ? 'a' : 'b';
    if (Math.abs(ta - b) < 60) return marcheRound(lv);
    return { kind: 'deal', ic: '📦', q: 'Le même casque audio sur deux sites. Lequel revient le moins cher, livré chez toi ?', opts: [['a', `Site A : ${eu(a)} + ${eu(fa)} de livraison`], ['b', `Site B : ${eu(b)}, livraison offerte`]], answer: best, why: `Site A : ${eu(a)} + ${eu(fa)} = ${eu(ta)}. Site B : ${eu(b)}. Regarde toujours le prix total, frais de livraison compris !` };
  }
  // g : le meilleur prix
  const [ic, one, many, art] = pick(PRODUCTS), t = R(0, 2);
  let a, b, best, why;
  if (t === 0) { // lot contre unité
    const u = R(8, 20) * 10, n = R(2, 4), lotU = Math.round(u * (Math.random() < 0.5 ? R(70, 92) : R(105, 125)) / 100 / 10) * 10, lot = lotU * n;
    a = `1 ${one} à ${eu(u)}`; b = `Le lot de ${n} à ${eu(lot)}`; best = lotU < u ? 'b' : 'a';
    why = `Dans le lot, ${art} ${one} revient à ${eu(lotU)}, contre ${eu(u)} à l’unité.`;
    if (lotU === u) return marcheRound(lv);
  } else if (t === 1) { // pourcentage contre prix barré
    const P = R(10, 40) * 100, r = pick([10, 20, 25, 30, 50]), after = Math.round(P * (100 - r) / 100), Q = after + pick([-1, 1]) * R(3, 12) * 10;
    a = `${one[0].toUpperCase() + one.slice(1)} à ${eu(P)}, −${r} %`; b = `Le même chez le voisin : ${eu(Q)}`; best = after < Q ? 'a' : 'b';
    why = `−${r} % sur ${eu(P)}, ça fait ${eu(P - after)} de moins : ${eu(after)}. ${after < Q ? 'C’est moins que' : 'C’est plus que'} ${eu(Q)}.`;
  } else { // offert contre pourcentage
    const [buy, free] = pick([[2, 1], [3, 1], [4, 1]]), eq = Math.round(100 * free / (buy + free)), r = pick([20, 25, 30, 40].filter(x => x !== eq));
    a = `${buy} ${many} achetés, ${free} offert`; b = `−${r} % sur chaque ${one}`; best = eq > r ? 'a' : 'b';
    why = `${buy} achetés et ${free} offert, c’est payer ${buy} ${many} sur ${buy + free} : environ −${eq} %. ${eq > r ? 'Mieux que' : 'Moins bien que'} −${r} %.`;
  }
  return { kind: 'deal', ic, q: `Quelle est la meilleure affaire pour acheter des ${many} ?`, opts: [['a', a], ['b', b]], answer: best, why };
}

// ---------- La Course des tirelires ----------
// Petits : la régularité, avec de tout petits nombres. Moyens : commencer tôt. Grands : les intérêts, avec des nombres ronds.
const NAMES = [['Inès', 'Hugo'], ['Léa', 'Sami'], ['Jade', 'Noé'], ['Lina', 'Tom']];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin'];
function courseRound(lv) {
  const [A, B] = pick(NAMES), sw = Math.random() < 0.5; // qui est en tête change d'une manche à l'autre
  if (lv === 'p') {
    let pa, wa, pb, wb;
    do { pa = R(1, 2); wa = R(3, 6); pb = R(1, 3); wb = R(1, 2); } while (pa * wa - pb * wb < 2);
    const [X, Y, px, wx, py, wy] = sw ? [A, B, pa, wa, pb, wb] : [B, A, pb, wb, pa, wa], vx = px * wx, vy = py * wy;
    const t = (n, p, w) => `${n} met ${p} € ${w === 1 ? 'une seule fois' : `chaque semaine, pendant ${w} semaines`}`;
    return { kind: 'race', q: `${t(X, px, wx)}. ${t(Y, py, wy)}. Qui a le plus d’argent à la fin ?`, opts: [['a', X], ['b', Y]], answer: vx > vy ? 'a' : 'b',
      bars: [[X, vx], [Y, vy]], why: `${X} : ${vx} €. ${Y} : ${vy} €. Mettre un peu de côté souvent, ça finit par faire beaucoup !` };
  }
  if (lv === 'm') {
    const p = R(1, 3), m1 = R(0, 1), m2 = R(m1 + 2, 4), end = 5, w1 = (end - m1 + 1) * 4, w2 = (end - m2 + 1) * 4;
    const [X, Y, mx, my, wx, wy] = sw ? [A, B, m1, m2, w1, w2] : [B, A, m2, m1, w2, w1];
    return { kind: 'race', q: `${X} et ${Y} mettent chacun ${p} € de côté chaque semaine. ${X} commence en ${MOIS[mx]}, ${Y} en ${MOIS[my]}. En juin, qui a la plus grosse tirelire ?`, opts: [['a', X], ['b', Y]], answer: mx < my ? 'a' : 'b',
      bars: [[X, p * wx], [Y, p * wy]], why: `Même argent chaque semaine, mais ${mx < my ? X : Y} a commencé plus tôt : environ ${p * Math.max(wx, wy)} € contre ${p * Math.min(wx, wy)} €. Commencer tôt, c’est le secret !` };
  }
  if (lv === 'a') {
    const t = R(0, 2);
    if (t === 0) { const r = pick([4, 6, 8, 9, 12]), y = 72 / r; return mcq('⏱️', `Ton argent rapporte ${r} % par an et tu laisses tout. En combien d’années environ va-t-il doubler ?`, [y, `${y} ans`], [`${Math.round(100 / r)} ans`, `${y * 2} ans`], `La règle de 72 : 72 ÷ ${r} = ${y}. À ${r} % par an, ton argent double en ${y} ans environ, grâce aux intérêts qui rapportent à leur tour.`); }
    if (t === 1) { const m = pick([20, 30, 50]), v0 = m * 12 * 10, v = Math.round(m * ((1.04 ** 10 - 1) / 0.04) * 12 / 100) * 100; return mcq('📈', `${A} met ${m} € par mois pendant 10 ans, sur un placement à 4 % par an. Combien a-t-elle environ à la fin ?`, [v, `environ ${v.toLocaleString('fr-FR')} €`], [`${v0.toLocaleString('fr-FR')} €`, `environ ${Math.round(v0 * 2.2 / 100) * 100} €`], `Elle a versé ${v0.toLocaleString('fr-FR')} €. Les intérêts composés ajoutent environ ${(v - v0).toLocaleString('fr-FR')} €. Pas besoin de gros montants : la régularité et le temps font le travail.`); }
    const f = pick([1, 2]), g = Math.round(10000 * 1.05 ** 20), h = Math.round(10000 * (1.05 - f / 100) ** 20);
    return mcq('🧾', `10 000 € placés 20 ans à 5 % par an. Une banque prend ${f} % de frais chaque année. Combien perds-tu à cause des frais ?`, [g - h, `environ ${(Math.round((g - h) / 100) * 100).toLocaleString('fr-FR')} €`], [`${(f * 100 * 20).toLocaleString('fr-FR')} €`, `${(f * 100).toLocaleString('fr-FR')} €`], `Sans frais : environ ${g.toLocaleString('fr-FR')} €. Avec ${f} % de frais : environ ${h.toLocaleString('fr-FR')} €. Les frais grignotent aussi les intérêts futurs : regarde-les toujours avant de placer.`);
  }
  const t = R(0, 2);
  if (t === 0) { // les intérêts de la première année
    const s0 = pick([100, 200, 500]), r = pick([5, 10]), g = s0 * r / 100;
    const opts = shuffle([[String(g), `${g} €`], [String(g * 10), `${g * 10} €`], [String(r), `${r} €`]].filter((o, i, x) => x.findIndex(y => y[0] === o[0]) === i));
    if (opts.length < 3) return courseRound(lv);
    return { kind: 'mcq', q: `${A} a ${s0} € qui rapportent ${r} % par an. Combien gagne-t-elle la première année ?`, opts, answer: String(g), why: `${r} %, c’est ${r} € pour chaque 100 €. Avec ${s0} €, ça fait ${g} € en un an, sans rien faire !` };
  }
  if (t === 1) { // l'effet boule de neige
    const r = 10;
    return { kind: 'mcq', q: `${A} a 100 € à ${r} % par an. La première année, elle gagne 10 €. Et la deuxième année, si elle laisse tout dans sa tirelire ?`, opts: shuffle([['plus', 'Un peu plus que 10 €'], ['pareil', 'Pareil : 10 €'], ['moins', 'Moins que 10 €']]), answer: 'plus',
      why: `La deuxième année, les intérêts se calculent sur 110 € : elle gagne 11 €. Les intérêts rapportent à leur tour : c’est l’effet boule de neige !` };
  }
  // commencer tôt avec des intérêts, écarts nets
  const ya = pick([15, 20]), yb = pick([5, 8]), sa = 100, sb = 200, va = Math.round(sa * 1.1 ** ya), vb = Math.round(sb * 1.1 ** yb);
  const [X, Y, x, y, vx, vy, sx, sy] = sw ? [A, B, ya, yb, va, vb, sa, sb] : [B, A, yb, ya, vb, va, sb, sa];
  return { kind: 'race', q: `Leur argent rapporte 10 % par an. ${X} place ${sx} € pendant ${x} ans. ${Y} place ${sy} € pendant ${y} ans. Qui a le plus à la fin ?`, opts: [['a', X], ['b', Y]], answer: vx > vy ? 'a' : 'b',
    bars: [[X, vx], [Y, vy]], why: `${va > vb ? A : B} a mis moins d’argent mais l’a laissé plus longtemps : environ ${Math.max(va, vb)} € contre ${Math.min(va, vb)} €. Le temps est ton super pouvoir !` };
}

// ---------- Le Prix au kilo : comparer pour la même quantité ----------
// Petits : même prix ou même taille, il suffit de regarder. Moyens : 2 petits ou 1 grand, en euros ronds. Grands : comparer au kilo avec des formats simples.
// [icône, partitif, contenant, unité, prix réaliste au kilo ou au litre en centimes (min, max)]
const KPROD = [['🥣', 'des céréales', 'paquet', 'kg', [400, 800]], ['🍝', 'des pâtes', 'paquet', 'kg', [200, 400]], ['🍚', 'du riz', 'paquet', 'kg', [200, 500]], ['🍪', 'des biscuits', 'paquet', 'kg', [600, 1000]], ['🧃', 'du jus d’orange', 'bouteille', 'L', [200, 300]], ['🥛', 'du lait', 'bouteille', 'L', [100, 200]], ['💧', 'de l’eau', 'bouteille', 'L', [50, 100]]];
const qty = (g, u) => u === 'kg' ? (g < 1000 ? `${g} g` : `${String(g / 1000).replace('.', ',')} kg`) : (g < 1000 ? `${g / 10} cl` : `${String(g / 1000).replace('.', ',')} L`);
const cap = t => t[0].toUpperCase() + t.slice(1);
function kiloRound(lv) {
  const [ic, part, box, u, [lo, hi]] = pick(KPROD), fem = box === 'bouteille', small = fem ? 'petite bouteille' : 'petit paquet', big = fem ? 'grande bouteille' : 'grand paquet';
  const s1 = u === 'kg' ? 500 : 1000, s2 = s1 * 2;
  if (lv === 'p') {
    if (Math.random() < 0.5) { // même prix : on prend le plus grand
      const p = R(2, 4) * 100;
      return { kind: 'deal', ic, q: `${cap(part)} : les deux coûtent ${eu(p)}. Lequel te donne le plus pour ton argent ?`, opts: shuffle([['a', `${cap(small)} de ${qty(s1, u)}`], ['b', `${cap(big)} de ${qty(s2, u)}`]]), answer: 'b',
        why: `Même prix, mais ${fem ? 'la grande bouteille' : 'le grand paquet'} contient deux fois plus. Pour ${eu(p)}, tu en as plus !` };
    }
    const p1 = R(1, 3) * 100, p2 = p1 + R(1, 2) * 100; // même taille : on prend le moins cher
    return { kind: 'deal', ic, q: `${cap(part)} : ${fem ? 'deux bouteilles' : 'deux paquets'} de ${qty(s1, u)}, exactement ${fem ? 'les mêmes' : 'les mêmes'}. Lequel choisis-tu ?`, opts: shuffle([['a', `Celui à ${eu(p1)}`], ['b', `Celui à ${eu(p2)}`]]), answer: 'a',
      why: `Même quantité : le moins cher, c’est celui à ${eu(p1)}. Tu gardes ${eu(p2 - p1)} pour ta tirelire !` };
  }
  if (lv === 'm') { // 2 petits ou 1 grand, euros ronds
    const p1 = R(1, 3) * 100, p2 = 2 * p1 + pick([-1, 1]) * 100, best = p2 < 2 * p1 ? 'b' : 'a';
    return { kind: 'deal', ic, q: `${cap(part)} : pour avoir ${qty(s2, u)}, que vaut-il mieux acheter ?`, opts: [['a', `2 ${fem ? 'petites bouteilles' : 'petits paquets'} de ${qty(s1, u)} à ${eu(p1)} ${fem ? 'chacune' : 'chacun'}`], ['b', `1 ${big} de ${qty(s2, u)} à ${eu(p2)}`]], answer: best,
      why: `2 × ${eu(p1)} = ${eu(2 * p1)}, contre ${eu(p2)} pour ${fem ? 'la grande' : 'le grand'}. ${best === 'b' ? (fem ? 'La grande bouteille gagne !' : 'Le grand paquet gagne !') : (fem ? 'Ici, la grande bouteille coûte plus cher !' : 'Ici, le grand paquet coûte plus cher !')}` };
  }
  if (lv === 'a') { // formats inhabituels, prix non ronds
    const [a1, a2] = u === 'kg' ? pick([[400, 750], [250, 1000], [750, 1200], [330, 900]]) : pick([[330, 1500], [750, 2000], [500, 1250]]);
    const ka = R(lo, hi), pa = Math.max(50, Math.round(ka * a1 / 1000 / 10) * 10 - 1), fb = pick([0.8, 0.88, 1.12, 1.25]), pb = Math.round(ka * a2 / 1000 * fb / 10) * 10 - 1, kpa = pa * 1000 / a1, kpb = pb * 1000 / a2;
    if (Math.abs(kpa - kpb) / Math.max(kpa, kpb) < 0.08) return kiloRound(lv);
    const le = u === 'kg' ? 'le kilo' : 'le litre';
    return { kind: 'deal', ic, q: `${cap(part)} : lequel est le moins cher ${u === 'kg' ? 'au kilo' : 'au litre'} ?`, opts: shuffle([['a', `${qty(a1, u)} à ${eu(pa)}`], ['b', `${qty(a2, u)} à ${eu(pb)}`]]), answer: kpa < kpb ? 'a' : 'b',
      why: `${qty(a1, u)} à ${eu(pa)} : ${eu(Math.round(kpa))} ${le}. ${qty(a2, u)} à ${eu(pb)} : ${eu(Math.round(kpb))} ${le}. Les formats bizarres sont faits pour brouiller la comparaison : le prix ${u === 'kg' ? 'au kilo' : 'au litre'} tranche.` };
  }
  // grands : prix au kilo avec des formats simples (500 g et 1 kg, 1 L et 2 L)
  const p1 = Math.max(30, Math.round(R(lo, hi) * s1 / 1000 / 10) * 10), k1 = p1 * 1000 / s1, f = pick([0.75, 0.85, 1.2, 1.3]), p2 = Math.round(k1 * s2 / 1000 * f / 10) * 10, k2 = p2 * 1000 / s2;
  if (Math.abs(k1 - k2) / Math.max(k1, k2) < 0.1) return kiloRound(lv);
  const le = u === 'kg' ? 'le kilo' : 'le litre';
  return { kind: 'deal', ic, q: `${cap(part)} : lequel coûte le moins cher ${u === 'kg' ? 'au kilo' : 'au litre'} ?`, opts: shuffle([['a', `${qty(s1, u)} à ${eu(p1)}`], ['b', `${qty(s2, u)} à ${eu(p2)}`]]), answer: k1 < k2 ? 'a' : 'b',
    why: `${qty(s1, u)} à ${eu(p1)}, ça fait ${eu(Math.round(k1))} ${le}. ${qty(s2, u)} à ${eu(p2)}, ça fait ${eu(Math.round(k2))} ${le}. Le prix ${u === 'kg' ? 'au kilo' : 'au litre'} est écrit en petit sur les étiquettes : regarde la prochaine fois !` };
}

// ---------- Envie ou besoin ? ----------
const BESOINS = [['🪥', 'une brosse à dents'], ['🧼', 'du savon'], ['🧥', 'un manteau pour l’hiver'], ['📓', 'un cahier pour l’école'], ['🍞', 'du pain'], ['👓', 'des lunettes pour bien voir'], ['🧦', 'des chaussettes à ta taille'], ['☂️', 'un parapluie quand il pleut']];
const ENVIES = [['🍬', 'des bonbons'], ['🎮', 'un nouveau jeu vidéo'], ['🧸', 'une peluche de plus'], ['🍭', 'une sucette'], ['🃏', 'des cartes à collectionner'], ['🦖', 'une figurine'], ['✨', 'des autocollants brillants'], ['🎈', 'un ballon de baudruche']];
function envieRound(lv) {
  if (lv === 'p') {
    const b = Math.random() < 0.5, [ic, name] = pick(b ? BESOINS : ENVIES);
    return { kind: 'deal', ic, q: `${name[0].toUpperCase() + name.slice(1)} : c’est un besoin ou une envie ?`, opts: [['besoin', 'Un besoin'], ['envie', 'Une envie']], answer: b ? 'besoin' : 'envie',
      why: b ? 'C’est un besoin : on en a vraiment besoin pour vivre, être propre, au chaud ou apprendre.' : 'C’est une envie : ça fait plaisir, mais on peut s’en passer. Les envies, on les achète quand il reste de l’argent !' };
  }
  if (lv === 'm') {
    const [bi, bn, pb] = pick([['🪥', 'une brosse à dents', 2], ['🧼', 'du savon', 2], ['📓', 'un cahier pour l’école', 3], ['🍞', 'du pain', 1], ['🧦', 'des chaussettes', 4], ['✏️', 'des crayons pour l’école', 3]]), e = shuffle([['🍬', 'des bonbons', 2], ['🍭', 'une sucette', 1], ['🃏', 'des cartes à collectionner', 3], ['🦖', 'une figurine', 6], ['✨', 'des autocollants brillants', 3], ['🎈', 'un ballon de baudruche', 2], ['🧸', 'une petite peluche', 8]]).slice(0, 2), pe = [e[0][2], e[1][2]];
    return { kind: 'deal', ic: '👛', q: `Il te reste 10 € pour la semaine. Qu’achètes-tu en premier ?`, opts: shuffle([['besoin', `${bi} ${bn} (${pb} €)`], ['envie1', `${e[0][0]} ${e[0][1]} (${pe[0]} €)`], ['envie2', `${e[1][0]} ${e[1][1]} (${pe[1]} €)`]]), answer: 'besoin',
      why: `D’abord le besoin : ${bn}. Il reste ensuite ${10 - pb} € pour une envie, si tu veux. Dans l’autre sens, tu risques de ne plus avoir assez pour l’essentiel.` };
  }
  if (lv === 'a') {
    const t = R(0, 2);
    if (t === 0) { const a = pick([60, 80, 90]), na = pick([40, 50, 60]), b = pick([15, 20, 25]), nb = pick([2, 3]), ca = Math.round(a * 100 / na), cb = Math.round(b * 100 / nb); return { kind: 'deal', ic: '👟', q: `Quelles baskets reviennent le moins cher à chaque fois que tu les portes ?`, opts: shuffle([['a', `Solides, à ${a} €, portées ${na} fois`], ['b', `À la mode, à ${b} €, portées ${nb} fois`]]), answer: ca < cb ? 'a' : 'b', why: `${a} € ÷ ${na} = ${eu(ca)} par sortie. ${b} € ÷ ${nb} = ${eu(cb)} par sortie. Le prix d’étiquette ne dit pas tout : compte le prix par utilisation.` }; }
    if (t === 1) { const subs = shuffle([['musique', 1199], ['vidéo', 1349], ['jeux', 899], ['cloud', 299], ['dessins animés', 699]]).slice(0, 3), m = subs.reduce((x, y) => x + y[1], 0), y = m * 12; return mcq('📺', `Abonnements ${subs.map(x => `${x[0]} (${eu(x[1])})`).join(', ')} chaque mois. Combien par an ?`, [y, eu(y)], [eu(m * 10), eu(Math.round(y / 2))], `${eu(m)} par mois × 12 = ${eu(y)} par an. Les petits prélèvements s’oublient vite : fais le compte une fois par an et résilie ceux que tu n’utilises plus.`); }
    const inc = pick([600, 800, 1000]), rent = pick([350, 400, 450]), food = pick([180, 200, 220]), tr = pick([30, 40]), ph = pick([10, 15, 20]), rest = inc - rent - food - tr - ph;
    return mcq('🎓', `Premier appart d’étudiant : ${inc} € par mois. Loyer ${rent} €, courses ${food} €, transports ${tr} €, forfait ${ph} €. Il reste combien pour le reste ?`, [rest, `${rest} €`], [`${rest + rent} €`, `${rest - 100} €`], `${inc} − ${rent} − ${food} − ${tr} − ${ph} = ${rest} €. C’est avec ça qu’il faut payer les sorties, les vêtements… et mettre un peu de côté. Faire son budget, c’est savoir à l’avance.`);
  }
  const t = R(0, 3);
  if (t === 0) { const m = pick([2, 3, 5]), y = m * 12; return { kind: 'mcq', ic: '📱', q: `Un jeu sur tablette coûte ${m} € par mois. Combien ça fait sur une année ?`, opts: shuffle([[String(y), `${y} €`], [String(m), `${m} €`], [String(m * 4), `${m * 4} €`]]), answer: String(y), why: `12 mois × ${m} € = ${y} €. Un petit prix chaque mois, ça finit par faire beaucoup : c’est le piège des abonnements !` }; }
  if (t === 1) return { kind: 'mcq', ic: '🧸', q: 'Tu vois un jouet à 20 € qui te fait très envie. Que fais-tu ?', opts: shuffle([['envie', 'Je l’achète tout de suite'], ['attendre', 'J’attends une semaine et je vois si j’en ai toujours envie'], ['envie2', 'J’emprunte de l’argent pour l’acheter']]), answer: 'attendre', why: 'Attendre une semaine, c’est l’astuce des pros : souvent, l’envie passe toute seule. Et si elle est toujours là, tu achèteras sans regret.' };
  if (t === 2) return { kind: 'mcq', ic: '📢', q: 'Une pub crie : « Dernière chance, plus que 2 heures ! » Qu’en penses-tu ?', opts: shuffle([['envie', 'Il faut vite acheter'], ['ruse', 'C’est une astuce pour me faire acheter sans réfléchir'], ['envie2', 'C’est forcément une bonne affaire']]), answer: 'ruse', why: 'Les pubs pressées veulent t’empêcher de réfléchir. Une vraie bonne affaire supporte bien une nuit de réflexion !' };
  return { kind: 'mcq', ic: '💶', q: 'Tu reçois 10 € d’argent de poche. Quel plan est le plus malin ?', opts: shuffle([['envie', 'Tout dépenser le jour même'], ['plan', 'En mettre une partie de côté et garder le reste pour se faire plaisir'], ['envie2', 'Tout dépenser, et emprunter si ça ne suffit pas']]), answer: 'plan', why: 'Un peu de côté, un peu pour le plaisir : c’est l’équilibre qui marche, et c’est exactement ce que tu fais avec ta paie !' };
}

// ---------- Le Défi de la guimauve ----------
const TREATS = [['🍬', 'bonbon', 'bonbons'], ['🍪', 'biscuit', 'biscuits'], ['⭐', 'autocollant', 'autocollants'], ['🧁', 'petit gâteau', 'petits gâteaux']];
const plural = (n, a, b) => `${n} ${n > 1 ? b : a}`;
function guimRound(lv) {
  if (lv === 'p') {
    const [ic, one, many] = pick(TREATS), d = pick(['dans 5 minutes', 'après le goûter', 'demain']), later = Math.random() < 0.65, n = R(1, 2), m = later ? n + R(1, 2) : pick([n, Math.max(1, n - 1)]);
    return { kind: 'deal', ic, q: `${plural(n, one, many)} maintenant, ou ${plural(m, one, many)} ${d} ?`, opts: [['now', `Maintenant : ${plural(n, one, many)}`], ['later', `J’attends : ${plural(m, one, many)}`]], answer: m > n ? 'later' : 'now',
      why: m > n ? `En attendant un peu, tu en as ${m} au lieu de ${n}. La patience rapporte !` : `Attendre pour avoir ${m === n ? 'pareil' : 'moins'} ? Pas la peine : ici, autant le prendre tout de suite.` };
  }
  if (lv === 'm') {
    const x = pick([5, 10, 20]), good = Math.random() < 0.6;
    const [y, d] = good ? pick([[x * 1.2, 'dans une semaine'], [x * 1.5, 'dans un mois'], [x * 2, 'dans un mois']]) : pick([[x, 'dans un mois'], [x + 0.1, 'dans un an'], [x * 0.9, 'dans une semaine']]);
    const yv = Math.round(y * 100) / 100, ys = eu(Math.round(yv * 100));
    return { kind: 'deal', ic: '⏳', q: `${x} € maintenant, ou ${ys} ${d} ?`, opts: [['now', `${x} € maintenant`], ['later', `${ys} ${d}`]], answer: good ? 'later' : 'now',
      why: good ? `Attendre ${d.replace('dans ', '')} pour gagner ${eu(Math.round((yv - x) * 100))} de plus : ça vaut le coup !` : `Attendre ${d.replace('dans ', '')} pour ${yv > x ? 'quelques centimes' : yv === x ? 'la même chose' : 'moins'} ? Ça ne vaut pas la peine.` };
  }
  if (lv === 'a') {
    const inf = pick([2, 3, 4, 5]), y = pick([1, 2, 5]), v = Math.round(100 / (1 + inf / 100) ** y);
    if (Math.random() < 0.5) return mcq('🛏️', `Tu caches 100 € sous ton matelas pendant ${y} an${y > 1 ? 's' : ''}. Les prix montent de ${inf} % par an. Tes 100 € achèteront autant que combien d’aujourd’hui ?`, [v, `environ ${v} €`], ['100 €', `${100 + inf * y} €`], `Les billets ne bougent pas, mais les prix montent : c’est l’inflation. Tes 100 € ne vaudront plus qu’environ ${v} € d’aujourd’hui. L’argent qui dort perd de la valeur.`);
    const liv = pick([2, 3]), inf2 = pick([1, 2, 4, 5]), real = liv - inf2;
    return mcq('🏦', `Ton livret rapporte ${liv} % par an, et les prix montent de ${inf2} % par an. Que devient ton pouvoir d’achat ?`, [real > 0 ? 'up' : real < 0 ? 'down' : 'eq', real > 0 ? `Il augmente d’environ ${real} %` : real < 0 ? `Il baisse d’environ ${-real} %` : 'Il ne bouge pas'], [real > 0 ? `Il baisse d’environ ${real} %` : `Il augmente de ${liv} %`, `Il augmente de ${liv + inf2} %`].filter((x, i, a) => a.indexOf(x) === i), `Ce qui compte, c’est le taux moins l’inflation : ${liv} − ${inf2} = ${real} %. ${real < 0 ? 'Même placé, ton argent perd un peu de valeur.' : real > 0 ? 'Ton argent gagne vraiment en valeur.' : 'Ton argent garde tout juste sa valeur.'}`);
  }
  // grands : comparer l'offre à ce que rapporterait un livret
  const r = pick([2, 3]), n = pick([1, 2]), x = 100, good = Math.random() < 0.55, k = good ? pick([10, 15, 20]) * n / 1 : pick([1, 2]) * n / 2;
  const y = Math.round(x * (1 + k / 100)), liv = Math.round(x * (1 + r * n / 100));
  return { kind: 'deal', ic: '🏦', q: `On te propose ${x} € aujourd’hui, ou ${y} € dans ${n} an${n > 1 ? 's' : ''}. Ton livret rapporte ${r} % par an. Que choisis-tu ?`, opts: [['now', `${x} € aujourd’hui, que je place sur mon livret`], ['later', `${y} € dans ${n} an${n > 1 ? 's' : ''}`]], answer: y > liv ? 'later' : 'now',
    why: `Sur le livret, ${x} € deviennent environ ${liv} € en ${n} an${n > 1 ? 's' : ''}. ${y > liv ? `L’offre de ${y} € est meilleure : attendre rapporte plus.` : `L’offre de ${y} € rapporte moins : mieux vaut prendre l’argent et le placer.`}` };
}

// ---------- Les Paniers : ne pas mettre tous ses œufs dans le même panier ----------
// Règle simple : on range ses œufs, le renard vole un ou plusieurs paniers, il faut garder assez de points.
// Ça se corse au fil des 5 manches : œufs d'or (3 points), petits paniers, et chez les Grands un renard malin qui vole toujours le panier qui vaut le plus.
export const GOLD = 3;
function splitsCap(n, caps) { // façons de ranger n œufs dans des paniers aux places restantes données
  if (!caps.length) return n === 0 ? [[]] : [];
  const out = []; for (let x = Math.min(n, caps[0]); x >= 0; x--) for (const rest of splitsCap(n - x, caps.slice(1))) out.push([x, ...rest]);
  return out;
}
const bVal = (d, g, i) => d[i] + GOLD * g[i];
const worstKept = (r, d, g) => { const v = d.map((_, i) => bVal(d, g, i)).sort((x, y) => y - x); return r.total - v.slice(0, r.foxes).reduce((a, x) => a + x, 0); };
function panierRound(lv0, i = 0) {
  const ado = lv0 === 'a', lv = ado ? 'g' : lv0;
  for (let tries = 0; tries < 60; tries++) {
    const nb = lv === 'p' ? R(2, 3) : lv === 'm' ? R(3, 4) : R(4, 5), foxes = lv === 'g' ? 2 : 1;
    const gold = lv === 'p' ? (i >= 2 ? 1 : 0) : lv === 'm' ? (i >= 1 ? R(1, 2) : 0) : (i >= 1 ? R(2, 3) : 1);
    const eggs = lv === 'p' ? R(3, 5) : lv === 'm' ? R(4, 7) : ado ? R(7, 10) : R(5, 8);
    const caps = Array.from({ length: nb }, (_, k) => ((lv === 'm' && i >= 3) || (lv === 'g' && i >= 2)) && k === 0 ? R(1, 2) : 99);
    const smart = lv === 'g' && i >= (ado ? 1 : 2), total = eggs + GOLD * gold;
    if (caps.reduce((a, c) => a + Math.min(c, eggs + gold), 0) < eggs + gold) continue;
    const r = { kind: 'basket', eggs, gold, nb, foxes, caps, smart, total, dist: Array(nb).fill(0), gdist: Array(nb).fill(0), pick: 'n' };
    let best = -1, nGood = 0, nAll = 0;
    for (const g of splitsCap(gold, caps)) for (const d of splitsCap(eggs, caps.map((c, k) => c - g[k]))) { const w = worstKept(r, d, g); nAll++; if (w > best) { best = w; nGood = 1; } else if (w === best) nGood++; }
    if (best < 1 || nGood === nAll) continue;
    r.need = best;
    const qn = [`Range tes œufs${gold ? ` (un œuf d’or vaut ${GOLD} points)` : ''}.`, smart ? `Le renard malin vole les ${foxes} paniers qui valent le plus !` : `Le renard va voler ${foxes === 1 ? '1 panier' : '2 paniers'} au hasard.`, `Garde au moins ${best} point${best > 1 ? 's' : ''} !`];
    r.q = qn.join(' ');
    return r;
  }
  return panierRound(lv0 === 'a' ? 'g' : lv === 'g' ? 'm' : 'p', i);
}
export function resolveBasket(r) {
  if (r.res) return r.res;
  const d = r.dist, g = r.gdist, idx = d.map((_, i) => i);
  const stolen = r.smart ? shuffle(idx).sort((x, y) => bVal(d, g, y) - bVal(d, g, x)).slice(0, r.foxes) : shuffle(idx).slice(0, r.foxes);
  const lost = stolen.reduce((a, i) => a + bVal(d, g, i), 0), kept = r.total - lost, ok = kept >= r.need;
  const hits = Object.fromEntries(stolen.map(i => [i, ['🦊', bVal(d, g, i)]]));
  return (r.res = { ok, lost, saved: kept, hits, msg: `🦊 a volé ${stolen.length > 1 ? `les paniers ${stolen.map(i => i + 1).sort().join(' et ')}` : `le panier ${stolen[0] + 1}`}. Il te reste ${plural(kept, 'point', 'points')}.`,
    why: ok ? '' : r.smart ? 'Le renard malin prend toujours ce qui vaut le plus : équilibre la valeur de tes paniers, œufs d’or compris !' : r.gold ? 'Astuce : sépare aussi tes œufs d’or, pour ne pas tout perdre d’un coup.' : 'Astuce : mets des œufs dans chaque panier, le renard ne peut pas tous les prendre.' });
}


// ---------- Vrai ou arnaque ? ----------
// [scénario, arnaque ?, explication]
const ARN = {
  p: [
    ['Un inconnu dans la rue te demande le code de la carte bancaire de tes parents.', 1, 'Un code de carte, ça ne se donne jamais, à personne. Même pas à quelqu’un de gentil.'],
    ['Mamie te donne 10 € pour ton anniversaire.', 0, 'C’est un vrai cadeau, de quelqu’un que tu connais. Pas de piège ici !'],
    ['Dans un jeu, un message dit : « Clique ici et gagne 1 000 pièces gratuites ! »', 1, 'Les cadeaux trop beaux qui demandent de cliquer cachent souvent un piège. Demande à un adulte.'],
    ['Tes parents t’achètent un livre à la librairie du quartier.', 0, 'Un vrai magasin, un vrai prix, tes parents avec toi : tout va bien.'],
    ['Quelqu’un que tu ne connais pas propose de te prêter de l’argent si tu ne dis rien à tes parents.', 1, 'Un secret avec un inconnu, c’est toujours un signal d’alerte. Parles-en tout de suite à un adulte.'],
    ['À la boulangerie, la boulangère te rend la monnaie et te dit merci.', 0, 'Rien d’anormal : c’est comme ça qu’on achète. Tu peux quand même vérifier ta monnaie !'],
    ['Un message dit que tu as gagné un vélo, mais il faut d’abord envoyer 5 €.', 1, 'Quand on gagne vraiment, on n’a rien à payer. Payer pour recevoir un cadeau, c’est une arnaque.'],
    ['Ton copain te propose d’échanger deux cartes de la même valeur.', 0, 'Un échange équitable entre copains, c’est normal. Il faut juste que vous soyez d’accord tous les deux.'],
  ],
  m: [
    ['Un jeu gratuit propose un « coffre mystère » à 4,99 € : tu ne sais pas ce qu’il y a dedans.', 1, 'Payer sans savoir ce qu’on achète, c’est un piège à argent. Ces coffres sont faits pour qu’on en rachète encore et encore.'],
    ['Un message : « Ton compte de jeu va être supprimé, donne ton mot de passe pour le garder. »', 1, 'Personne de sérieux ne demande ton mot de passe. C’est une technique pour voler ton compte.'],
    ['Sur le site officiel d’une boutique, tu vois le prix normal et un petit cadenas à côté de l’adresse.', 0, 'Site connu, prix normal, connexion sécurisée : rien de suspect. Fais quand même l’achat avec tes parents.'],
    ['Une vidéo promet de te donner un téléphone si tu partages la vidéo à 20 amis.', 1, 'Ce genre de concours sert à se faire de la pub, ou à récupérer des informations. Personne ne recevra de téléphone.'],
    ['Ton oncle t’envoie un SMS pour te dire qu’il passera dimanche avec ton cadeau.', 0, 'Un message d’un proche, sans lien bizarre ni demande d’argent : tout va bien.'],
    ['Un site vend des consoles neuves à −90 %, mais seulement aujourd’hui.', 1, 'Trop beau pour être vrai, et en plus on te presse : deux signes d’arnaque en même temps.'],
    ['Un « ami » de jeu en ligne que tu n’as jamais vu te demande une carte cadeau pour te débloquer un niveau.', 1, 'Les cartes cadeaux sont la monnaie préférée des arnaqueurs : impossible de récupérer l’argent.'],
    ['À la caisse du supermarché, ton ticket affiche bien les articles que vous avez achetés.', 0, 'Le ticket correspond aux achats : tout est normal. C’est d’ailleurs une bonne habitude de le vérifier.'],
  ],
  g: [
    ['Un mail de « ta banque » avec des fautes d’orthographe te demande de cliquer pour « vérifier ton compte ».', 1, 'Ta banque ne te demande jamais de te connecter depuis un lien reçu par mail. Les fautes sont un indice de plus.'],
    ['Un influenceur promet de doubler ton argent en une semaine si tu lui envoies 50 €.', 1, 'Personne ne peut doubler ton argent en une semaine sans risque. Les promesses de gains rapides sont le piège numéro 1.'],
    ['Tu achètes un jeu sur la boutique officielle de ta console, avec l’accord de tes parents.', 0, 'Boutique officielle, prix affiché, parents d’accord : c’est un achat normal.'],
    ['Sur un site de petites annonces, un vendeur veut que tu paies par carte cadeau avant de voir l’objet.', 1, 'Paiement impossible à annuler et objet jamais vu : c’est le scénario classique de l’arnaque.'],
    ['Un SMS : « Votre colis est bloqué, payez 1,99 € de frais ici. » Mais tu n’attends aucun colis.', 1, 'Le faux colis bloqué est une arnaque très courante. Le but : récupérer les numéros de carte.'],
    ['Ton club de sport demande la cotisation de l’année, comme chaque rentrée.', 0, 'Une dépense prévue, demandée par un club que tu connais : pas de piège.'],
    ['Un jeu propose de « gagner de l’argent réel » si tu invites des amis qui paient à leur tour.', 1, 'Gagner grâce à l’argent des amis que tu recrutes : c’est un système pyramidal. Ce sont les derniers arrivés qui perdent.'],
    ['Un site propose des avis 5 étoiles, tous écrits le même jour avec les mêmes phrases.', 1, 'Des avis tous pareils et tous du même jour sont souvent faux. Méfie-toi du produit.'],
  ],
  a: [
    ['Sur un réseau social, on te propose 500 € par semaine juste pour « prêter » ton compte bancaire.', 1, 'C’est du blanchiment d’argent : tu deviens « mule ». C’est illégal, et c’est toi qui risques des poursuites.'],
    ['Un « conseiller bancaire » t’appelle pour annuler une fraude et te demande le code reçu par SMS.', 1, 'Ce code sert à valider un paiement. Ta vraie banque ne te le demandera jamais. Raccroche et rappelle le numéro officiel.'],
    ['Une nouvelle cryptomonnaie « va faire ×100 », achète vite avant tout le monde !', 1, 'Pression pour acheter vite et promesse de gains énormes : c’est le schéma des arnaques « pump and dump ».'],
    ['Tu revends ton ancien téléphone sur un site connu, l’acheteur paie par la plateforme.', 0, 'Paiement passé par la plateforme, qui protège les deux côtés : c’est la bonne façon de faire.'],
    ['Un acheteur veut te payer « par chèque de banque » plus que le prix, et te demande de lui rendre la différence par virement.', 1, 'Le chèque sera faux, et ton virement, lui, sera bien parti. Ne rends jamais « la différence ».'],
    ['Ton employeur d’été te verse ton salaire sur ton compte, avec une fiche de paie.', 0, 'Un salaire avec une fiche de paie, c’est exactement comme ça que ça doit se passer.'],
    ['Un site de billets de concert complet vend des places à 3 fois le prix, à payer par virement.', 1, 'Billets introuvables, prix gonflé, virement : trois signaux. Passe par la billetterie officielle ou sa plateforme de revente.'],
    ['Une appli de paiement te demande de confirmer, avec ton empreinte, un achat que tu viens de faire toi-même.', 0, 'C’est la double vérification : elle protège ton compte. Méfie-toi seulement si tu n’as rien acheté.'],
  ],
};
function arnRound(lv, i = 0) {
  const L = ARN[lv] || ARN.g, [txt, bad, why] = L[R(0, L.length - 1)];
  return { kind: 'deal', ic: bad ? '🕵️' : '🕵️', q: txt, opts: [['ok', 'Pas de souci'], ['arnaque', 'C’est un piège !']], answer: bad ? 'arnaque' : 'ok', why, scam: !!bad };
}

// ---------- Promo ou piège ? ----------
function promoRound(lv) {
  if (lv === 'p') {
    if (Math.random() < 0.5) { const p = pick([4, 6, 8, 10, 12, 20]); return mcq('🏷️', `Un jouet à ${p} € est à moitié prix (−50 %). Combien le paies-tu ?`, [p / 2, `${p / 2} €`], [`${p} €`, `${p - 1} €`], `La moitié de ${p} €, c’est ${p / 2} €. −50 %, ça veut dire qu’on paie la moitié.`); }
    const a = R(5, 9), r = R(1, 2), b = a + R(1, 3) + r;
    return { kind: 'deal', ic: '🧸', q: 'Le même jouet dans deux magasins. Où est-il le moins cher ?', opts: shuffle([['a', `Ici : ${a} €`], ['b', `Là-bas : ${b} €, avec « ${r} € de réduction ! »`]]), answer: 'a', why: `Là-bas, ${b} − ${r} = ${b - r} €. Ici, c’est ${a} €. Une étiquette « réduction » ne veut pas dire que c’est moins cher qu’ailleurs !` };
  }
  if (lv === 'm') {
    const t = R(0, 2);
    if (t === 0) { const P = pick([10, 20, 30, 40]), r = pick([10, 20, 30]), v = P * (100 - r) / 100; return mcq('🏷️', `Un ballon à ${P} € est à −${r} %. Combien coûte-t-il ?`, [v, `${String(v).replace('.', ',')} €`], [`${P - r} €`, `${P * r / 100} €`], `${r} % de ${P} €, c’est ${String(P * r / 100).replace('.', ',')} € de réduction. ${P} − ${String(P * r / 100).replace('.', ',')} = ${String(v).replace('.', ',')} €.`); }
    if (t === 1) { const p = pick([2, 3, 4]); return mcq('🛒', `« 3 paquets de gâteaux pour le prix de 2 ! » (${p} € le paquet). Tu n’en voulais qu’un. Que se passe-t-il ?`, ['plus', `Je dépense ${2 * p} € au lieu de ${p} €`], [`J’économise ${p} €`, 'Je paie pareil'], `Tu dépenses ${2 * p} € au lieu de ${p} € pour des gâteaux dont tu n’avais pas besoin. Une promo n’est une bonne affaire que si tu voulais déjà l’article.`); }
    return mcq('📢', `« Prix barré : 50 € — Aujourd’hui : 25 € ! » Que faut-il vérifier ?`, ['ailleurs', 'Le prix du même article dans d’autres magasins'], ['Rien, −50 % c’est forcément bien', 'Que l’étiquette est jolie'], 'Le prix barré peut être gonflé. Le vrai repère, c’est le prix habituel de l’article ailleurs.');
  }
  if (lv === 'g') {
    const t = R(0, 2);
    if (t === 0) { const r1 = pick([20, 30, 50]), r2 = pick([10, 20]), tot = 100 - (100 - r1) * (100 - r2) / 100; return mcq('🏷️', `−${r1} %, puis −${r2} % supplémentaires en caisse. Au total, ça fait combien de réduction ?`, [tot, `${String(tot).replace('.', ',')} %`], [`${r1 + r2} %`, `${r1} %`], `La 2e remise porte sur le prix déjà baissé. Sur 100 € : ${100 - r1} €, puis ${String((100 - r1) * (100 - r2) / 100).replace('.', ',')} €. Ça fait −${String(tot).replace('.', ',')} %, pas −${r1 + r2} %.`); }
    if (t === 1) { const p = pick([120, 160, 200, 240]); return mcq('💳', `« Payez en 4 fois sans frais » : une console à ${p} €. Combien la paies-tu au total ?`, [p, `${p} €`], [`${p / 4} €`, `${p + 20} €`], `${p / 4} € pendant 4 mois, ça fait bien ${p} €. Sans frais, ça ne coûte pas plus, mais tu as quand même dépensé ${p} € : ce n’est pas un cadeau.`); }
    const P = pick([30, 40, 50]), odr = pick([10, 15]);
    return mcq('📮', `Un casque à ${P} € « avec ${odr} € remboursés » : il faut envoyer le ticket et le code-barres par courrier sous 15 jours. Que coûte-t-il vraiment ?`, ['depend', `${P - odr} €… seulement si tu envoies tout à temps`], [`${P - odr} €, c’est sûr`, `${P + odr} €`], `L’offre de remboursement est faite en pariant que beaucoup oublient d’envoyer le courrier. Considère que tu paies ${P} € : le remboursement est un bonus si tu y penses.`);
  }
  const t = R(0, 2);
  if (t === 0) { const P = pick([300, 400, 500]), n = pick([10, 12]), m = Math.round(P * 1.2 / n), tot = m * n; return mcq('💳', `Un vélo à ${P} €, ou « ${n} mensualités de ${m} € ». Combien coûte ce paiement en plusieurs fois ?`, [tot - P, `${tot - P} € de plus`], ['Rien de plus', `${m} € de plus`], `${n} × ${m} = ${tot} €, soit ${tot - P} € de plus que le prix comptant. Le paiement en plusieurs fois avec frais est un crédit : il a un coût.`); }
  if (t === 1) { const ref = pick([79, 99, 129]), b = Math.round(ref * pick([0.85, 0.9])), barre = Math.round(ref * 1.6); return mcq('🛍️', `Black Friday : « ${barre} € → ${b} € ». Tu as vu le même article à ${ref} € il y a deux mois. Quelle est la vraie réduction ?`, [ref - b, `${ref - b} € environ`], [`${barre - b} €`, `−${Math.round((1 - b / barre) * 100)} %, c’est écrit`], `Le prix barré de ${barre} € est un prix de référence gonflé. Par rapport au prix habituel (${ref} €), tu économises ${ref - b} €.`); }
  const p = pick([1999, 2499, 2999]), f = pick([499, 599, 699]), q = p + f - pick([300, 400, 500]);
  return mcq('📦', `Site A : ${eu(p)} + ${eu(f)} de livraison. Site B : ${eu(q)} livraison comprise, mais tu dois aller en point relais. Lequel est le moins cher ?`, [q < p + f ? 'b' : 'a', q < p + f ? 'Le site B' : 'Le site A'], [q < p + f ? 'Le site A' : 'Le site B', 'Pareil'], `Site A : ${eu(p + f)} au total. Site B : ${eu(q)}. Compare toujours les prix livrés.`);
}

// ---------- Le budget de la fête ----------
const FESS = [['🎂', 'Le gâteau'], ['🧃', 'Les boissons'], ['✉️', 'Les invitations'], ['🍕', 'Les pizzas']];
const FOPT = [['🎈', 'Des ballons'], ['🍬', 'Des bonbons'], ['🎊', 'Des guirlandes'], ['🎁', 'Des petits cadeaux'], ['🪅', 'Une piñata'], ['🎵', 'Une enceinte louée'], ['🎨', 'Du maquillage'], ['🕯️', 'Des bougies magiques'], ['📸', 'Un photomaton'], ['🍿', 'Du pop-corn']];
function feteRound(lv) {
  const cfg = { p: [2, 2, 1, 10], m: [2, 4, 1, 20], g: [3, 5, 0.5, 30], a: [3, 6, 0.5, 50] }[lv] || [2, 4, 1, 20];
  const [ne, no, step, B] = cfg, guests = lv === 'g' || lv === 'a' ? R(6, 10) : 0;
  for (let tries = 0; tries < 200; tries++) {
    const ess = shuffle(FESS).slice(0, ne).map(([ic, n], i) => { const per = guests && i === 0 ? 0 : guests && Math.random() < 0.5 ? R(2, 5) * 0.5 * (lv === 'a' ? 1 : 0.5) : 0; return { ic, n, need: 1, per, price: per ? Math.round(per * guests * 100) / 100 : R(2, Math.max(3, B / 4 / step)) * step }; });
    const opt = shuffle(FOPT).slice(0, no).map(([ic, n]) => ({ ic, n, need: 0, price: R(1, Math.max(2, B / 3 / step)) * step }));
    const base = ess.reduce((a, x) => a + x.price, 0), all = base + opt.reduce((a, x) => a + x.price, 0);
    if (base > B * 0.8 || all <= B + step) continue; // il faut de la place, mais pas pour tout
    const items = shuffle([...ess, ...opt]);
    return { kind: 'budget', ic: '🎉', budget: B, guests, items, cart: [], q: `Organise le goûter d’anniversaire avec ${B} €${guests ? ` pour ${guests} invités` : ''}. Prends tout ce qui est indispensable, et ce que tu veux en plus, sans dépasser !` };
  }
  return feteRound('m');
}
export const budSum = r => Math.round(r.cart.reduce((a, i) => a + r.items[i].price, 0) * 100) / 100;

// ---------- Le crédit ----------
function creditRound(lv) {
  if (lv === 'p') {
    if (Math.random() < 0.5) { const n = R(2, 6); return mcq('🤝', `Ta sœur te prête ${n} € pour une glace. Combien dois-tu lui rendre ?`, [n, `${n} €`], [`${n - 1} €`, 'Rien, c’est un cadeau'], `Un prêt, ça se rend : ${n} €. Sinon, ce serait un cadeau, et ce n’était pas le cas.`); }
    const n = R(3, 6); return mcq('🤝', `Ton copain te prête ${n} € mais veut 1 € en plus pour le service. Combien lui rends-tu ?`, [n + 1, `${n + 1} €`], [`${n} €`, `${n - 1} €`], `${n} € prêtés + 1 € de « service » = ${n + 1} €. Ce euro en plus, c’est l’intérêt : emprunter coûte de l’argent.`);
  }
  if (lv === 'm') {
    if (Math.random() < 0.5) { const w = R(2, 5), m = R(2, 4), d = w * m; return mcq('📅', `Tu dois ${d} € à ton frère et tu lui rends ${m} € chaque semaine. Combien de semaines pour tout rembourser ?`, [w, `${w} semaines`], [`${w + 1} semaines`, `${d + 1} semaines`], `${d} € ÷ ${m} € = ${w} semaines. Pendant ce temps, ${m} € de ta paie partent chaque semaine : emprunter, c’est dépenser son argent futur.`); }
    const p = pick([4, 5, 6]), d = pick([10, 12, 15]); return mcq('👛', `Ta paie est de ${p} € par semaine. Tu empruntes ${d} € pour un jeu et tu rembourses 2 € par semaine. Combien te reste-t-il chaque semaine pendant le remboursement ?`, [p - 2, `${p - 2} €`], [`${p} €`, `${p - d < 0 ? 0 : p - d} €`], `${p} − 2 = ${p - 2} € par semaine, pendant ${Math.ceil(d / 2)} semaines. Le jeu, tu l’as tout de suite… mais tu le paies longtemps.`);
  }
  if (lv === 'g') {
    const t = R(0, 1);
    if (t === 0) { const c = pick([100, 200, 500]), r = pick([5, 10, 20]), i = c * r / 100; return mcq('🏦', `Tu empruntes ${c} € à ${r} % d’intérêts pour un an. Combien rends-tu au bout d’un an ?`, [c + i, `${c + i} €`], [`${c} €`, `${c + 2 * i} €`], `${r} % de ${c} €, c’est ${i} €. Tu rends ${c} + ${i} = ${c + i} €. Les intérêts, c’est le prix de l’argent emprunté.`); }
    const a = pick([5, 8]), b = pick([12, 15, 20]); return { kind: 'deal', ic: '⚖️', q: `Tu dois emprunter 100 € pour un an. Quelle offre choisir ?`, opts: shuffle([['a', `Banque A : ${a} % par an`], ['b', `Magasin B : ${b} % par an, mais « réponse immédiate ! »`]]), answer: 'a', why: `Banque A : ${a} € d’intérêts. Magasin B : ${b} €. La rapidité est un argument de vente, pas une raison de payer plus.` };
  }
  const t = R(0, 2);
  if (t === 0) { const P = pick([300, 600, 900]), n = 12, m = Math.round(P * 1.12 / n), tot = m * n; return mcq('📱', `Un téléphone à ${P} € comptant, ou ${n} × ${m} € avec un crédit. Quel est le coût du crédit ?`, [tot - P, `${tot - P} €`], [`${m} €`, '0 €, c’est le même téléphone'], `${n} × ${m} = ${tot} €. Le crédit coûte ${tot - P} € de plus. C’est ce que la loi appelle le « coût total du crédit », toujours indiqué dans l’offre.`); }
  if (t === 1) { const c = pick([500, 1000, 2000]), r = pick([18, 20, 22]), i = c * r / 100; return mcq('💳', `Un crédit renouvelable de ${c} € à ${r} % par an, dont tu ne rembourses rien la première année. Combien d’intérêts paies-tu ?`, [i, `${i} €`], [`${r} €`, `${c / 10} €`], `${r} % de ${c} € = ${i} € pour un an. À ces taux, une dette qui traîne grossit vite : c’est le crédit le plus cher.`); }
  const a = pick([3, 4]), b = pick([6, 7]), fa = pick([150, 200]), c = 10000, ca = c * a / 100 + fa, cb = c * b / 100;
  return { kind: 'deal', ic: '🚗', q: `Prêt auto de 10 000 € sur un an. Quelle offre coûte le moins ?`, opts: shuffle([['a', `Taux ${a} % + ${fa} € de frais de dossier`], ['b', `Taux ${b} %, sans frais`]]), answer: ca < cb ? 'a' : 'b', why: `Offre A : ${c * a / 100} € + ${fa} € = ${ca} €. Offre B : ${cb} €. C’est pour comparer frais compris qu’existe le TAEG, le taux qui inclut tout.` };
}

// ---------- Combien ça coûte ? (le juste prix) ----------
// Le catalogue (prix.js) décrit des articles avec leurs variantes et une fourchette de prix réaliste en France.
const niceP = v => { const m = v < 10 ? 0.5 : v < 100 ? 1 : v < 1000 ? 10 : v < 10000 ? 100 : v < 100000 ? 1000 : 10000; return Math.max(m, Math.round(v / m) * m); };
const fmtP = v => (v >= 1000 ? Math.round(v).toLocaleString('fr-FR') : String(v).replace('.', ',')) + ' €';
const PRIXL = (() => { const out = []; for (const [ic, nom, lo, hi, d, vars, per] of PRIX) { if (vars) for (const [vn, vlo, vhi, vd] of vars) out.push([ic, `${nom} ${vn}`.trim(), vlo, vhi, vd ?? d]); else out.push([ic, nom, lo, hi, d]); if (per) for (const [pn, k] of per) out.push([ic, `${nom} ${pn}`, lo * k, hi * k, Math.min(2, d + 1)]); } return out; })();
export const PRIX_N = PRIXL.length;
const prixSeen = [];
function prixRound(lv) {
  const pool0 = PRIXL.filter(x => (lv === 'p' ? x[4] === 0 : lv === 'm' ? x[4] <= 1 : lv === 'g' ? x[4] <= 2 : x[4] >= 1)), pool = pool0.filter(x => !prixSeen.includes(x[1]));
  const it = pick(pool.length ? pool : pool0); prixSeen.push(it[1]); if (prixSeen.length > 60) prixSeen.shift();
  const [ic, nom, lo, hi] = it, v = niceP(Math.sqrt(lo * hi));
  if (lv === 'p') {
    const far = pool0.filter(x => x[2] / hi >= 4 || lo / x[3] >= 4), o = pick(far.length ? far : pool0.filter(x => x[2] > hi || x[3] < lo));
    const big = o[2] > hi ? 'b' : 'a';
    return { kind: 'deal', ic: '💰', q: 'Lequel coûte le plus cher ?', opts: [['a', `${ic} ${cap(nom)}`], ['b', `${o[0]} ${cap(o[1])}`]], answer: big, why: `${cap(nom)} : environ ${fmtP(v)}. ${cap(o[1])} : environ ${fmtP(niceP(Math.sqrt(o[2] * o[3])))}.` };
  }
  const k = lv === 'm' ? 4 : lv === 'g' ? 2.5 : 1.7, opts = shuffle([['v', fmtP(v)], ['h', fmtP(niceP(v * k))], ['l', fmtP(niceP(v / k))]]);
  if (new Set(opts.map(o => o[1])).size < 3) return prixRound(lv);
  return { kind: 'mcq', ic, q: `Combien coûte environ ${nom} ?`, opts, answer: 'v', why: `En France, compte environ ${lo === hi ? fmtP(niceP(lo)) : `entre ${fmtP(niceP(lo))} et ${fmtP(niceP(hi))}`}. Les prix varient selon les magasins et les régions, mais l’ordre de grandeur, c’est ça qui compte.` };
}

export const GAMES = {
  marche: { name: 'Le Marché', ic: '🏪', idea: 'Payer, rendre la monnaie, trouver la bonne affaire.', round: marcheRound },
  kilo: { name: 'Le Prix au kilo', ic: '⚖️', idea: 'Le gros paquet est-il vraiment moins cher ? Compare avant d’acheter.', round: kiloRound, unlock: 's2' },
  course: { name: 'La Course des tirelires', ic: '🏁', idea: 'Qui gagne : celui qui commence tôt ou celui qui met plus ?', round: courseRound, unlock: 's3' },
  envie: { name: 'Envie ou besoin ?', ic: '🛍️', idea: 'D’abord l’essentiel, ensuite le plaisir.', round: envieRound, unlock: 's5' },
  paniers: { name: 'Les Paniers', ic: '🧺', idea: 'Range tes œufs avant que le renard passe !', round: panierRound, unlock: 'bourse' },
  guimauve: { name: 'Le Défi de la guimauve', ic: '🍡', idea: 'Maintenant, ou plus tard mais plus ? Sais-tu attendre quand ça vaut le coup ?', round: guimRound, unlock: 's10' },
  prix: { name: 'Combien ça coûte ?', ic: '💰', idea: 'De la baguette à l’appartement : devine le prix des choses de la vie.', round: prixRound },
  fete: { name: 'Le budget de la fête', ic: '🎉', idea: 'Organise un goûter d’anniversaire sans dépasser ton budget.', round: feteRound, unlock: 'recu1' },
  promo: { name: 'Promo ou piège ?', ic: '🏷️', idea: '−50 %, 3 pour 2, payez en 4 fois : la vraie bonne affaire, ou pas ?', round: promoRound, unlock: 'p10' },
  arnaque: { name: 'Vrai ou arnaque ?', ic: '🕵️', idea: 'Coffres mystère, faux concours, faux SMS : repère les pièges.', round: arnRound, unlock: 's15' },
  credit: { name: 'Le crédit', ic: '🤝', idea: 'Emprunter, ça coûte combien ? Apprends à le calculer avant de signer.', round: creditRound, unlock: 'p25' },
};
export const newParty = (id, lv) => ({ id, lv, i: 0, score: 0, rounds: Array.from({ length: ROUNDS }, (_, i) => GAMES[id].round(lv, i)), ans: null, done: false });
export const traySum = r => r.tray.reduce((a, c) => a + c, 0);
export const target = r => r.kind === 'pay' ? r.price : r.kind === 'change' ? r.given - r.price : null;
export const isRight = (r, a) => r.kind === 'budget' ? budSum(r) <= r.budget && r.items.every((x, i) => !x.need || r.cart.includes(i)) : r.kind === 'basket' ? resolveBasket(r).ok : (r.kind === 'pay' || r.kind === 'change') ? traySum(r) === target(r) : a === r.answer;
export const explain = r => r.kind === 'budget' ? (() => { const miss = r.items.filter((x, i) => x.need && !r.cart.includes(i)).map(x => x.n.toLowerCase()), t = budSum(r); return miss.length ? `Il manque l’indispensable : ${miss.join(', ')}. On commence toujours par là, et on ajoute le reste s’il reste de l’argent.` : t > r.budget ? `Ça fait ${eu(Math.round(t * 100))}, soit ${eu(Math.round((t - r.budget) * 100))} de trop. Enlève un extra.` : t === r.budget ? `Pile ${eu(r.budget * 100)} : budget utilisé jusqu’au dernier centime, et l’indispensable est là !` : `Total : ${eu(Math.round(t * 100))}. L’indispensable est là et il te reste ${eu(Math.round((r.budget - t) * 100))}.`; })() : r.kind === 'basket' ? `${r.res.msg}${r.res.why ? ' ' + r.res.why : ''}` : r.kind === 'pay' ? `Il fallait ${eu(r.price)}.` : r.kind === 'change' ? `${eu(r.given)} − ${eu(r.price)} = ${eu(r.given - r.price)} à rendre.` : r.why;
