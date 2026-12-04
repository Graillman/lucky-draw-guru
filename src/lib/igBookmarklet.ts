// The "Instagram comments → Real Wheel Picker" bookmark. Instagram leaves the
// commenters' usernames out of a copy made while logged in, so the bookmark
// reads them from the page itself (each comment's permalink /p/<post>/c/<id>/,
// the author's profile link just before it, the @ links inside the comment).
//
// What it does, in order, on the post page the visitor has open:
//  1. opens the Instagram giveaway picker in another tab, at once (a pop-up
//     needs the click, and the click expires while comments load);
//  2. finds the comments (in the post's window when the post is open over the
//     feed), scrolls them and presses "Load more comments" until the
//     count stops growing (at most about 80 seconds), showing the count;
//  3. reads author, tagged accounts and the first 200 characters of each
//     comment (the largest block holding only this comment's link, minus
//     the author, the date and the buttons), and the post's author;
//  4. sends them to the picker tab with postMessage, to realwheelpicker.com
//     only. If that tab is gone, offers to copy them instead.
// It reads nothing else, sends nothing anywhere else and stores nothing.
//
// Kept readable here; the page shows this same text to anyone who wants to
// check it before using the bookmark.

/** What the bookmark says on the Instagram page, and the page it opens. */
interface BookmarkText {
  /** Page of this site that receives the comments. */
  path: string;
  prefix: string;
  open: string;
  loading: string;
  none: string;
  sent: string;
  read: string;
  copy: string;
  copied: string;
  refused: string;
}
const TEXT: Record<"en" | "fr", BookmarkText> = {
  en: {
    path: "/instagram-giveaway-picker",
    prefix: "Real Wheel Picker: ",
    open: "Open your post on instagram.com (the post itself, not the feed), then click this bookmark again.",
    loading: "loading comments… ",
    none: "no comments found. Open the post itself, wait for its comments to show, and click the bookmark again.",
    sent: " comments sent to the wheel, in the other tab.",
    read: " comments read. ",
    copy: "Copy them, then paste in the picker",
    copied: "copied. Paste it in the box on realwheelpicker.com/instagram-giveaway-picker.",
    refused: "copying was refused by the browser. Allow pop-ups for instagram.com and click the bookmark again.",
  },
  fr: {
    path: "/tirage-au-sort-instagram",
    prefix: "Real Wheel Picker\u202F: ",
    open: "Ouvrez votre publication sur instagram.com (la publication elle-même, pas le fil), puis cliquez de nouveau sur ce favori.",
    loading: "chargement des commentaires… ",
    none: "aucun commentaire trouvé. Ouvrez la publication elle-même, attendez que ses commentaires s'affichent, puis cliquez de nouveau sur le favori.",
    sent: " commentaires envoyés à la roue, dans l'autre onglet.",
    read: " commentaires lus. ",
    copy: "Les copier, puis les coller dans l'outil",
    copied: "copié. Collez-le dans la case de realwheelpicker.com/tirage-au-sort-instagram.",
    refused: "la copie a été refusée par le navigateur. Autorisez les fenêtres pop-up pour instagram.com, puis cliquez de nouveau sur le favori.",
  },
};

// A text as a JavaScript string, quotes included.
const q = (text: string) => JSON.stringify(text);

const bookmarkCode = (x: BookmarkText) => `(async()=>{
const O="https://realwheelpicker.com";
const M=location.pathname.match(/\\/(?:p|reel|reels|tv)\\/([\\w-]+)/);
if(!/(^|\\.)instagram\\.com$/.test(location.hostname)||!M){alert(${q(x.open)});return;}
const w=window.open(O+${q(x.path + "#from-instagram")},"rwp-instagram");
let ready=false;
const onMsg=e=>{if(e.origin===O&&e.data&&e.data.rwp==="ready")ready=true;};
addEventListener("message",onMsg);
const W=t=>new Promise(r=>setTimeout(r,t));
const P=a=>((a.getAttribute("href")||"").match(/^\\/([A-Za-z0-9._]{1,30})\\/?$/)||[])[1];
const B=document.createElement("div");
B.style.cssText="position:fixed;z-index:2147483647;top:16px;left:50%;transform:translateX(-50%);max-width:90vw;background:#16161d;color:#fff;font:600 14px/1.45 system-ui,sans-serif;padding:12px 18px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.45);text-align:center";
document.body.appendChild(B);
const S=t=>{B.textContent=${q(x.prefix)}+t;};
const R=()=>[...document.querySelectorAll("[role=dialog]")].find(d=>d.querySelector('a[href*="/c/"]'))||document;
const L=()=>R().querySelectorAll('a[href*="/c/"]');
let n0=-1,still=0;
for(let i=0;i<90&&still<4;i++){
const n=L().length;S(${q(x.loading)}+n);
if(n===n0)still++;else{still=0;n0=n;}
let s=L()[0];
while(s&&!(s.scrollHeight>s.clientHeight+20&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentElement;
if(s)s.scrollTop=s.scrollHeight;
R().querySelectorAll("button,[role=button]").forEach(b=>{const v=b.querySelector("svg[aria-label]");const l=(b.getAttribute("aria-label")||(v?v.getAttribute("aria-label"):"")||"").toLowerCase();if(/comm?ent|kommentar/.test(l)&&/more|plus|autres|más|mais|weitere|mehr|altri|load|charger|cargar|carregar|laden|carica/.test(l))b.click();});
await W(900);
}
const before=(a,b)=>a.compareDocumentPosition(b)&4;
const author=t=>{let n=t.parentElement;for(let d=0;d<10&&n;d++,n=n.parentElement){const p=[...n.querySelectorAll("a[href]")].filter(a=>P(a)&&before(a,t)&&a.textContent.trim().charAt(0)!=="@");if(p.length)return p[p.length-1];}return null;};
let host=null;const seen=new Set(),C=[];
R().querySelectorAll("time").forEach(t=>{
const a=t.closest("a"),h=a?a.getAttribute("href")||"":"",id=(h.match(/\\/c\\/(\\d+)/)||[])[1],u=author(t);
if(!u)return;
if(!id){if(!host)host=P(u);return;}
if(seen.has(id))return;seen.add(id);
let row=a;while(row.parentElement&&row.parentElement.querySelectorAll('a[href*="/c/"]').length===1)row=row.parentElement;
const x=row.cloneNode(true);
x.querySelectorAll("button,[role=button],svg,time,img").forEach(e=>e.remove());
x.querySelectorAll("a[href]").forEach(e=>{if(!P(e)||e.textContent.trim().charAt(0)!=="@")e.remove();});
const m=[...new Set([...x.querySelectorAll("a[href]")].map(P).filter(Boolean).map(v=>v.toLowerCase()))];
C.push([P(u),m,x.textContent.replace(/\\s+/g," ").trim().slice(0,200)]);
});
if(!C.length){S(${q(x.none)});removeEventListener("message",onMsg);setTimeout(()=>B.remove(),8000);return;}
const D={rwp:"ig",v:1,post:M[1],host:host,c:C};
for(let i=0;i<20&&w&&!w.closed&&!ready;i++)await W(500);
removeEventListener("message",onMsg);
if(w&&!w.closed&&ready){w.postMessage(D,O);S(C.length+${q(x.sent)});setTimeout(()=>B.remove(),6000);return;}
S(C.length+${q(x.read)});
const k=document.createElement("button");k.textContent=${q(x.copy)};
k.style.cssText="margin-left:8px;background:#fff;color:#16161d;border:0;border-radius:8px;padding:6px 10px;font:600 13px system-ui,sans-serif;cursor:pointer";
k.onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(D));S(${q(x.copied)});setTimeout(()=>B.remove(),8000);}catch(e){S(${q(x.refused)});}};
B.appendChild(k);
})();`;

/** The bookmark for a page in English or in French: its code as shown on the
 *  page, and the same code as a javascript: link, with line breaks removed. */
export function igBookmarklet(lang: "en" | "fr"): { code: string; href: string } {
  const code = bookmarkCode(TEXT[lang]);
  return { code, href: "javascript:" + encodeURIComponent(code.replace(/\n/g, "")) };
}

export const IG_BOOKMARKLET_CODE = igBookmarklet("en").code;
/** The bookmark itself: the code above as a javascript: link, with line breaks removed. */
export const IG_BOOKMARKLET_HREF = "javascript:" + encodeURIComponent(IG_BOOKMARKLET_CODE.replace(/\n/g, ""));

/** The Instagram comment picker exists in English and in French. */
export const IG_HREFLANG = [
  { hreflang: 'en', href: 'https://realwheelpicker.com/instagram-giveaway-picker' },
  { hreflang: 'fr', href: 'https://realwheelpicker.com/tirage-au-sort-instagram' },
  { hreflang: 'x-default', href: 'https://realwheelpicker.com/instagram-giveaway-picker' },
];
