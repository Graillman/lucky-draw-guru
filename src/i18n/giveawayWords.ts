// Words of the giveaway pages (SEOPageIsland on /twitter-giveaway-picker… and
// /tirage-au-sort-instagram): what a paste gave (the funnel), the entry rules,
// the answer to a pasted link, the results on the board (winners, backups,
// disqualify, the stamp, Copy · CSV · Clear), the official draw and the line of
// trust in the board's foot. English and French: the pages that show them exist
// in these two languages. French in the "vous" of its page, with its spaces.

import type { GwPlatform } from "@/lib/giveawayEntries";

/** The platform a page is about (its slug), for its steps and its default rules. */
export type GwPresetKey = GwPlatform | "sweepstakes";
export const GW_PRESET: Record<string, { key: GwPresetKey; bots: boolean }> = {
  "twitter-giveaway-picker": { key: "x", bots: true },
  "instagram-giveaway-picker": { key: "instagram", bots: true },
  "tiktok-giveaway-picker": { key: "tiktok", bots: true },
  "youtube-giveaway-picker": { key: "youtube", bots: true },
  "facebook-giveaway-picker": { key: "facebook", bots: true },
  "discord-giveaway-picker": { key: "discord", bots: true },
  "twitch-giveaway-picker": { key: "twitch", bots: true },
  "reddit-giveaway-picker": { key: "reddit", bots: true },
  "linkedin-giveaway-picker": { key: "linkedin", bots: true },
  "snapchat-giveaway-picker": { key: "snapchat", bots: true },
  // (entrants' names or e-mails: digits at the end are no sign of a bot there)
  "sweepstakes-picker": { key: "sweepstakes", bots: false },
};

/** What a paste was made of: comments (with text), accounts (a list of reposts), names. */
export type GwUnit = "comments" | "accounts" | "names";

export interface GiveawayWords {
  // ── the funnel, under the list ──
  unit: (u: GwUnit, n: number) => string;
  /** "→ 24 on the wheel" */
  onWheel: (n: number) => string;
  /** every comment counts: "→ 27 entries for 24 accounts" */
  entriesFor: (entries: number, accounts: number) => string;
  /** pasted into a list the host had typed: "→ 24 added" */
  added: (n: number) => string;
  dupes: (n: number) => string;
  overLimit: (n: number) => string;
  untagged: (n: number) => string;
  fewTags: (n: number, min: number) => string;
  noWord: (n: number, word: string) => string;
  bots: (n: number) => string;
  host: (n: number, name: string) => string;
  notListed: (n: number) => string;
  excluded: (n: number) => string;
  byHand: (n: number) => string;
  /** names that are not from the paste: "+ 2 from your list" */
  plusOwn: (n: number) => string;
  seeWho: (n: number) => string;
  setAsideList: string;
  likelyBot: string;
  hostRole: string;
  putBack: string;
  putBackName: (name: string) => string;
  keepBots: string;
  undo: string;
  undoTitle: string;
  asPasted: string;
  // ── the entry rules, in the options ──
  rules: string;
  rulesOptional: string;
  rulesOn: (n: number) => string;
  tags: string;
  tagsTitle: string;
  word: string;
  wordTitle: string;
  wordPlaceholder: string;
  perPerson: string;
  perPersonTitle: string;
  everyComment: string;
  botsRule: string;
  botsRuleHint: string;
  onlyList: string;
  onlyListHint: string;
  onlyListPh: string;
  // ── a link pasted in the list ──
  linkTitle: string;
  linkText: string;
  linkHow: Record<GwPresetKey | "other", string>;
  close: string;
  // ── the board's steps ──
  step1: Record<GwPresetKey, string>;
  step2: string;
  step2Plain: string;
  step3: string;
  // ── the results ──
  results: string;
  winner: string;
  winnersN: (n: number) => string;
  noWinner: string;
  drawN: (n: number) => string;
  disqualify: string;
  dqToBackup: (name: string) => string;
  dqRedraw: (name: string) => string;
  backups: string;
  backupUsed: string;
  replaces: (name: string) => string;
  backupK: (k: number) => string;
  noneLeft: (name: string) => string;
  live: (names: string[]) => string;
  liveReplace: (inName: string, outName: string) => string;
  earlier: string;
  stampDrawn: (when: string) => string;
  stampOnWheel: (n: number) => string;
  stampFrom: (what: string) => string;
  stampExample: string;
  stampReplaced: (time: string, out: string, inName: string, how: string) => string;
  fromBackup: (k: number) => string;
  fromRedraw: (n: number) => string;
  stampRng: string;
  copy: string;
  copyShort: string;
  copied: string;
  copyFail: string;
  copyTitle: string;
  csvTitle: string;
  clear: string;
  clearTitle: string;
  cleared: string;
  preview: string;
  announce: (winners: string[], backups: string[], entries: number) => string;
  csvHead: [string, string, string, string, string, string, string, string];
  csvWinner: string;
  csvBackup: (k: number) => string;
  csvReplacement: string;
  csvOut: string;
  csvReplaces: (name: string) => string;
  csvExample: string;
  // ── the board's foot ──
  trust: string;
  trustLink: string;
  /** The method page in the page's language (none in French yet). */
  trustHref: string | null;
  officialAsk: string;
  officialGo: string;
  officialHint: string;
}

const s = (n: number, one: string, many: string) => (n === 1 ? one : many);
// French: plural from 2 (0 and 1 take the singular)
const f = (n: number, one: string, many: string) => (n > 1 ? many : one);
const NB = " ";

const EN: GiveawayWords = {
  unit: (u, n) => `${n} ${u === "comments" ? s(n, "comment", "comments") : u === "accounts" ? s(n, "account", "accounts") : s(n, "name", "names")}`,
  onWheel: (n) => `${n} on the wheel`,
  entriesFor: (e, a) => `${e} ${s(e, "entry", "entries")} for ${a} ${s(a, "account", "accounts")}`,
  added: (n) => `${n} added to your list`,
  dupes: (n) => `${n} ${s(n, "duplicate", "duplicates")} merged`,
  overLimit: (n) => `${n} over the limit per person`,
  untagged: (n) => `${n} tagged no one`,
  fewTags: (n, min) => `${n} tagged fewer than ${min} friends`,
  noWord: (n, w) => `${n} without “${w}”`,
  bots: (n) => `${n} suspected ${s(n, "bot", "bots")}`,
  host: (n, name) => `${n} from ${name}, the account that posted`,
  notListed: (n) => `${n} not on your list`,
  excluded: (n) => `${n} excluded by you`,
  byHand: (n) => `${n} removed by hand`,
  plusOwn: (n) => `+ ${n} from your list`,
  seeWho: (n) => `See who was set aside (${n})`,
  setAsideList: "Accounts set aside",
  likelyBot: "suspected bot",
  hostRole: "posted the giveaway",
  putBack: "Put back",
  putBackName: (name) => `Put ${name} back in the draw`,
  keepBots: "Keep all suspected bots",
  undo: "Undo",
  undoTitle: "Bring back the list as it was before this paste",
  asPasted: "Keep the text as pasted",
  rules: "Entry rules",
  rulesOptional: "Optional",
  rulesOn: (n) => `${n} on`,
  tags: "Tagged friends required",
  tagsTitle: "A comment counts only if it tags at least this many other accounts.",
  word: "Required word",
  wordTitle: "Only comments containing this word or hashtag count. Capitals and accents do not matter.",
  wordPlaceholder: "e.g. #giveaway",
  perPerson: "Entries per person",
  perPersonTitle: "One entry per account, or more for someone who commented several times.",
  everyComment: "One per comment",
  botsRule: "Set aside suspected bots",
  botsRuleHint: "Names ending in 6 or more digits, like user84736251",
  onlyList: "Must also be on this list",
  onlyListHint: "For example the accounts that shared your Story. Empty: no such rule.",
  onlyListPh: "One account per line",
  linkTitle: "This picker does not open links.",
  linkText: "It reads what you paste, so it never needs access to your account.",
  linkHow: {
    x: "On X: open your post on x.com on a computer, open its replies or its reposts, select everything (Ctrl+A), copy and paste it here. Scroll and paste again for long lists.",
    instagram: "On Instagram: use the Instagram comments bookmark under the wheel. Logged out, you can also select the post page (Ctrl+A), copy and paste it here.",
    tiktok: "On TikTok: open the video on tiktok.com on a computer and copy the commenters' usernames into the list, one per line.",
    youtube: "On YouTube: open the video on youtube.com on a computer, scroll until the comments have loaded, select the page (Ctrl+A), copy and paste it here.",
    facebook: "On Facebook: open the post, switch the comments to All comments, and copy the commenters' names into the list, one per line.",
    discord: "On Discord: open the message's reactions, the role's members or the giveaway channel, and copy the usernames into the list, one per line.",
    twitch: "On Twitch: paste the usernames from your chat, your chat bot's entry list or your Channel Points queue, one per line.",
    reddit: "On Reddit: open the thread, expand every reply, and copy the commenters' usernames into the list, one per line.",
    linkedin: "On LinkedIn: open the post, load every comment, and copy the commenters' names into the list, one per line.",
    snapchat: "On Snapchat: paste the usernames of the people who replied to your Story, one per line.",
    sweepstakes: "Paste your entrants instead: one per line, or a column copied from your spreadsheet.",
    other: "Copy the names or the comments from that page and paste them here, one per line.",
  },
  close: "Close",
  step1: {
    x: "Copy the replies or the reposts of your post on x.com, then paste them in the list.",
    instagram: "Paste the comments of your post, or bring them all with the bookmark under the wheel.",
    tiktok: "Copy the usernames of your video's commenters on tiktok.com, then paste them in the list.",
    youtube: "Copy the comments of your video on youtube.com, then paste them in the list as they are.",
    facebook: "Copy the names of the people who commented on your post, then paste them in the list.",
    discord: "Copy the usernames from the reactions, the role or the channel, then paste them in the list.",
    twitch: "Paste the usernames from your chat, your Channel Points queue or your subscribers.",
    reddit: "Copy the usernames of your thread's commenters, then paste them in the list.",
    linkedin: "Copy the names of the people who commented on your post, then paste them in the list.",
    snapchat: "Paste the usernames of the people who replied to your Story.",
    sweepstakes: "Paste your entrants: one per line, or a column of your spreadsheet.",
  },
  step2: "Check the count: duplicates and suspected bots are set aside, and you see why.",
  step2Plain: "Check the count: duplicates are merged, and you see how many.",
  step3: "Spin. The winners and their backups show up here.",
  results: "Results",
  winner: "Winner",
  winnersN: (n) => `${n} winners`,
  noWinner: "No winner left",
  drawN: (n) => `Draw ${n}`,
  disqualify: "Disqualify",
  dqToBackup: (name) => `Disqualify ${name}: the next backup takes the place`,
  dqRedraw: (name) => `Disqualify ${name} and draw a replacement`,
  backups: "Backups, in order",
  backupUsed: "moved up",
  replaces: (name) => `Replaces ${name}`,
  backupK: (k) => `backup ${k}`,
  noneLeft: (name) => `${name} is disqualified. No entry is left to replace them.`,
  live: (names) => `${names.length > 1 ? "Winners" : "Winner"}: ${names.join(", ")}`,
  liveReplace: (i, o) => `${i} replaces ${o}.`,
  earlier: "Earlier draws",
  stampDrawn: (when) => `Drawn ${when}`,
  stampOnWheel: (n) => `${n} on the wheel`,
  stampFrom: (what) => `from ${what}`,
  stampExample: "the example list",
  stampReplaced: (t, o, i, how) => `${t}: ${o} disqualified → ${i}, ${how}`,
  fromBackup: (k) => `backup ${k}`,
  fromRedraw: (n) => `drawn from the ${n} remaining ${s(n, "entry", "entries")}`,
  stampRng: "Drawn in this browser with crypto.getRandomValues(); the list was not sent anywhere.",
  copy: "Copy announcement",
  copyShort: "Copy",
  copied: "Copied",
  copyFail: "Couldn't copy",
  copyTitle: "Copy an announcement post that names the winners and the backups",
  csvTitle: "Download the results (.csv)",
  clear: "Clear",
  clearTitle: "Clear the results",
  cleared: "Results cleared.",
  preview: "Preview the announcement",
  announce: (w, b, n) => [
    w.length > 1 ? `Congratulations to our winners: ${w.join(", ")}!` : `Congratulations ${w[0]}, you won our giveaway!`,
    "Please check your messages.",
    ...(b.length ? [`Backups, in order: ${b.join(", ")}.`] : []),
    ...(n > 0 ? [`Drawn at random from ${n} ${s(n, "entry", "entries")} on realwheelpicker.com.`] : ["Drawn at random on realwheelpicker.com."]),
  ].join("\n"),
  csvHead: ["Draw", "Date", "Time", "Account", "Comment", "Role", "Note", "Entries on the wheel"],
  csvWinner: "winner",
  csvBackup: (k) => `backup ${k}`,
  csvReplacement: "replacement",
  csvOut: "disqualified",
  csvReplaces: (name) => `replaces ${name}`,
  csvExample: "example list",
  trust: "No login, nothing uploaded: the list stays in this browser, and the draw uses its cryptographic random generator.",
  trustLink: "How it works",
  trustHref: "/how-the-wheel-works",
  officialAsk: "Need a draw your followers can check?",
  officialGo: "Use the official draw",
  officialHint: "Same list, a fingerprint shown before the spin, and a certificate link anyone can check. A public proof page, which stores the draw on realwheelpicker.com, is optional there.",
};

const FR: GiveawayWords = {
  unit: (u, n) => `${n} ${u === "comments" ? f(n, "commentaire", "commentaires") : u === "accounts" ? f(n, "compte", "comptes") : f(n, "nom", "noms")}`,
  onWheel: (n) => `${n} sur la roue`,
  entriesFor: (e, a) => `${e} ${f(e, "chance", "chances")} pour ${a} ${f(a, "compte", "comptes")}`,
  added: (n) => `${n} ${f(n, "ajouté", "ajoutés")} à votre liste`,
  dupes: (n) => `${n} ${f(n, "doublon fusionné", "doublons fusionnés")}`,
  overLimit: (n) => `${n} au-delà de la limite par personne`,
  untagged: (n) => `${n} n’${f(n, "identifie", "identifient")} personne`,
  fewTags: (n, min) => `${n} ${f(n, "identifie", "identifient")} moins de ${min} amis`,
  noWord: (n, w) => `${n} sans «${NB}${w}${NB}»`,
  bots: (n) => `${n} ${f(n, "ressemble à un robot", "ressemblent à des robots")}`,
  host: (n, name) => `${n} de ${name}, le compte qui a publié`,
  notListed: (n) => `${n} ${f(n, "absent", "absents")} de votre liste`,
  excluded: (n) => `${n} ${f(n, "exclu", "exclus")} par vous`,
  byHand: (n) => `${n} ${f(n, "retiré", "retirés")} à la main`,
  plusOwn: (n) => `+ ${n} de votre liste`,
  seeWho: (n) => `Voir qui a été mis de côté (${n})`,
  setAsideList: "Comptes mis de côté",
  likelyBot: "robot probable",
  hostRole: "a publié le concours",
  putBack: "Remettre",
  putBackName: (name) => `Remettre ${name} dans le tirage`,
  keepBots: "Garder tous les robots probables",
  undo: "Annuler",
  undoTitle: "Revenir à la liste d’avant ce collage",
  asPasted: "Garder le texte tel que collé",
  rules: "Règles de participation",
  rulesOptional: "Facultatif",
  rulesOn: (n) => `${n} ${f(n, "active", "actives")}`,
  tags: "Amis à identifier",
  tagsTitle: "Un commentaire compte seulement s’il identifie au moins ce nombre d’autres comptes.",
  word: "Mot obligatoire",
  wordTitle: "Seuls les commentaires contenant ce mot ou ce hashtag comptent. Majuscules et accents sont ignorés.",
  wordPlaceholder: "ex. #concours",
  perPerson: "Chances par personne",
  perPersonTitle: "Une chance par compte, ou davantage pour qui a commenté plusieurs fois.",
  everyComment: "Une par commentaire",
  botsRule: "Écarter les robots probables",
  botsRuleHint: "Noms finissant par 6 chiffres ou plus, comme user84736251",
  onlyList: "Doit aussi figurer sur cette liste",
  onlyListHint: "Par exemple, les comptes qui ont partagé votre story. Vide : pas de règle.",
  onlyListPh: "Un compte par ligne",
  linkTitle: "Cet outil n’ouvre pas les liens.",
  linkText: "Il lit ce que vous collez : il n’a jamais besoin d’accéder à votre compte.",
  linkHow: {
    x: "Sur X : ouvrez votre publication sur x.com depuis un ordinateur, affichez ses réponses ou ses reposts, sélectionnez tout (Ctrl+A), copiez et collez ici. Pour une longue liste, faites défiler et collez de nouveau.",
    instagram: "Sur Instagram : utilisez le favori « Commentaires Instagram » sous la roue. Déconnecté, vous pouvez aussi sélectionner la page de la publication (Ctrl+A), la copier et la coller ici.",
    tiktok: "Sur TikTok : ouvrez la vidéo sur tiktok.com depuis un ordinateur et copiez les noms des comptes qui ont commenté, un par ligne.",
    youtube: "Sur YouTube : ouvrez la vidéo sur youtube.com depuis un ordinateur, faites défiler jusqu’au chargement des commentaires, sélectionnez la page (Ctrl+A), copiez et collez ici.",
    facebook: "Sur Facebook : ouvrez la publication, affichez « Tous les commentaires » et copiez les noms des personnes qui ont commenté, un par ligne.",
    discord: "Sur Discord : ouvrez les réactions du message, les membres du rôle ou le salon du concours, et copiez les pseudos, un par ligne.",
    twitch: "Sur Twitch : collez les pseudos du chat, de la liste de votre bot ou de la file des points de chaîne, un par ligne.",
    reddit: "Sur Reddit : ouvrez le fil, dépliez toutes les réponses et copiez les pseudos des commentateurs, un par ligne.",
    linkedin: "Sur LinkedIn : ouvrez la publication, chargez tous les commentaires et copiez les noms des personnes qui ont commenté, un par ligne.",
    snapchat: "Sur Snapchat : collez les noms des personnes qui ont répondu à votre story, un par ligne.",
    sweepstakes: "Collez plutôt vos participants : un par ligne, ou une colonne copiée depuis votre tableur.",
    other: "Copiez les noms ou les commentaires de cette page et collez-les ici, un par ligne.",
  },
  close: "Fermer",
  step1: {
    x: "Copiez les réponses ou les reposts de votre publication sur x.com, puis collez-les dans la liste.",
    instagram: "Collez les commentaires de votre publication, ou récupérez-les tous avec le favori sous la roue.",
    tiktok: "Copiez les noms des comptes qui ont commenté votre vidéo sur tiktok.com, puis collez-les dans la liste.",
    youtube: "Copiez les commentaires de votre vidéo sur youtube.com, puis collez-les tels quels dans la liste.",
    facebook: "Copiez les noms des personnes qui ont commenté votre publication, puis collez-les dans la liste.",
    discord: "Copiez les pseudos des réactions, du rôle ou du salon, puis collez-les dans la liste.",
    twitch: "Collez les pseudos de votre chat, de la file des points de chaîne ou de vos abonnés.",
    reddit: "Copiez les pseudos des commentateurs de votre fil, puis collez-les dans la liste.",
    linkedin: "Copiez les noms des personnes qui ont commenté votre publication, puis collez-les dans la liste.",
    snapchat: "Collez les noms des personnes qui ont répondu à votre story.",
    sweepstakes: "Collez vos participants : un par ligne, ou une colonne de votre tableur.",
  },
  step2: "Vérifiez le compte : doublons et robots probables sont mis de côté, et vous voyez pourquoi.",
  step2Plain: "Vérifiez le compte : les doublons sont fusionnés, et vous voyez combien.",
  step3: "Lancez. Les gagnants et leurs suppléants s’affichent ici.",
  results: "Résultats",
  winner: "Gagnant",
  winnersN: (n) => `${n} gagnants`,
  noWinner: "Plus de gagnant",
  drawN: (n) => `Tirage ${n}`,
  disqualify: "Disqualifier",
  dqToBackup: (name) => `Disqualifier ${name} : le suppléant suivant prend sa place`,
  dqRedraw: (name) => `Disqualifier ${name} et tirer un remplaçant`,
  backups: "Suppléants, dans l’ordre",
  backupUsed: "promu",
  replaces: (name) => `Remplace ${name}`,
  backupK: (k) => `suppléant ${k}`,
  noneLeft: (name) => `${name} est disqualifié. Plus aucune participation ne peut le remplacer.`,
  live: (names) => `${names.length > 1 ? "Gagnants" : "Gagnant"} : ${names.join(", ")}`,
  liveReplace: (i, o) => `${i} remplace ${o}.`,
  earlier: "Tirages précédents",
  stampDrawn: (when) => `Tiré le ${when}`,
  stampOnWheel: (n) => `${n} sur la roue`,
  stampFrom: (what) => `sur ${what}`,
  stampExample: "la liste d’exemple",
  stampReplaced: (t, o, i, how) => `${t} : ${o} disqualifié → ${i}, ${how}`,
  fromBackup: (k) => `suppléant ${k}`,
  fromRedraw: (n) => `tiré parmi ${f(n, "la participation restante", `les ${n} participations restantes`)}`,
  stampRng: "Tiré dans ce navigateur avec crypto.getRandomValues() ; la liste n’a été envoyée nulle part.",
  copy: "Copier l’annonce",
  copyShort: "Copier",
  copied: "Copié",
  copyFail: "Copie impossible",
  copyTitle: "Copier un message d’annonce qui nomme les gagnants et les suppléants",
  csvTitle: "Télécharger les résultats (.csv)",
  clear: "Effacer",
  clearTitle: "Effacer les résultats",
  cleared: "Résultats effacés.",
  preview: "Voir l’annonce",
  announce: (w, b, n) => [
    w.length > 1 ? `Félicitations à nos gagnants : ${w.join(", ")} !` : `Félicitations ${w[0]}, vous remportez notre concours !`,
    "Surveillez vos messages.",
    ...(b.length ? [`Suppléants, dans l’ordre : ${b.join(", ")}.`] : []),
    ...(n > 0 ? [`Tirage au sort parmi ${n} ${f(n, "participation", "participations")} sur realwheelpicker.com.`] : ["Tirage au sort sur realwheelpicker.com."]),
  ].join("\n"),
  csvHead: ["Tirage", "Date", "Heure", "Compte", "Commentaire", "Rôle", "Note", "Participations sur la roue"],
  csvWinner: "gagnant",
  csvBackup: (k) => `suppléant ${k}`,
  csvReplacement: "remplaçant",
  csvOut: "disqualifié",
  csvReplaces: (name) => `remplace ${name}`,
  csvExample: "liste d’exemple",
  trust: "Sans connexion, rien n’est envoyé : la liste reste dans ce navigateur, et le tirage utilise son générateur aléatoire cryptographique.",
  trustLink: "Comment ça marche",
  trustHref: null,
  officialAsk: "Besoin d’un tirage que vos abonnés peuvent vérifier ?",
  officialGo: "Passez au tirage officiel",
  officialHint: "La même liste, une empreinte montrée avant le lancer et un lien de certificat que chacun peut vérifier. Une page de preuve publique, qui enregistre le tirage sur realwheelpicker.com, y est facultative.",
};

export const giveawayWords = (lang?: string): GiveawayWords => ((lang ?? "en").split("-")[0].toLowerCase() === "fr" ? FR : EN);
