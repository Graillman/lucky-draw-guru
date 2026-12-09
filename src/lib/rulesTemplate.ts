// Contest rules, written from a form: the template behind
// /modele-reglement-jeu-concours (French) and /giveaway-rules-template
// (English), shown by components/rules/RulesGenerator.astro.
//
// buildRules turns the form into a document: sections of paragraphs and
// lists, whose text pieces are plain strings, links, or marks for a field
// still empty (shown highlighted, copied as "[...]"). rulesText and rulesHtml
// turn it into what the organiser copies. Nothing here is legal advice: the
// pages say so, and the texts stay general.

export type Lang = 'fr' | 'en';
export type Inline = string | { mark: string } | { link: string; text: string };
export type Block = { p: Inline[] } | { ul: Inline[][] };
export interface Section { key: string; h: string; blocks: Block[] }
export interface RulesDoc { title: Inline[]; sections: Section[]; missing: number }

export interface RulesInput {
  orgName: string; orgForm: string; orgAddress: string; orgReg: string; contact: string;
  game: string;
  /** keys of PLATFORMS */
  platforms: string[];
  account: string;
  /** 'YYYY-MM-DDTHH:MM' (datetime-local) and 'YYYY-MM-DD' */
  start: string; end: string; tz: string; drawDate: string;
  where: string;
  free: boolean;
  minAge: number; territory: string; excludeStaff: boolean; oneEntry: boolean;
  /** keys of STEPS, plus free lines */
  steps: string[]; tagCount: number; otherSteps: string[];
  prizes: string[];
  winners: number; alternates: number;
  /** the line naming Real Wheel Picker and its proof page (one click removes it) */
  rwp: boolean; proofLink: string; publishList: boolean;
  contactHow: 'dm' | 'email' | 'phone'; notifyDays: number; replyDays: number; announce: boolean;
  delivery: string; retention: string; law: string;
}

export const PLATFORMS: Record<string, { name: string; social: boolean }> = {
  instagram: { name: 'Instagram', social: true },
  facebook: { name: 'Facebook', social: true },
  tiktok: { name: 'TikTok', social: true },
  youtube: { name: 'YouTube', social: true },
  x: { name: 'X', social: true },
  linkedin: { name: 'LinkedIn', social: true },
  web: { name: 'web', social: false },
  store: { name: 'store', social: false },
};
export const STEP_KEYS = ['follow', 'like', 'comment', 'tag', 'share', 'form'] as const;

const TOOL: Record<Lang, string> = {
  fr: 'https://realwheelpicker.com/tirage-au-sort-professionnel',
  en: 'https://realwheelpicker.com/wheel-spinner-for-presentations',
};
/** A proof page address as typed or pasted, written the one way the site gives it. */
export function proofAddress(text: string): string | null {
  const t = text.trim();
  const m = /^(?:https?:\/\/)?(?:www\.)?realwheelpicker\.com\/v\/([A-Za-z0-9]{10})\/?$/.exec(t) || /^([A-Za-z0-9]{10})$/.exec(t);
  return m ? `https://realwheelpicker.com/v/${m[1]}` : null;
}

/* ---------- dates ---------- */
const MONTHS: Record<Lang, string[]> = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
/** "1er décembre 2026 à 9 h 00", "December 1, 2026 at 9:00 AM"; null when the value is not a date. */
export function formatDate(lang: Lang, v: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(v.trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const month = MONTHS[lang][mo - 1];
  if (lang === 'fr') {
    let s = `${d === 1 ? '1er' : d} ${month} ${y}`;
    if (m[4]) s += ` à ${+m[4]} h ${m[5]}`;
    return s;
  }
  let s = `${month} ${d}, ${y}`;
  if (m[4]) {
    const hh = +m[4], h12 = hh % 12 === 0 ? 12 : hh % 12;
    s += ` at ${h12}:${m[5]} ${hh < 12 ? 'AM' : 'PM'}`;
  }
  return s;
}

/* ---------- small writing helpers ---------- */
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const listOf = (lang: Lang, items: string[], or = false): string => {
  if (items.length <= 1) return items.join('');
  const last = lang === 'fr' ? (or ? ' ou ' : ' et ') : (or ? ' or ' : ' and ');
  return items.slice(0, -1).join(', ') + last + items[items.length - 1];
};
const isUrl = (s: string) => /^(https?:\/\/|www\.)\S+$/i.test(s.trim()) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s.trim());

export function buildRules(lang: Lang, d: RulesInput): RulesDoc {
  // the fields still empty (one count per field, wherever it appears)
  const gaps = new Set<string>();
  /** the value, or a highlighted gap when it is empty */
  const v = (value: string, gap: string, field = gap): Inline => { const c = clean(value); if (c) return c; gaps.add(field); return { mark: gap }; };
  const date = (value: string, gap: string, field = gap): Inline => { const f = formatDate(lang, value); if (f) return f; gaps.add(field); return { mark: gap }; };
  const n = (x: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number(x) || 0)));
  const winners = n(d.winners, 1, 50), alternates = n(d.alternates, 0, 20), age = n(d.minAge, 0, 99);
  const notify = n(d.notifyDays, 1, 90), reply = n(d.replyDays, 1, 90);
  const social = d.platforms.filter((k) => PLATFORMS[k]?.social).map((k) => PLATFORMS[k].name);
  const account = clean(d.account);
  const proof = d.rwp ? proofAddress(d.proofLink) : null;
  const prizes = d.prizes.map(clean).filter(Boolean);
  const steps = [...d.steps.filter((k) => (STEP_KEYS as readonly string[]).includes(k)), ...d.otherSteps.map(clean).filter(Boolean).map((s) => 'free:' + s)];
  const where = clean(d.where);
  const sections: Section[] = [];
  const P = (...x: (Inline | false | null | undefined)[]): Block => ({ p: x.filter((i): i is Inline => !!i && i !== '') });

  if (lang === 'fr') {
    const S = (key: string, h: string, ...blocks: Block[]) => sections.push({ key, h, blocks });
    const plural = (k: number, word: string) => `${k} ${word}${k > 1 ? 's' : ''}`;
    // where the promotion runs
    const places: string[] = [];
    if (social.length) places.push('sur ' + listOf('fr', social) + (account ? `, depuis le compte ${account}` : ''));
    else if (account) places.push(`depuis le compte ${account}`);
    if (d.platforms.includes('web')) places.push('sur son site internet');
    if (d.platforms.includes('store')) places.push('en magasin');
    const zone = clean(d.tz);
    S('org', 'Organisateur',
      P(v(d.orgName, 'nom ou raison sociale de l’organisateur', 'orgName'),
        clean(d.orgForm) && ', ' + clean(d.orgForm),
        clean(d.orgAddress) && `, dont le siège est situé ${clean(d.orgAddress)}`,
        clean(d.orgReg) && `, numéro d’immatriculation ${clean(d.orgReg)}`,
        ' (ci-après « l’organisateur ») organise ', d.free ? 'un jeu gratuit et sans obligation d’achat' : 'un jeu',
        ' intitulé « ', v(d.game, 'nom du jeu', 'game'), ' », du ', date(d.start, 'date et heure de début', 'start'), ' au ', date(d.end, 'date et heure de fin', 'end'),
        zone && ` (${zone})`, places.length ? ', ' + listOf('fr', places) : '', '.'),
      P('Pour toute question sur le jeu, l’organisateur peut être contacté à l’adresse ', v(d.contact, 'adresse e-mail de contact', 'contact'), '.'));
    S('who', 'Conditions de participation',
      P(`Le jeu est ouvert à toute personne physique âgée d’au moins ${age} ans`, clean(d.territory) ? `, résidant ${clean(d.territory)}` : '', '.',
        age < 18 && ' Les mineurs participent avec l’autorisation de leur représentant légal, que l’organisateur peut demander à tout moment.',
        d.excludeStaff && ' Ne peuvent pas participer les salariés de l’organisateur, les personnes ayant contribué à l’organisation du jeu et les membres de leur foyer.',
        d.free && ' La participation est gratuite et ne nécessite aucun achat.'));
    const stepText = (k: string): string => {
      if (k.startsWith('free:')) return k.slice(5).replace(/[.;]+$/, '');
      switch (k) {
        case 'follow': return account ? `être abonné au compte ${account}` : 'être abonné au compte de l’organisateur';
        case 'like': return 'aimer la publication du jeu';
        case 'comment': return 'commenter la publication du jeu';
        case 'tag': { const t = n(d.tagCount, 1, 10); return `identifier ${t} ami${t > 1 ? 's' : ''} en commentaire`; }
        case 'share': return 'partager la publication du jeu en story';
        case 'form': return 'remplir le formulaire de participation';
      }
      return '';
    };
    const ul: Inline[][] = steps.map((k, i) => [stepText(k) + (i === steps.length - 1 ? '.' : ' ;')]);
    if (!ul.length) { gaps.add('steps'); ul.push([{ mark: 'ce qu’il faut faire pour participer' }]); }
    S('how', 'Modalités de participation',
      P('Pour participer, il faut, entre le ', date(d.start, 'date de début', 'start'), ' et le ', date(d.end, 'date de fin', 'end'), ' :'),
      { ul },
      P(d.oneEntry && 'Une même personne ne peut participer qu’une fois, même avec plusieurs comptes ; les participations en double ne comptent qu’une fois. ',
        'Les participations incomplètes, envoyées hors délai, obtenues par des moyens automatisés ou contraires au présent règlement ne sont pas retenues.'));
    const prizeList: Inline[][] = prizes.map((x, i) => [x + (i === prizes.length - 1 ? '.' : ' ;')]);
    if (!prizeList.length) { gaps.add('prizes'); prizeList.push([{ mark: 'description et valeur du lot' }]); }
    S('prizes', 'Dotation',
      P(prizes.length > 1 ? 'Le jeu est doté des lots suivants :' : 'Le jeu est doté du lot suivant :'),
      { ul: prizeList },
      P('Les lots ne peuvent être ni échangés contre leur valeur en argent, ni remplacés par un autre lot à la demande du gagnant. Si un lot n’est plus disponible, l’organisateur le remplace par un lot de valeur égale ou supérieure.'));
    const many = winners + alternates > 1;
    S('draw', 'Désignation des gagnants',
      P('Le ', date(d.drawDate, 'date du tirage'), ', ', plural(winners, 'gagnant'), alternates ? ' et ' + plural(alternates, 'suppléant') : '',
        many ? ' seront tirés' : ' sera tiré', ' au sort parmi les participations valides. Chaque participation valide a la même chance d’être tirée.'),
      d.rwp
        ? P('Le tirage sera effectué avec l’outil en ligne ', { link: TOOL.fr, text: 'Real Wheel Picker' }, ' (realwheelpicker.com). Il sera enregistré avant le premier lancer sur une page de preuve publique, dont l’adresse sera publiée avec le nom des gagnants : chacun pourra y vérifier la date et l’heure du tirage, ainsi que son résultat.',
            proof && ' Son résultat est vérifiable à l’adresse ', proof && { link: proof, text: proof.replace('https://', '') }, proof && '.',
            d.publishList && ' La liste des participations retenues (pseudonymes) y sera également publiée, afin que chacun puisse vérifier la sienne.')
        : P('Le tirage au sort sera effectué de façon aléatoire.'),
      P(alternates
        ? 'Les suppléants, dans l’ordre du tirage, remplacent un gagnant qui ne répond pas dans le délai prévu à l’article {ref:notify} ou qui ne remplit pas les conditions du jeu.'
        : 'Si un gagnant ne répond pas dans le délai prévu à l’article {ref:notify} ou ne remplit pas les conditions du jeu, son lot est attribué par un nouveau tirage au sort.'));
    const how = d.contactHow === 'email' ? 'par e-mail' : d.contactHow === 'phone' ? 'par téléphone' : account ? `par message privé depuis le compte ${account}` : 'par message privé depuis le compte de l’organisateur';
    S('notify', 'Annonce des gagnants et remise des lots',
      P(`Les gagnants seront contactés ${how} dans les ${notify} jours suivant le tirage. Ils disposent ensuite de ${reply} jours pour répondre et donner les informations nécessaires à la remise de leur lot ; passé ce délai, le lot est attribué `,
        alternates ? 'au premier suppléant disponible.' : 'par un nouveau tirage au sort.',
        d.announce && ` Le pseudonyme des gagnants sera annoncé ${account ? `sur le compte ${account}` : 'sur les pages du jeu'}${d.rwp ? ' et sur la page de preuve du tirage' : ''}.`),
      P(v(d.delivery, 'comment et quand les lots sont remis'), ' L’organisateur ne demande jamais de paiement ni de coordonnées bancaires pour remettre un lot.'));
    S('data', 'Données personnelles',
      P(v(d.orgName, 'nom de l’organisateur', 'orgName'), ' traite les données des participants (leur pseudonyme ou leur nom et, pour les gagnants, les coordonnées nécessaires à la remise du lot) afin d’organiser le jeu, de désigner les gagnants et de leur remettre leur lot. Ce traitement est nécessaire à l’exécution du présent règlement. Les données sont conservées ',
        v(d.retention, 'durée'), ' après la remise des lots, puis supprimées ; elles ne sont transmises qu’aux personnes chargées de la remise des lots.'),
      d.rwp
        ? P(d.publishList
            ? 'Pour le tirage, la liste des participations est envoyée à Real Wheel Picker, qui la publie sur la page de preuve (article {ref:draw}) avec le nom des gagnants.'
            : 'Pour le tirage, la liste des participations est envoyée à Real Wheel Picker, qui en conserve l’empreinte numérique et le nom des gagnants, mais pas la liste elle-même.')
        : P(),
      P('Chaque participant peut accéder à ses données, les faire rectifier ou effacer, s’opposer à leur traitement ou en demander la limitation en écrivant à ', v(d.contact, 'adresse e-mail de contact', 'contact'), '. Il peut aussi adresser une réclamation à la CNIL (www.cnil.fr).'));
    if (social.length) {
      const one = social.length === 1, names = listOf('fr', social);
      S('social', 'Réseaux sociaux', P(one
        ? `${names} n’est ni organisateur ni parrain du jeu, qui n’est en aucune façon géré par ${names} ni associé à ${names}. Chaque participant dégage ${names} de toute responsabilité liée au jeu. Les informations fournies par les participants sont destinées à l’organisateur, et non à ${names}.`
        : `${names} ne sont ni organisateurs ni parrains du jeu, qui n’est en aucune façon géré par ces plateformes ni associé à elles. Chaque participant dégage ces plateformes de toute responsabilité liée au jeu. Les informations fournies par les participants sont destinées à l’organisateur, et non à ces plateformes.`));
    }
    S('accept', 'Acceptation du règlement',
      P('Participer au jeu implique d’accepter le présent règlement, consultable ', where ? (isUrl(where) ? 'à l’adresse ' + where : where) : (gaps.add('where'), { mark: 'à l’adresse où il est publié' }),
        ' pendant toute la durée du jeu. Si des circonstances indépendantes de sa volonté l’y obligent, l’organisateur peut écourter, prolonger ou annuler le jeu ; il en informe alors les participants au même endroit.'));
    S('law', 'Loi applicable',
      P('Le présent règlement est soumis au ', v(d.law, 'droit applicable, par exemple droit français'), '. Toute question ou réclamation relative au jeu peut être adressée à ', v(d.contact, 'adresse e-mail de contact', 'contact'), '.'));
  } else {
    const S = (key: string, h: string, ...blocks: Block[]) => sections.push({ key, h, blocks });
    const count = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
    const places: string[] = [];
    if (social.length) places.push('on ' + listOf('en', social) + (account ? `, from the ${account} account` : ''));
    else if (account) places.push(`from the ${account} account`);
    if (d.platforms.includes('web')) places.push('on its website');
    if (d.platforms.includes('store')) places.push('in store');
    const zone = clean(d.tz);
    S('org', 'Organiser',
      P(v(d.game, 'name of the giveaway', 'game'), ' (the “Giveaway”) is run by ', v(d.orgName, 'organiser’s name or company', 'orgName'),
        clean(d.orgForm) && ', ' + clean(d.orgForm),
        clean(d.orgAddress) && `, ${clean(d.orgAddress)}`,
        clean(d.orgReg) && `, company number ${clean(d.orgReg)}`,
        ' (the “Organiser”)', places.length ? ', ' + listOf('en', places) : '', '. Questions about the Giveaway can be sent to ', v(d.contact, 'contact email', 'contact'), '.'));
    if (d.free) S('free', 'No purchase necessary', P('No purchase or payment is necessary to enter or win. A purchase does not improve the chances of winning.'));
    S('who', 'Eligibility',
      P(`The Giveaway is open to individuals aged ${age} or over`, clean(d.territory) ? ` who live ${clean(d.territory)}` : '', '.',
        age < 18 && ' Entrants under 18 need the permission of a parent or guardian, which the Organiser may ask to see.',
        d.excludeStaff && ' Employees of the Organiser, anyone involved in running the Giveaway, and members of their households cannot enter.',
        ' Void where prohibited by law.'));
    S('period', 'Entry period',
      P('The Giveaway opens on ', date(d.start, 'start date and time'), ' and closes on ', date(d.end, 'end date and time'), zone && ` (${zone})`, '. Entries made outside this period are not counted.'));
    const stepText = (k: string): string => {
      if (k.startsWith('free:')) return k.slice(5).replace(/[.;]+$/, '');
      switch (k) {
        case 'follow': return account ? `follow ${account}` : 'follow the Organiser’s account';
        case 'like': return 'like the giveaway post';
        case 'comment': return 'comment on the giveaway post';
        case 'tag': { const t = n(d.tagCount, 1, 10); return `tag ${t} friend${t > 1 ? 's' : ''} in a comment`; }
        case 'share': return 'share the giveaway post to your story';
        case 'form': return 'fill in the entry form';
      }
      return '';
    };
    const ul: Inline[][] = steps.map((k, i) => [stepText(k) + (i === steps.length - 1 ? '.' : ';')]);
    if (!ul.length) { gaps.add('steps'); ul.push([{ mark: 'what entrants must do' }]); }
    S('how', 'How to enter',
      P('To enter, during the entry period:'),
      { ul },
      P(d.oneEntry && 'Each person can enter only once, even with several accounts; duplicate entries count once. ',
        'Incomplete entries, entries made by automated means, and entries that break these rules are void.'));
    const prizeList: Inline[][] = prizes.map((x, i) => [x + (i === prizes.length - 1 ? '.' : ';')]);
    if (!prizeList.length) { gaps.add('prizes'); prizeList.push([{ mark: 'prize and its value' }]); }
    S('prizes', 'Prizes',
      P(prizes.length > 1 ? 'The prizes are:' : 'The prize is:'),
      { ul: prizeList },
      P('Prizes cannot be exchanged for cash or for another prize at a winner’s request. If a prize becomes unavailable, the Organiser will replace it with a prize of equal or greater value. Winners are responsible for any taxes on their prize where the law requires.'));
    S('draw', 'Winner selection',
      P('On ', date(d.drawDate, 'date of the draw'), ', ', count(winners, 'winner', 'winners'), alternates ? ' and ' + count(alternates, 'alternate', 'alternates') : '',
        ' will be drawn at random from all valid entries. Every valid entry has the same chance of being drawn; the odds of winning depend on the number of valid entries.'),
      d.rwp
        ? P('The draw will be made with the online tool ', { link: TOOL.en, text: 'Real Wheel Picker' }, ' (realwheelpicker.com). Before the first spin, it will be registered on a public proof page whose address will be published with the winners, so that anyone can check when the draw was made and what it gave.',
            proof && ' Its result can be checked at ', proof && { link: proof, text: proof.replace('https://', '') }, proof && '.',
            d.publishList && ' The list of valid entries (usernames) will be published there too, so that entrants can find their own.')
        : P('The draw will be made at random.'),
      P(alternates
        ? 'Alternates, in the order drawn, replace a winner who does not reply in time (rule {ref:notify}) or does not meet these rules.'
        : 'If a winner does not reply in time (rule {ref:notify}) or does not meet these rules, their prize will be awarded by a new random draw.'));
    const how = d.contactHow === 'email' ? 'by email' : d.contactHow === 'phone' ? 'by phone' : account ? `by direct message from ${account}` : 'by direct message from the Organiser’s account';
    S('notify', 'Winner notification and prizes',
      P(`Winners will be contacted ${how} within ${notify} days of the draw. They then have ${reply} days to reply with the details needed to deliver their prize; after that, `,
        alternates ? 'the prize goes to the next alternate.' : 'the prize will be awarded by a new random draw.',
        d.announce && ` Winners’ usernames will be announced ${account ? `on ${account}` : 'where the Giveaway was run'}${d.rwp ? ' and on the draw’s proof page' : ''}.`),
      P(v(d.delivery, 'how and when prizes are delivered'), ' The Organiser will never ask for a payment or bank details to deliver a prize.'));
    S('data', 'Personal data',
      P('The Organiser uses entrants’ data (their username or name and, for winners, the contact details needed to deliver the prize) only to run the Giveaway, choose the winners and deliver the prizes. The data is kept for ',
        v(d.retention, 'period'), ' after the prizes are delivered, then deleted, and is shared only with those who deliver the prizes.'),
      d.rwp
        ? P(d.publishList
            ? 'For the draw, the list of entries is sent to Real Wheel Picker, which publishes it on the proof page (rule {ref:draw}) with the winners’ names.'
            : 'For the draw, the list of entries is sent to Real Wheel Picker, which keeps its digital fingerprint and the winners’ names, but not the list itself.')
        : P(),
      P('Entrants can ask to access, correct or delete their data, or object to its use, by writing to ', v(d.contact, 'contact email', 'contact'), ', and may complain to their data protection authority.'));
    if (social.length) {
      const one = social.length === 1;
      S('social', 'Social media', P(one
        ? `This Giveaway is in no way sponsored, endorsed or administered by, or associated with, ${social[0]}. Entrants release ${social[0]} from any liability relating to the Giveaway. Information given by entrants is provided to the Organiser, not to ${social[0]}.`
        : `This Giveaway is in no way sponsored, endorsed or administered by, or associated with, ${listOf('en', social, true)}. Entrants release these platforms from any liability relating to the Giveaway. Information given by entrants is provided to the Organiser, not to these platforms.`));
    }
    S('general', 'General',
      P('By entering, entrants accept these rules, which are available ', where ? (isUrl(where) ? 'at ' + where : where) : (gaps.add('where'), { mark: 'where these rules are published' }),
        ' throughout the Giveaway. If circumstances beyond its control require it, the Organiser may shorten, extend or cancel the Giveaway, and will tell entrants where these rules are published.'));
    S('law', 'Governing law',
      P('These rules are governed by the laws of ', v(d.law, 'country or state'), '. Questions or complaints about the Giveaway can be sent to ', v(d.contact, 'contact email', 'contact'), '.'));
  }

  // numbers of the sections, and the references between them ("article {ref:notify}")
  const num = new Map(sections.map((s, i) => [s.key, String(i + 1)]));
  for (const s of sections) for (const b of s.blocks) {
    const fix = (x: Inline): Inline => (typeof x === 'string' ? x.replace(/\{ref:(\w+)\}/g, (_, k) => num.get(k) ?? '') : x);
    if ('p' in b) b.p = b.p.map(fix); else b.ul = b.ul.map((li) => li.map(fix));
  }
  const kept = sections.map((s) => ({ ...s, blocks: s.blocks.filter((b) => ('p' in b ? b.p.length > 0 : b.ul.length > 0)) }));
  const title: Inline[] = lang === 'fr'
    ? ['Règlement du jeu « ', v(d.game, 'nom du jeu', 'game'), ' »']
    : ['Official rules: ', v(d.game, 'name of the giveaway', 'game')];
  return { title, sections: kept, missing: gaps.size };
}

/* ---------- what is copied ---------- */
export const headingOf = (lang: Lang, s: Section, i: number): string => (lang === 'fr' ? `Article ${i + 1} – ${s.h}` : `${i + 1}. ${s.h}`);
const plain = (parts: Inline[]): string => parts.map((x) => (typeof x === 'string' ? x : 'mark' in x ? `[${x.mark}]` : x.text)).join('');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const html = (parts: Inline[]): string => parts.map((x) => (typeof x === 'string' ? esc(x) : 'mark' in x ? esc(`[${x.mark}]`) : `<a href="${esc(x.link)}">${esc(x.text)}</a>`)).join('');

export function rulesText(lang: Lang, doc: RulesDoc): string {
  const out: string[] = [plain(doc.title), ''];
  doc.sections.forEach((s, i) => {
    out.push(headingOf(lang, s, i));
    for (const b of s.blocks) {
      if ('p' in b) out.push(plain(b.p));
      else for (const li of b.ul) out.push('– ' + plain(li));
    }
    out.push('');
  });
  return out.join('\n').trim() + '\n';
}

export function rulesHtml(lang: Lang, doc: RulesDoc): string {
  const out: string[] = [`<h2>${html(doc.title)}</h2>`];
  doc.sections.forEach((s, i) => {
    out.push(`<h3>${esc(headingOf(lang, s, i))}</h3>`);
    for (const b of s.blocks) {
      if ('p' in b) out.push(`<p>${html(b.p)}</p>`);
      else out.push('<ul>\n' + b.ul.map((li) => `  <li>${html(li)}</li>`).join('\n') + '\n</ul>');
    }
  });
  return out.join('\n') + '\n';
}
