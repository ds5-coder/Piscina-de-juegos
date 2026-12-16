const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight;
const K = { ground: P("#DCD5FF", "#282263"), ink: P("#231E63", "#FFFFFF"), soft: P("#5B5592", "#C4C3D4"), muted: P("#5C5793", "#A9A7C1"), box: P("#ECE8FF", "#3B3671"), accent: P("#4036C9", "#C3BAFF"), onAccent: P("#FFFFFF", "#282263"), track: P("#BDB6E4", "#4D487E") };

const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const label = (K, text, icon, m = M) => Row(m, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon ? Icon(icon, M.size(20), { tint: K.ink }) : null, say(text, 15, FontWeight.Normal, K.soft));
const pill = (text, onClick, fill, ink, m = M, high = 40, icon, enabled = true) => Button(m.height(high), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: icon ? 12 : 14, end: icon ? 16 : 14 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, FontWeight.SemiBold));
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Aforismos latinos: [latín, español, autor]
const LA = [
  ["Carpe diem", "Aprovecha el día", "Horacio"], ["Sapere aude", "Atrévete a saber", "Horacio"], ["Memento mori", "Recuerda que morirás", "Los estoicos"],
  ["Cogito, ergo sum", "Pienso, luego existo", "Descartes"], ["Amor fati", "Ama tu destino", "Nietzsche"], ["Nosce te ipsum", "Conócete a ti mismo", "Delfos"],
  ["Festina lente", "Apresúrate despacio", "Augusto"], ["Errare humanum est", "Errar es humano", "Séneca"], ["Dum spiro, spero", "Mientras respiro, espero", "Proverbio"],
  ["Homines dum docent discunt", "Mientras enseñan, aprenden", "Séneca"], ["Mens sana in corpore sano", "Mente sana en cuerpo sano", "Juvenal"],
  ["Vita brevis, ars longa", "La vida es breve; el arte, largo", "Hipócrates"], ["Omnia mea mecum porto", "Todo lo mío lo llevo conmigo", "Bías de Priene"],
  ["Homo homini lupus", "El hombre es un lobo para el hombre", "Plauto"], ["Tempus fugit", "El tiempo huye", "Virgilio"], ["Scientia potentia est", "El conocimiento es poder", "Francis Bacon"],
  ["Natura non facit saltus", "La naturaleza no da saltos", "Leibniz"], ["Ex nihilo nihil fit", "De la nada, nada sale", "Lucrecio"],
  ["Primum vivere, deinde philosophari", "Primero vivir, luego filosofar", "Proverbio"], ["Audentes fortuna iuvat", "La fortuna ayuda a los audaces", "Virgilio"],
  ["Nulla dies sine linea", "Ningún día sin una línea", "Plinio el Viejo"], ["Omnia vincit amor", "El amor todo lo vence", "Virgilio"], ["Labor omnia vincit", "El trabajo todo lo vence", "Virgilio"],
  ["In medio stat virtus", "La virtud está en el término medio", "Escolástica"], ["Ubi dubium, ibi libertas", "Donde hay duda, hay libertad", "Proverbio"],
  ["Non omnis moriar", "No moriré del todo", "Horacio"], ["Humani nihil a me alienum puto", "Nada humano me es ajeno", "Terencio"],
  ["Quis custodiet ipsos custodes?", "¿Quién vigila a los vigilantes?", "Juvenal"], ["Vivere est cogitare", "Vivir es pensar", "Cicerón"],
  ["Omnia mutantur, nihil interit", "Todo cambia, nada perece", "Ovidio"], ["Gutta cavat lapidem", "La gota horada la piedra", "Ovidio"],
  ["Ignoti nulla cupido", "No se desea lo que no se conoce", "Ovidio"], ["Si vis amari, ama", "Si quieres ser amado, ama", "Séneca"],
  ["Dilige, et quod vis fac", "Ama, y haz lo que quieras", "San Agustín"], ["Esse est percipi", "Ser es ser percibido", "Berkeley"], ["Deus sive natura", "Dios, o sea, la naturaleza", "Spinoza"],
  ["Nil admirari", "No asombrarse de nada", "Horacio"], ["Per aspera ad astra", "Por lo áspero, hacia las estrellas", "Proverbio"], ["Nemo sine vitio est", "Nadie está libre de defectos", "Séneca el Viejo"],
  ["Veritas odium parit", "La verdad engendra odio", "Terencio"], ["Bis vincit qui se vincit", "Vence dos veces quien se vence a sí mismo", "Publilio Siro"],
  ["Non scholae, sed vitae discimus", "Aprendemos para la vida, no para la escuela", "Tras Séneca"], ["Repetitio mater studiorum", "La repetición es madre del estudio", "Proverbio"],
  ["Fortuna vitrea est", "La fortuna es de vidrio", "Publilio Siro"], ["Sic transit gloria mundi", "Así pasa la gloria del mundo", "Kempis"],
  ["Verba volant, scripta manent", "Las palabras vuelan, lo escrito queda", "Proverbio"],
];
// Aforismos de filósofos, en español: [frase, autor]
const FI = [
  ["Solo sé que no sé nada", "Sócrates"], ["Una vida sin examen no merece ser vivida", "Sócrates"], ["Nadie se baña dos veces en el mismo río", "Heráclito"],
  ["No nos perturban las cosas, sino lo que opinamos de ellas", "Epicteto"], ["La mejor venganza es no parecerse a quien te ofendió", "Marco Aurelio"],
  ["El asombro es el comienzo de la filosofía", "Platón"], ["El hombre es la medida de todas las cosas", "Protágoras"], ["La muerte no es nada para nosotros", "Epicuro"],
  ["El hombre es por naturaleza un animal político", "Aristóteles"], ["Quien tiene un porqué para vivir soporta casi cualquier cómo", "Nietzsche"],
  ["Sin música, la vida sería un error", "Nietzsche"], ["El corazón tiene razones que la razón no conoce", "Pascal"], ["El hombre es una caña, pero una caña que piensa", "Pascal"],
  ["Atrévete a servirte de tu propio entendimiento", "Kant"], ["El cielo estrellado sobre mí y la ley moral en mí", "Kant"],
  ["Los límites de mi lenguaje son los límites de mi mundo", "Wittgenstein"], ["De lo que no se puede hablar, hay que callar", "Wittgenstein"],
  ["Yo soy yo y mi circunstancia", "Ortega y Gasset"], ["Un viaje de mil leguas comienza con un paso", "Lao Tse"],
  ["Aprender sin pensar es inútil; pensar sin aprender, peligroso", "Confucio"], ["Hay que cultivar nuestro jardín", "Voltaire"],
  ["La vida se comprende hacia atrás, pero se vive hacia delante", "Kierkegaard"], ["No basta tener buen ingenio; lo principal es aplicarlo bien", "Descartes"],
  ["Todo lo excelso es tan difícil como raro", "Spinoza"], ["¿Qué sé yo?", "Montaigne"], ["La razón es, y solo debe ser, esclava de las pasiones", "Hume"],
  ["El hombre nace libre, y en todas partes está encadenado", "Rousseau"], ["La lechuza de Minerva alza el vuelo al anochecer", "Hegel"],
  ["La atención es la forma más rara y pura de la generosidad", "Simone Weil"], ["La vida oscila entre el dolor y el aburrimiento", "Schopenhauer"],
];
// One aphorism a day: Latin and philosophers take turns. Pair n is LA[n] and FI[n].
const SEQ = Array.from({ length: 2 * LA.length }, (_, i) => i % 2 ? { es: "«" + FI[((i - 1) / 2) % FI.length][0] + "»", who: FI[((i - 1) / 2) % FI.length][1] } : { la: LA[i / 2][0], es: LA[i / 2][1], who: LA[i / 2][2] });
const MONTHS = ["IAN", "FEB", "MAR", "APR", "MAI", "IVN", "IVL", "AVG", "SEP", "OCT", "NOV", "DEC"];
const roman = n => [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");

// How many lines a text takes at size s in w dp (a little wider than the phone draws, to leave room).
const wrap = (t, s, w, bold) => { let n = 1, x = 0; for (const word of t.split(" ")) { const ww = [...word].reduce((a, c) => a + (/[A-ZÁÉÍÓÚÑ]/.test(c) ? 0.72 : /[0-9]/.test(c) ? 0.62 : 0.6), 0) * s * (bold ? 1.08 : 1); if (x && x + 0.3 * s + ww > w) { n++; x = ww; } else x += (x ? 0.3 * s : 0) + ww; } return n; };
const SIZES_LA = [[34, 17], [28, 17], [20, 17], [20, 15], [17, 15], [15, 13], [13, 13]], SIZES_FI = [[28, 0], [20, 0], [17, 0], [15, 0], [13, 0]], SIZES_BOX = [[15, 0], [13, 0]];
const tall = f => f.hl * f.hs * (f.hs < 20 ? 1.3 : 1.25) + (f.bl ? 6 + f.bl * f.bs * 1.3 : 0) + (f.wl ? 8 + f.wl * 17 : 0);
const fit = (e, w, h, most, fs, sizes = e.la ? SIZES_LA : SIZES_FI, needWho = false) => {
  const k = Math.min(fs, 1.3), W2 = w * 0.84 / k, H2 = h / k;
  for (const who of needWho ? [true] : [true, false]) for (const [hs, bs] of sizes) {
    const f = { hs, bs, hl: wrap(e.la ?? e.es, hs, W2, hs >= 20 || !!e.la), bl: e.la ? wrap(e.es, bs, W2) : 0, wl: who ? wrap("— " + e.who, 13, W2) : 0 };
    if (tall(f) <= H2 && f.hl + f.bl + f.wl <= most) return f;
  }
  return null;
};
// The aphorism in a block of height h: each text shrinks a little if the phone draws it wider than planned.
const flex = (t, size, weight, color, share, m) => Text(t, m.fillMaxWidth().weight(share, false), { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 8, overflow: TextOverflow.Ellipsis, autoSize: TextAutoSize.StepBased({ minFontSize: Math.min(9, size), maxFontSize: size, stepSize: 1 }) });
const block = (e, f, h, m = M) => Column(m.fillMaxWidth().height(h),
  flex(e.la ?? e.es, f.hs, e.la || f.hs >= 20 ? Bold : SemiBold, K.ink, f.hl * f.hs * 1.3, M),
  e.la ? flex(e.es, f.bs, Normal, K.soft, f.bl * f.bs * 1.3, M.padding({ top: 6 })) : null,
  f.wl ? say("— " + e.who, 13, Medium, K.muted, M.padding({ top: 8 })) : null);

widget = {
  initialState: { day: null, skip: 0 },
  refreshMinutes: 720,
  actions: {
    next(ctx) { const t = dayOf(ctx.now, ctx.timeZone); if (ctx.state.day !== t) { ctx.state.day = t; ctx.state.skip = 0; } ctx.state.skip = (ctx.state.skip + (ctx.size === "large" || ctx.size === "tall" ? 2 : 1)) % SEQ.length; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = ctx.fontScale, k = Math.min(fs, 1.3), inW = W - 2 * E, inH = H - 2 * E;
    const today = dayOf(ctx.now, ctx.timeZone), skip = ctx.state.day === today ? ctx.state.skip : 0, j = today + skip, at = i => SEQ[(i % SEQ.length + SEQ.length) % SEQ.length], e = at(j), p = partsOf(today);
    const said = p.n + " de " + formatOf("es", { month: "long", timeZone: "UTC" }).format(new Date(today * DAY)) + " de " + p.year;
    const lab = (x, w) => label(K, x.la ? (w < 170 ? "Latín" : "Aforismo latino") : "Filosofía", w < 120 ? null : "quote", M.fillMaxWidth().heightIn({ min: 24 }));
    // The plate: today's date carved in Roman numerals, in the accent. Its numeral takes one of the sizes in use; sub: the month and year under it.
    const plate = (m, big, sub) => Column(m.background(K.accent, RoundedCornerShape(16)).padding({ horizontal: 10, vertical: 6 }).semantics({ contentDescription: said }), { verticalArrangement: Arrangement.spacedBy(2, Alignment.CenterVertically), horizontalAlignment: Alignment.CenterHorizontally },
      Text(roman(p.n), M.fillMaxWidth(), { fontSize: big, fontWeight: Bold, color: K.onAccent, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center, autoSize: TextAutoSize.StepBased({ minFontSize: 13, maxFontSize: big, stepSize: 1 }) }),
      sub ? say(sub, 15, SemiBold, K.onAccent) : null);
    const month = MONTHS[p.month - 1], fitsIn = (t, w, s = 15) => t.length * 0.75 * s + 24 <= w / k;
    const next = (text, m, high = 40) => pill(text, action("next"), K.ink, K.ground, m, high);
    const nextDisc = () => disc("arrowRight", "Otro aforismo", action("next"), K.ink, K.ground);
    const pick = (x, w, h, most, sizes) => { const q = fit(x, w, h, most, fs, sizes) ?? { hs: 13, bs: 13, hl: wrap(x.la ?? x.es, 13, w * 0.84 / k, true), bl: x.la ? wrap(x.es, 13, w * 0.84 / k) : 0, wl: 0 }; return [q, Math.min(tall(q) * k, h)]; };
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));

    if (f === "wide" && H < 160) { const [q, qh] = pick(e, inW - 84 * k - 76, H - 24, 6);
      return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) },
        plate(M.width(84 * k).fillMaxHeight(), 20, fitsIn(month, 84 * k) && H - 24 >= 72 * k ? month : null), block(e, q, qh, M.weight(1)), nextDisc())); }
    // small: label, the aphorism, then the plate and the button at the foot. In the least cells the label and the plate give way.
    // small: label, under it the plate and the button, then the aphorism. In the least cells the label gives way.
    if (f === "small") { const hi = inH >= 150 * k, [q, qh] = pick(e, inW, inH - 32 - 56 - 10, 6);
      // The least cells: the aphorism alone, in 1 text that takes all the room, and the button.
      if (!hi) return root(Text(e.la ? e.la + "\n" + e.es : e.es, M.fillMaxWidth().weight(1), { fontSize: 13, fontWeight: SemiBold, color: K.ink, letterSpacing: 0, maxLines: 9, autoSize: TextAutoSize.StepBased({ minFontSize: 8, maxFontSize: 13, stepSize: 1 }) }),
        Row(M.fillMaxWidth().padding({ top: 8 }), { horizontalArrangement: Arrangement.End }, nextDisc()));
      return root(lab(e, inW), Spacer(M.height(8)),
        Row(M.fillMaxWidth().height(56), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) }, plate(M.weight(1).fillMaxHeight(), 20, fitsIn(month, inW - 48) ? month : null), nextDisc()),
        Spacer(M.height(10)), block(e, q, qh), Spacer(M.weight(1))); }
    // wide: the aphorism at the start, the plate and the button at the end.
    if (f === "wide") { const cw = (W < 320 ? 92 : 112) * k, qw = inW - cw - 16, [q, qh] = pick(e, qw, inH - 32, 8), ph = inH - 48;
      return root(Row(M.fillMaxSize(), { horizontalArrangement: Arrangement.spacedBy(16) },
        Column(M.weight(1), lab(e, qw), Spacer(M.height(8)), block(e, q, qh)),
        Column(M.width(cw).fillMaxHeight(), plate(M.fillMaxWidth().weight(1), 28, ph >= 80 * k && fitsIn(month, cw) ? month : null), Spacer(M.height(8)), next("Otro", M.fillMaxWidth())))); }
    // tall and large: the Latin aphorism of the pair, the philosopher's in a box, the plate takes the rest, the button at the foot.
    const n = j - (j % 2 + 2) % 2, la = at(n), fi = at(n + 1), bh = f === "large" ? 44 : 40, avail = inH - 32 - 12 - 12 - 12 - bh - 56;
    let [lq, lh] = pick(la, inW, avail * 0.45, f === "large" ? 6 : 4), fq = fit(fi, inW - 28, avail - lh - 24 - 23 * k, f === "large" ? 7 : 5, fs, SIZES_BOX, true), fh = fq ? tall(fq) * k : 0;
    if (!fq) [lq, lh] = pick(la, inW, avail, 9);
    const ph = inH - 32 - lh - 12 - (fq ? fh + 24 + 23 * k + 12 : 0) - 12 - bh, big = lq.hs >= 20 ? lq.hs : 28, sub = [month + " · " + roman(p.year), month].find(t => fitsIn(t, inW));
    return root(lab(la, inW), Spacer(M.height(8)), block(la, lq, lh), Spacer(M.height(12)),
      fq ? [Column(M.fillMaxWidth().background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), say("Filosofía", 13, Normal, K.soft, M.padding({ bottom: 6 })), block(fi, fq, fh)), Spacer(M.height(12))] : null,
      plate(M.fillMaxWidth().weight(1), big, ph >= (big * 1.3 + 40) * k ? sub : null), Spacer(M.height(12)), next(inW >= 130 ? "Otro aforismo" : "Otro", M.fillMaxWidth(), bh));
  },
};
