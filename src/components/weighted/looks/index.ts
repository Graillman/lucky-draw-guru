import type { WheelSkin } from "@/components/SpinningWheel";
import { SOBRE, SOBRE_COLORS } from "./sobre";

// The look of the percentage wheel: the paint of its wheel (here) and the
// colours, borders and grounds of its page (styles/weighted-looks.css, under
// [data-look="…"]). The layout, the words and the behaviour are those of every
// wheel. (Four more looks, drawn in December 2026, wait on the branch da-roue:
// record, stained glass, painted plate, tart.)

export interface PageLook { id: string; skin: WheelSkin; colors: string[] }

/** What the page wears. */
export const LOOK: PageLook = { id: "sobre", skin: SOBRE, colors: SOBRE_COLORS };
