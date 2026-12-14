// Pastes as the platforms give them, for the giveaway checks (check-giveaway-pages.mjs):
// 30 comments each, with duplicates, comments that tag nobody, bot-like names and the
// host's own replies. Each builder returns { text, expect } where `expect` is worked
// out by hand from the list below, not by the code under test.
//
// The 30 comments (author, text). The host is giftshop_fr.
export const HOST = 'giftshop_fr';
export const COMMENTS = [
  ['alice_m', 'Me please! @bob_k @carol.j'],
  ['bruno', 'Count me in @dan'],
  ['clara', 'Love it @emma @fred @gina'],
  ['david', 'Hope I win'],
  ['emma', 'Yes! @alice_m @bruno'],
  ['fatima', 'Done @kim'],
  ['gabriel', 'wow @lea @max'],
  ['user84736251', 'Me @a1 @b2'],
  ['hannah', 'Please pick me @nina @omar'],
  ['alice_m', 'Again! @zoe'],
  ['ivan', 'In @pia @quinn'],
  ['julia', 'love it'],
  ['kevin', 'Yes @rose @sam @tess'],
  ['giftshop_fr', 'Thanks everyone, good luck!'],
  ['liam', 'yes! @uma'],
  ['mia', 'me @vic @wes'],
  ['noah', 'count me in'],
  ['olivia', 'hello @xan @yara'],
  ['peter', 'hello'],
  ['emily.rose_5551234', 'Win @c3'],
  ['quentin', 'me! @zed @amy'],
  ['rosa', 'Merci'],
  ['bruno', 'one more @dan @emma'],
  ['sami', 'In @ben @cal'],
  ['tara', 'me @dee @eli'],
  ['umar', 'me @fay'],
  ['vera', 'yes @gus @hal'],
  ['will', 'me!'],
  ['xena', 'me @ida @jon'],
  ['emma', 'again @x9'],
];
// By hand: 30 comments; 1 from the host (giftshop_fr); 4 duplicates (alice_m, bruno, emma twice → 3 repeats… see below).
// Repeats: alice_m ×2, bruno ×2, emma ×2 → 3 duplicates.
// Bot-like: user84736251, emily.rose_5551234 → 2 suspected bots.
// Tagging nobody: david, julia, noah, peter, rosa, will (host excluded before) → 6.
// One entry per account, bots out, no tag rule: 30 − 1 host − 2 bots − 3 duplicates = 24 on the wheel.
// With "at least 1 tag": 30 − 1 host − 6 untagged − 2 bots − 3 duplicates = 18 on the wheel.
// With "at least 2 tags": also out: bruno (1st, 1 tag; his 2nd has 2), fatima, alice_m's 2nd (1, a duplicate anyway),
//   liam, umar, emma's 2nd (1, a duplicate anyway) — worked out in check-giveaway-pages.mjs.
export const EXPECT = {
  comments: 30, host: 1, bots: 2, dupes: 3, untagged: 6,
  onWheel: 24, onWheelTag1: 18,
  bots_names: ['user84736251', 'emily.rose_5551234'],
};

/** X: the post page copied with its replies (Ctrl+A, Ctrl+C on x.com), English interface. */
export function xReplies() {
  const out = ['Post', 'See new posts', 'Conversation', 'Gift Shop', '@' + HOST,
    'GIVEAWAY: win a gift card! Repost, follow and reply tagging 2 friends. Ends Dec 20.',
    '12:00 PM · Dec 10, 2026', '·', '12.4K', 'Views', '48', '212', '530', '31'];
  COMMENTS.forEach(([a, t], i) => {
    out.push(a === HOST ? 'Gift Shop' : a.replace(/[._\d]+/g, ' ').trim().replace(/^\w/, (c) => c.toUpperCase()) || a);
    out.push('@' + a, '·', `${(i % 5) + 1}h`);
    out.push(t);
    // counts under some replies only (X shows none when nobody reacted)
    if (i % 3 === 0) out.push(String(i % 4 + 1));
    if (i % 4 === 0) out.push('12');
  });
  out.push('Show more replies', 'Relevant people', 'Gift Shop', '@' + HOST, 'Follow', 'Small shop, big gifts.',
    'What’s happening', 'Who to follow', 'News Daily', '@newsdaily', 'Follow', 'Terms of Service', '|', 'Privacy Policy');
  return out.join('\n');
}

/** X: a second copy, scrolled further, with "Replying to @giftshop_fr" laid out on its own lines. */
export function xRepliesReplyingTo() {
  const out = [];
  COMMENTS.forEach(([a, t]) => {
    out.push(a === HOST ? 'Gift Shop' : a.split(/[._\d]/)[0], '@' + a, '·', 'Dec 11', 'Replying to', '@' + HOST, t);
  });
  return out.join('\n');
}

/** Instagram: the post page copied while logged out, English or French interface. */
export function igCopy(lang = 'en') {
  const like = lang === 'fr' ? 'J’aime' : 'Like';
  const reply = lang === 'fr' ? 'Répondre' : 'Reply';
  const out = [HOST, ' ', lang === 'fr' ? '17 h' : '17h', 'GIVEAWAY: tag 2 friends to win a gift card. Ends Dec 20.'];
  COMMENTS.forEach(([a, t], i) => {
    out.push(a, ' ', lang === 'fr' ? `${(i % 9) + 1} h` : `${(i % 9) + 1}h`, t);
    out.push(i % 4 === 1 ? (lang === 'fr' ? '2 mentions J’aime' : '2 likes') : like, reply);
  });
  return out.join('\n');
}

/** A chat log copied from Twitch with timestamps: "12:03 alice: !enter". */
export function twitchChat() {
  return COMMENTS.map(([a, t], i) => `12:${String(10 + i).padStart(2, '0')} ${a}: ${t}`).join('\n');
}
