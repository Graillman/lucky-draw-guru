// Small pictures of the tools, for the "More tools" menu. Each one is the
// object the tool is about, drawn in the paints of the wheel: a wheel, a name
// tag, a pie of unequal shares, a coin, a signpost, a die, a gift…

export type ToolIconName =
  | "wheel" | "names" | "weighted" | "yesno" | "coin" | "decision" | "number"
  | "giveaway" | "classroom" | "truth" | "party" | "bottle" | "presentation" | "fantasy" | "santa"
  | "teams" | "order" | "elimination";

const P = {
  red: "#e0452f", gold: "#f4b72f", blue: "#2d5cc8", rose: "#f28c9b", jade: "#178f66",
  orange: "#f08a2a", violet: "#5b47a8", sky: "#7cc4d6", ink: "#24212b", cream: "#fffdf8", brass: "#e3bb5c",
};

// Tile colour behind each picture (a pale wash of its main paint).
const TILE: Record<ToolIconName, string> = {
  wheel: "#fde9e5", names: "#fde9e5", weighted: "#e7edfb", yesno: "#e3f3ec", coin: "#fdf3dc",
  decision: "#e7edfb", number: "#efecf8", giveaway: "#fdf3dc", classroom: "#fde9e5", truth: "#fdebef",
  party: "#fdf3dc", bottle: "#e3f3ec", presentation: "#e7edfb", fantasy: "#efecf8", santa: "#e3f3ec",
  teams: "#e7edfb", order: "#fdf3dc", elimination: "#fde9e5",
};

export function Glyph({ name }: { name: ToolIconName }) {
  switch (name) {
    case "wheel":
      return (
        <>
          <path d="M12 12V3.5A8.5 8.5 0 0 1 20.5 12Z" fill={P.red} />
          <path d="M12 12h8.5A8.5 8.5 0 0 1 12 20.5Z" fill={P.gold} />
          <path d="M12 12v8.5A8.5 8.5 0 0 1 3.5 12Z" fill={P.blue} />
          <path d="M12 12H3.5A8.5 8.5 0 0 1 12 3.5Z" fill={P.jade} />
          <circle cx="12" cy="12" r="8.5" fill="none" stroke={P.ink} strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.4" fill={P.cream} stroke={P.ink} strokeWidth="1" />
        </>
      );
    case "names":
      return (
        <>
          <rect x="3" y="5.5" width="18" height="13" rx="2.2" fill={P.cream} stroke={P.ink} strokeWidth="1.2" />
          <path d="M3 7.7A2.2 2.2 0 0 1 5.2 5.5h13.6A2.2 2.2 0 0 1 21 7.7V10H3Z" fill={P.red} />
          <path d="M6.5 14.4c1.2-1.3 2.2.9 3.4-.2s1.9-1.6 3.1-.1 2.2.4 4.5-.3" fill="none" stroke={P.ink} strokeWidth="1.3" strokeLinecap="round" />
        </>
      );
    case "weighted":
      return (
        <>
          <path d="M12 12V3.5A8.5 8.5 0 1 1 4.3 15.6Z" fill={P.blue} />
          <path d="M12 12 4.3 15.6A8.5 8.5 0 0 1 6.5 5.5Z" fill={P.gold} />
          <path d="M12 12 6.5 5.5A8.5 8.5 0 0 1 12 3.5Z" fill={P.red} />
          <circle cx="12" cy="12" r="8.5" fill="none" stroke={P.ink} strokeWidth="1.4" />
        </>
      );
    case "yesno":
      return (
        <>
          <path d="M12 3.5a8.5 8.5 0 0 0 0 17Z" fill={P.jade} />
          <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill={P.red} />
          <path d="m5.6 12.2 1.8 1.8 3-3.4" fill="none" stroke={P.cream} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m14.2 10.2 3.2 3.2m0-3.2-3.2 3.2" fill="none" stroke={P.cream} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "coin":
      return (
        <>
          <ellipse cx="12" cy="13.2" rx="8" ry="7.6" fill="#b8861b" />
          <circle cx="12" cy="11.6" r="7.8" fill={P.gold} stroke="#b8861b" strokeWidth="1" />
          <circle cx="12" cy="11.6" r="5.2" fill="none" stroke="#b8861b" strokeWidth="1" />
          <path d="M12 8.6v6" stroke="#9c6f10" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "decision":
      return (
        <>
          <path d="M12 3v18" stroke={P.ink} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12.6 5.2h6.2l2 2.1-2 2.1h-6.2Z" fill={P.blue} />
          <path d="M11.4 11.2H5.2l-2 2.1 2 2.1h6.2Z" fill={P.red} />
        </>
      );
    case "number":
      return (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3.4" fill={P.cream} stroke={P.ink} strokeWidth="1.4" />
          <circle cx="8.4" cy="8.4" r="1.5" fill={P.violet} />
          <circle cx="12" cy="12" r="1.5" fill={P.violet} />
          <circle cx="15.6" cy="15.6" r="1.5" fill={P.violet} />
        </>
      );
    case "giveaway":
      return (
        <>
          <rect x="4" y="9.5" width="16" height="10.5" rx="1.6" fill={P.gold} />
          <rect x="3" y="7.5" width="18" height="3.6" rx="1.2" fill="#e8a91d" />
          <path d="M10.6 7.5h2.8V20h-2.8Z" fill={P.red} />
          <path d="M12 7.4c-1.6-3.6-5.6-3-4.3-.6.6 1 2.4.9 4.3.6Zm0 0c1.6-3.6 5.6-3 4.3-.6-.6 1-2.4.9-4.3.6Z" fill={P.red} />
        </>
      );
    case "classroom":
      return (
        <>
          <path d="M12 8.3c-2.3-1.5-6.6-.8-6.6 4 0 4.3 3 7.7 5.1 7.7.8 0 1-.4 1.5-.4s.7.4 1.5.4c2.1 0 5.1-3.4 5.1-7.7 0-4.8-4.3-5.5-6.6-4Z" fill={P.red} />
          <path d="M12 8.2c0-1.6.4-3.1 1.6-4.2" fill="none" stroke="#6b4b2a" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M13 6.2c1.2-1.8 3.4-2 4.6-1.4-.7 1.6-2.7 2.2-4.6 1.4Z" fill={P.jade} />
        </>
      );
    case "truth":
      return (
        <>
          <path d="M3.5 6.6a2.6 2.6 0 0 1 2.6-2.6h7.8a2.6 2.6 0 0 1 2.6 2.6v4.2a2.6 2.6 0 0 1-2.6 2.6H8.4l-3 2.6v-2.7a2.6 2.6 0 0 1-1.9-2.5Z" fill={P.rose} />
          <path d="M20.5 11.6a2.4 2.4 0 0 0-2.4-2.4h-.6v1.6a3.6 3.6 0 0 1-3.6 3.6H10v.7a2.4 2.4 0 0 0 2.4 2.4h4.3l2.8 2.3v-2.5a2.4 2.4 0 0 0 1-1.9Z" fill={P.violet} />
          <circle cx="10" cy="8.7" r="1.1" fill={P.ink} />
        </>
      );
    case "santa":
      // a red hat with its cream band and bobble
      return (
        <>
          <path d="M5.2 16.6C6 9.6 11.6 5 17.4 6.3C15.5 8.2 16.5 12.5 18.3 16.6Z" fill={P.red} />
          <rect x="3.6" y="15.6" width="16.4" height="4" rx="2" fill={P.cream} stroke="#d9cdb4" strokeWidth="0.7" />
          <circle cx="18.3" cy="6.2" r="2.1" fill={P.cream} stroke="#d9cdb4" strokeWidth="0.7" />
        </>
      );
    case "party":
      return (
        <>
          <path d="m4 20 3.4-10.6 7.2 7.2Z" fill={P.gold} stroke="#b8861b" strokeWidth="0.8" strokeLinejoin="round" />
          <circle cx="15.5" cy="5.5" r="1.4" fill={P.rose} />
          <circle cx="19" cy="10" r="1.2" fill={P.blue} />
          <circle cx="11.5" cy="4" r="1" fill={P.jade} />
          <path d="M13.2 9.8c1.6-1.9 3.4-2.3 5.6-1.6" fill="none" stroke={P.red} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    case "bottle":
      return (
        <g transform="rotate(35 12 12)">
          <path d="M10.6 3h2.8v3.6c1.9.9 3 2.4 3 4.5V19a2 2 0 0 1-2 2h-4.8a2 2 0 0 1-2-2v-7.9c0-2.1 1.1-3.6 3-4.5Z" fill={P.jade} />
          <rect x="10.4" y="2.2" width="3.2" height="2" rx="0.6" fill={P.ink} />
          <path d="M9.6 12.6h4.8v4H9.6Z" fill={P.cream} />
        </g>
      );
    case "presentation":
      return (
        <>
          <rect x="3" y="4" width="18" height="12" rx="1.8" fill={P.cream} stroke={P.ink} strokeWidth="1.4" />
          <path d="M12 10V6.6A3.4 3.4 0 0 1 15.4 10Z" fill={P.red} />
          <path d="M12 10h3.4A3.4 3.4 0 0 1 12 13.4Z" fill={P.gold} />
          <path d="M12 10v3.4A3.4 3.4 0 0 1 8.6 10Z" fill={P.blue} />
          <path d="M12 10H8.6A3.4 3.4 0 0 1 12 6.6Z" fill={P.jade} />
          <path d="M12 16v3.4M8.5 20h7" stroke={P.ink} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    case "teams":
      // two team sheets, each with its coloured band
      return (
        <>
          <rect x="2.5" y="5.5" width="8.6" height="13" rx="1.7" fill={P.cream} stroke={P.ink} strokeWidth="1.1" />
          <path d="M2.5 7.2a1.7 1.7 0 0 1 1.7-1.7h5.2a1.7 1.7 0 0 1 1.7 1.7v2.1H2.5Z" fill={P.red} />
          <path d="M4.6 12.3h4.4M4.6 15h3" stroke={P.ink} strokeWidth="1.2" strokeLinecap="round" />
          <rect x="12.9" y="5.5" width="8.6" height="13" rx="1.7" fill={P.cream} stroke={P.ink} strokeWidth="1.1" />
          <path d="M12.9 7.2a1.7 1.7 0 0 1 1.7-1.7h5.2a1.7 1.7 0 0 1 1.7 1.7v2.1h-8.6Z" fill={P.blue} />
          <path d="M15 12.3h4.4M15 15h3" stroke={P.ink} strokeWidth="1.2" strokeLinecap="round" />
        </>
      );
    case "elimination":
      // a wheel that has lost a slice: the one that was drawn, lifted out
      return (
        <>
          <path d="M12.6 12.6V4.1a8.5 8.5 0 0 1 8.5 8.5Z" fill={P.red} />
          <path d="M12.6 12.6h8.5a8.5 8.5 0 0 1-8.5 8.5Z" fill={P.gold} />
          <path d="M12.6 12.6v8.5a8.5 8.5 0 0 1-8.5-8.5Z" fill={P.blue} />
          <path d="M4.1 12.6h8.5V4.1a8.5 8.5 0 0 1 8.5 8.5 8.5 8.5 0 0 1-17 0Z" fill="none" stroke={P.ink} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M10.3 10.3H2.6a7.7 7.7 0 0 1 7.7-7.7Z" fill={P.cream} stroke={P.ink} strokeWidth="1" strokeDasharray="1.7 1.5" strokeLinejoin="round" />
        </>
      );
    case "order":
      // a numbered running order: three ranks, three lines
      return (
        <>
          <circle cx="6" cy="6.2" r="2.5" fill={P.red} />
          <circle cx="6" cy="12" r="2.5" fill={P.blue} />
          <circle cx="6" cy="17.8" r="2.5" fill={P.gold} />
          <path d="M11.2 6.2h9M11.2 12h9M11.2 17.8h6" stroke={P.ink} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "fantasy":
      return (
        <>
          <path d="m12 3 4.6 5.4L12 21l-4.6-12.6Z" fill={P.violet} />
          <path d="m12 3 4.6 5.4H7.4Z" fill="#8d7ad6" />
          <path d="M12 8.4 12 21" stroke="#3d2f80" strokeWidth="0.9" />
          <path d="M19 3.5v3M17.5 5h3M5 15v2.4M3.8 16.2h2.4" stroke={P.brass} strokeWidth="1.3" strokeLinecap="round" />
        </>
      );
  }
}

export function ToolIcon({ name }: { name: ToolIconName }) {
  return (
    <span className="tool-icon" style={{ background: TILE[name] }} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20" focusable="false">
        <Glyph name={name} />
      </svg>
    </span>
  );
}
