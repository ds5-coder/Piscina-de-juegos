const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight;
// Noche y laurel: deep laurel green, cream ink, gold for the names.
const K = { ground: P("#1F3D33", "#10221C"), ink: P("#F3EEDC", "#EFE9D6"), soft: P("#C9D5C9", "#B9C6BA"), muted: P("#B4C4B7", "#A3B5A7"), box: P("#2C4F43", "#1D3830"), accent: P("#E3C178", "#E3C178"), onAccent: P("#1F3D33", "#10221C"), track: P("#3A5E51", "#2A473C") };

const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const label = (K, text, icon, m = M) => Row(m, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(6) }, icon ? Icon(icon, M.size(20), { tint: K.accent }) : null, say(text, 15, FontWeight.Normal, K.soft));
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Aforismos latinos: [latín, español, autor]
const LA = [
  ["Carpe diem", "Aprovecha el día", "Horacio"], ["Sapere aude", "Atrévete a saber", "Horacio"], ["Ira furor brevis est", "La ira es una locura breve", "Horacio"],
  ["Tempus tantum nostrum est", "Solo el tiempo es nuestro", "Séneca"], ["Cogito, ergo sum", "Pienso, luego existo", "Descartes"],
  ["Nusquam est qui ubique est", "Quien está en todas partes no está en ninguna", "Séneca"], ["Mens sana in corpore sano", "Mente sana en cuerpo sano", "Juvenal"],
  ["Dum differtur vita transcurrit", "Mientras se aplaza, la vida pasa", "Séneca"], ["Amor fati", "Ama tu destino", "Nietzsche"],
  ["Vita, si uti scias, longa est", "La vida, si sabes usarla, es larga", "Séneca"], ["Esse est percipi", "Ser es ser percibido", "Berkeley"],
  ["Saepius opinione quam re laboramus", "Sufrimos más en la imaginación que en la realidad", "Séneca"], ["Scientia potentia est", "El conocimiento es poder", "Francis Bacon"],
  ["Homines dum docent discunt", "Mientras enseñan, aprenden", "Séneca"], ["Quis custodiet ipsos custodes?", "¿Quién vigila a los vigilantes?", "Juvenal"],
  ["Ignoranti quem portum petat, nullus suus ventus est", "Ningún viento es bueno si no sabes a qué puerto vas", "Séneca"], ["Vita brevis, ars longa", "La vida es breve; el arte, largo", "Hipócrates"],
  ["Non qui parum habet, sed qui plus cupit, pauper est", "No es pobre quien tiene poco, sino quien desea más", "Séneca"], ["Homo homini lupus", "El hombre es un lobo para el hombre", "Plauto"],
  ["Si vis amari, ama", "Si quieres ser amado, ama", "Séneca"], ["Audentes fortuna iuvat", "La fortuna ayuda a los audaces", "Virgilio"],
  ["Vindica te tibi", "Recupérate para ti mismo", "Séneca"], ["Humani nihil a me alienum puto", "Nada humano me es ajeno", "Terencio"],
  ["Longum iter per praecepta, breve per exempla", "Largo es el camino de los preceptos; breve, el de los ejemplos", "Séneca"], ["Historia magistra vitae", "La historia es maestra de la vida", "Cicerón"],
  ["Quod sentimus loquamur, quod loquimur sentiamus", "Digamos lo que sentimos y sintamos lo que decimos", "Séneca"], ["Omnia mutantur, nihil interit", "Todo cambia, nada perece", "Ovidio"],
  ["Otium sine litteris mors est", "El ocio sin letras es la muerte", "Séneca"], ["Gutta cavat lapidem", "La gota horada la piedra", "Ovidio"],
  ["Bona mens nec commodatur nec emitur", "La sensatez no se presta ni se compra", "Séneca"], ["Labor omnia vincit", "El trabajo todo lo vence", "Virgilio"],
  ["Ubicumque homo est, ibi beneficii locus est", "Donde hay un ser humano, hay ocasión de hacer el bien", "Séneca"], ["Vivere est cogitare", "Vivir es pensar", "Cicerón"],
  ["Non est ad astra mollis e terris via", "No hay camino fácil de la tierra a las estrellas", "Séneca"], ["Veritas odium parit", "La verdad engendra odio", "Terencio"],
  ["Non scholae, sed vitae discimus", "Aprendemos para la vida, no para la escuela", "Séneca"], ["Ignoti nulla cupido", "No se desea lo que no se conoce", "Ovidio"],
  ["Dilige, et quod vis fac", "Ama, y haz lo que quieras", "San Agustín"], ["Tempus fugit", "El tiempo huye", "Virgilio"], ["Sic transit gloria mundi", "Así pasa la gloria del mundo", "Kempis"],
];
// Aforismos de filósofos, en español: [frase, autor]
const FI = [
  ["El alma se tiñe del color de sus pensamientos", "Marco Aurelio"], ["Solo sé que no sé nada", "Sócrates"], ["No nos perturban las cosas, sino lo que opinamos de ellas", "Epicteto"],
  ["No actúes como si fueras a vivir diez mil años", "Marco Aurelio"], ["Una vida sin examen no merece ser vivida", "Sócrates"], ["Nadie se baña dos veces en el mismo río", "Heráclito"],
  ["Si no es correcto, no lo hagas; si no es verdad, no lo digas", "Marco Aurelio"], ["El asombro es el comienzo de la filosofía", "Platón"], ["La muerte no es nada para nosotros", "Epicuro"],
  ["Lo que impide la acción hace avanzar la acción", "Marco Aurelio"], ["El hombre es por naturaleza un animal político", "Aristóteles"], ["Quien tiene un porqué para vivir soporta casi cualquier cómo", "Nietzsche"],
  ["La mejor venganza es no parecerse a quien te ofendió", "Marco Aurelio"], ["Sin música, la vida sería un error", "Nietzsche"], ["El corazón tiene razones que la razón no conoce", "Pascal"],
  ["Todo es efímero: el que recuerda y lo recordado", "Marco Aurelio"], ["El hombre es una caña, pero una caña que piensa", "Pascal"], ["Atrévete a servirte de tu propio entendimiento", "Kant"],
  ["Muy poco se necesita para vivir feliz", "Marco Aurelio"], ["Los límites de mi lenguaje son los límites de mi mundo", "Wittgenstein"], ["Yo soy yo y mi circunstancia", "Ortega y Gasset"],
  ["Lo que no es útil a la colmena tampoco lo es a la abeja", "Marco Aurelio"], ["Un viaje de mil leguas comienza con un paso", "Lao Tse"], ["Aprender sin pensar es inútil; pensar sin aprender, peligroso", "Confucio"],
  ["Sé como el promontorio contra el que rompen las olas", "Marco Aurelio"], ["Hay que cultivar nuestro jardín", "Voltaire"], ["La vida se comprende hacia atrás, pero se vive hacia delante", "Kierkegaard"],
  ["No basta tener buen ingenio; lo principal es aplicarlo bien", "Descartes"], ["Todo lo excelso es tan difícil como raro", "Spinoza"], ["¿Qué sé yo?", "Montaigne"],
  ["La razón es, y solo debe ser, esclava de las pasiones", "Hume"], ["El hombre nace libre, y en todas partes está encadenado", "Rousseau"], ["El hombre es la medida de todas las cosas", "Protágoras"],
  ["La atención es la forma más rara y pura de la generosidad", "Simone Weil"], ["La vida oscila entre el dolor y el aburrimiento", "Schopenhauer"],
];
// Portraits in the public domain or under a free license, from Wikimedia Commons. An author with none gets his initials.
const PICS = {
  "Horacio": "7/77/%28contorniate_M%C3%A9daillon_Horace_Rome_%28...%29Horace_%280065-0008_btv1b11343890r_1_%28cropped%29.jpg/250px-%28contorniate_M%C3%A9daillon_Horace_Rome_%28...%29Horace_%280065-0008_btv1b11343890r_1_%28cropped%29.jpg",
  "Séneca": "4/44/Duble_herma_of_Socrates_and_Seneca_Antikensammlung_Berlin_07.jpg/250px-Duble_herma_of_Socrates_and_Seneca_Antikensammlung_Berlin_07.jpg",
  "Descartes": "7/73/Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg/250px-Frans_Hals_-_Portret_van_Ren%C3%A9_Descartes.jpg",
  "Nietzsche": "1/1b/Nietzsche187a.jpg/250px-Nietzsche187a.jpg",
  "Berkeley": "1/14/John_Smibert_-_Bishop_George_Berkeley_-_Google_Art_Project_%28cropped%29.jpg/250px-John_Smibert_-_Bishop_George_Berkeley_-_Google_Art_Project_%28cropped%29.jpg",
  "Francis Bacon": "5/5c/Somer_Francis_Bacon.jpg/250px-Somer_Francis_Bacon.jpg",
  "Hipócrates": "7/7c/Hippocrates.jpg/250px-Hippocrates.jpg",
  "Plauto": "e/e3/Plautus_18th_century_engraving_%28cropped%29.jpg/250px-Plautus_18th_century_engraving_%28cropped%29.jpg",
  "Virgilio": "1/15/Virgil_mosaic_in_the_Bardo_National_Museum_%28Tunis%29_%2812241228546%29.jpg/250px-Virgil_mosaic_in_the_Bardo_National_Museum_%28Tunis%29_%2812241228546%29.jpg",
  "Terencio": "b/b7/Portrait_of_Terence_from_Vaticana%2C_Vat._lat.jpg/250px-Portrait_of_Terence_from_Vaticana%2C_Vat._lat.jpg",
  "Cicerón": "8/8a/Bust_of_Cicero_%281st-cent._BC%29_-_Palazzo_Nuovo_-_Musei_Capitolini_-_Rome_2016.jpg/250px-Bust_of_Cicero_%281st-cent._BC%29_-_Palazzo_Nuovo_-_Musei_Capitolini_-_Rome_2016.jpg",
  "Ovidio": "c/ca/Ovid_by_an_anonymous_sculptor.jpg/250px-Ovid_by_an_anonymous_sculptor.jpg",
  "San Agustín": "e/ea/Saint_Augustine_by_Philippe_de_Champaigne.jpg/250px-Saint_Augustine_by_Philippe_de_Champaigne.jpg",
  "Kempis": "0/09/Thomas_von_Kempen_JS.JPG/250px-Thomas_von_Kempen_JS.JPG",
  "Marco Aurelio": "e/ec/MSR-ra-61-b-1-DM.jpg/250px-MSR-ra-61-b-1-DM.jpg",
  "Sócrates": "a/a4/Socrates_Louvre.jpg/250px-Socrates_Louvre.jpg",
  "Epicteto": "c/c0/Epicteti_Enchiridion_Latinis_versibus_adumbratum_%28Oxford_1715%29_frontispiece_%28cropped%29.jpg/250px-Epicteti_Enchiridion_Latinis_versibus_adumbratum_%28Oxford_1715%29_frontispiece_%28cropped%29.jpg",
  "Heráclito": "2/24/Heraclitus_b_4_compressed.jpg/250px-Heraclitus_b_4_compressed.jpg",
  "Platón": "2/21/Plato_Silanion_Musei_Capitolini_MC1377.png/250px-Plato_Silanion_Musei_Capitolini_MC1377.png",
  "Epicuro": "8/88/Epikouros_BM_1843.jpg/250px-Epikouros_BM_1843.jpg",
  "Aristóteles": "a/ae/Aristotle_Altemps_Inv8575.jpg/250px-Aristotle_Altemps_Inv8575.jpg",
  "Pascal": "d/d5/Blaise_Pascal_Versailles%2C_circa_1690.JPG/250px-Blaise_Pascal_Versailles%2C_circa_1690.JPG",
  "Kant": "7/79/Immanuel_Kant_-_Gemaelde_1.jpg/250px-Immanuel_Kant_-_Gemaelde_1.jpg",
  "Wittgenstein": "4/45/Ludwig_Wittgenstein_1929.jpg/250px-Ludwig_Wittgenstein_1929.jpg",
  "Ortega y Gasset": "5/5c/JoseOrtegayGasset.jpg/250px-JoseOrtegayGasset.jpg",
  "Confucio": "7/7e/Confucius%2C_fresco_from_a_Western_Han_tomb_of_Dongping_County%2C_Shandong_province%2C_China_%28cropped%29.jpg/250px-Confucius%2C_fresco_from_a_Western_Han_tomb_of_Dongping_County%2C_Shandong_province%2C_China_%28cropped%29.jpg",
  "Voltaire": "b/bf/Nicolas_de_Largilli%C3%A8re_-_Portrait_de_Voltaire_%281694-1778%29_en_1718_-_P208_-_mus%C3%A9e_Carnavalet_-_5_%28cropped%29.jpg/250px-Nicolas_de_Largilli%C3%A8re_-_Portrait_de_Voltaire_%281694-1778%29_en_1718_-_P208_-_mus%C3%A9e_Carnavalet_-_5_%28cropped%29.jpg",
  "Kierkegaard": "d/d4/S%C3%B8ren_Kierkegaard_%281813-1855%29_-_%28cropped%29.jpg/250px-S%C3%B8ren_Kierkegaard_%281813-1855%29_-_%28cropped%29.jpg",
  "Spinoza": "e/ea/Spinoza.jpg/250px-Spinoza.jpg",
  "Montaigne": "5/5a/Portrait_of_Michel_de_Montaigne%2C_circa_unknown.jpg/250px-Portrait_of_Michel_de_Montaigne%2C_circa_unknown.jpg",
  "Hume": "0/03/David_Hume_Ramsay.jpg/250px-David_Hume_Ramsay.jpg",
  "Rousseau": "4/4c/Maurice_Quentin_de_La_Tour_-_Portrait_of_Jean-Jacques_Rousseau_-_adjusted.jpg/250px-Maurice_Quentin_de_La_Tour_-_Portrait_of_Jean-Jacques_Rousseau_-_adjusted.jpg",
  "Protágoras": "1/1e/Ribera_-_Protagoras%2C_1637.jpg/250px-Ribera_-_Protagoras%2C_1637.jpg",
  "Simone Weil": "f/f1/Simone_Weil_1943.jpg/250px-Simone_Weil_1943.jpg",
  "Schopenhauer": "b/bc/Arthur_Schopenhauer_by_J_Sch%C3%A4fer%2C_1859b.jpg/250px-Arthur_Schopenhauer_by_J_Sch%C3%A4fer%2C_1859b.jpg",
};
const picOf = who => PICS[who] ? "https://upload.wikimedia.org/wikipedia/commons/thumb/" + PICS[who] : null;
const initials = who => who.split(" ").filter(w => w.length > 2).map(w => w[0]).join("").slice(0, 2);
// One aphorism a day: Latin and philosophers take turns.
const N = Math.max(LA.length, FI.length);
const SEQ = Array.from({ length: 2 * N }, (_, i) => { const n = Math.floor(i / 2); if (i % 2) { const [es, who] = FI[n % FI.length]; return { es: "«" + es + "»", who }; } const [la, es, who] = LA[n % LA.length]; return { la, es, who }; });

// How many lines a text takes at size s in w dp (a little wider than the phone draws, to leave room).
const wrap = (t, s, w, bold) => { let n = 1, x = 0; for (const word of t.split(" ")) { const ww = [...word].reduce((a, c) => a + (/[A-ZÁÉÍÓÚÑ]/.test(c) ? 0.72 : /[0-9]/.test(c) ? 0.62 : 0.6), 0) * s * (bold ? 1.08 : 1); if (x && x + 0.3 * s + ww > w) { n++; x = ww; } else x += (x ? 0.3 * s : 0) + ww; } return n; };
const SIZES_LA = [[34, 17], [28, 17], [20, 17], [20, 15], [17, 15], [15, 13], [13, 13]], SIZES_FI = [[28, 0], [20, 0], [17, 0], [15, 0], [13, 0]];
const tall = f => f.hl * f.hs * (f.hs < 20 ? 1.3 : 1.25) + (f.bl ? 6 + f.bl * f.bs * 1.3 : 0) + (f.wl ? 8 + f.wl * 17 : 0);
const fit = (e, w, h, most, fs, who = true) => {
  const k = Math.min(fs, 1.3), W2 = w * 0.84 / k, H2 = h / k;
  for (const withWho of who ? [true, false] : [false]) for (const [hs, bs] of e.la ? SIZES_LA : SIZES_FI) {
    const f = { hs, bs, hl: wrap(e.la ?? e.es, hs, W2, hs >= 20 || !!e.la), bl: e.la ? wrap(e.es, bs, W2) : 0, wl: withWho ? wrap("— " + e.who, 13, W2) : 0 };
    if (tall(f) <= H2 && f.hl + f.bl + f.wl <= most) return f;
  }
  return null;
};
// The aphorism in a block of height h: each text shrinks a little if the phone draws it wider than planned. The author in gold.
const flex = (t, size, weight, color, share, m) => Text(t, m.fillMaxWidth().weight(share, false), { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 8, overflow: TextOverflow.Ellipsis, autoSize: TextAutoSize.StepBased({ minFontSize: Math.min(9, size), maxFontSize: size, stepSize: 1 }) });
const block = (e, f, h, m = M) => Column(m.fillMaxWidth().height(h),
  flex(e.la ?? e.es, f.hs, e.la || f.hs >= 20 ? Bold : SemiBold, K.ink, f.hl * f.hs * 1.3, M),
  e.la ? flex(e.es, f.bs, Normal, K.soft, f.bl * f.bs * 1.3, M.padding({ top: 6 })) : null,
  f.wl ? say("— " + e.who, 13, SemiBold, K.accent, M.padding({ top: 8 })) : null);
// The portrait of the author, or his initials in gold where there is none.
const portrait = (who, m, shape, size) => { const url = picOf(who);
  return url ? Image(url, m.clip(shape).background(K.box, shape), { contentScale: ContentScale.Crop, contentDescription: "Retrato de " + who })
    : Box(m.background(K.box, shape).semantics({ contentDescription: who }), { contentAlignment: Alignment.Center }, say(initials(who), size, Bold, K.accent)); };

widget = {
  initialState: { pickDay: null, pick: 0 },
  refreshMinutes: 720,
  actions: {
    next(ctx) { const t = dayOf(ctx.now, ctx.timeZone); if (ctx.state.pickDay !== t) { ctx.state.pickDay = t; ctx.state.pick = 0; } ctx.state.pick = (ctx.state.pick + 1) % SEQ.length; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = ctx.fontScale, k = Math.min(fs, 1.3), inW = W - 2 * E, inH = H - 2 * E;
    const today = dayOf(ctx.now, ctx.timeZone), skip = ctx.state.pickDay === today ? ctx.state.pick : 0, e = SEQ[((today + skip) % SEQ.length + SEQ.length) % SEQ.length];
    const kind = w => e.la ? (w < 170 ? "Latín" : "Aforismo latino") : "Filosofía";
    const lab = w => label(K, kind(w), w < 150 * k ? null : "quote", M.fillMaxWidth().heightIn({ min: 24 }));
    const next = (text, m, high = 40) => pill(text, action("next"), K.ink, K.ground, m, high);
    const nextDisc = () => disc("arrowRight", "Otro aforismo", action("next"), K.ink, K.ground);
    const pick = (w, h, most, who = true) => { const q = fit(e, w, h, most, fs, who) ?? { hs: 13, bs: 13, hl: wrap(e.la ?? e.es, 13, w * 0.84 / k, true), bl: e.la ? wrap(e.es, 13, w * 0.84 / k) : 0, wl: 0 }; return [q, Math.min(tall(q) * k, h)]; };
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));
    const rounded = RoundedCornerShape(16);

    if (f === "wide" && H < 160) { const ps = W >= 320 ? Math.min(H - 24, 96) : 0, [q, qh] = pick(inW - ps - (ps ? 12 : 0) - 52, H - 24, 6);
      return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) },
        ps ? portrait(e.who, M.size(ps), rounded, 20) : null, block(e, q, qh, M.weight(1)), nextDisc())); }
    // small: the portrait and the author's name beside it, the button at the end, the aphorism under them.
    // Where the name has no room beside the portrait, it goes under the aphorism. In the least cells only the aphorism and the button.
    if (f === "small") { const hi = inH >= 150 * k, named = inW - 52 - 40 - 20 >= 80 * k, [q, qh] = pick(inW, inH - 56 - 10, 6, !named);
      if (!hi) return root(Text(e.la ? e.la + "\n" + e.es : e.es, M.fillMaxWidth().weight(1), { fontSize: 13, fontWeight: SemiBold, color: K.ink, letterSpacing: 0, maxLines: 9, autoSize: TextAutoSize.StepBased({ minFontSize: 8, maxFontSize: 13, stepSize: 1 }) }),
        Row(M.fillMaxWidth().padding({ top: 8 }), { horizontalArrangement: Arrangement.End }, nextDisc()));
      return root(Row(M.fillMaxWidth().height(56), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(10) },
          portrait(e.who, M.size(Math.min(52, inW - 40 * k - 24)), CircleShape, 20),
          named ? Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, say(kind(0), 15, Normal, K.soft), say(e.who, 15, SemiBold, K.accent, M, { maxLines: 2 })) : Spacer(M.weight(1)), nextDisc()),
        Spacer(M.height(10)), block(e, q, qh), Spacer(M.weight(1))); }
    // wide: the aphorism at the start, the portrait and the button at the end.
    if (f === "wide") { const cw = (W < 320 ? 92 : 120) * k, qw = inW - cw - 16, [q, qh] = pick(qw, inH - 32, 8);
      return root(Row(M.fillMaxSize(), { horizontalArrangement: Arrangement.spacedBy(16) },
        Column(M.weight(1), lab(qw), Spacer(M.height(8)), block(e, q, qh)),
        Column(M.width(cw).fillMaxHeight(), portrait(e.who, M.fillMaxWidth().weight(1), rounded, 28), Spacer(M.height(8)), next("Otro", M.fillMaxWidth())))); }
    // tall and large: label, the aphorism, the portrait takes the rest, the button at the foot.
    const bh = f === "large" ? 44 : 40, [q, qh] = pick(inW, (inH - 32 - 12 - 12 - bh) * 0.55, f === "large" ? 10 : 8);
    return root(lab(inW), Spacer(M.height(8)), block(e, q, qh), Spacer(M.height(12)),
      portrait(e.who, M.fillMaxWidth().weight(1), rounded, q.hs >= 20 ? q.hs : 28), Spacer(M.height(12)), next(inW >= 130 ? "Otro aforismo" : "Otro", M.fillMaxWidth(), bh));
  },
};
