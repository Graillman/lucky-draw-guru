import type { WheelSkin } from "@/components/SpinningWheel";
import { VITRAIL, VITRAIL_COLORS } from "./vitrail";
import { FAIENCE, FAIENCE_COLORS } from "./faience";
import { VINYLE, VINYLE_COLORS } from "./vinyle";
import { GATEAU, GATEAU_COLORS } from "./gateau";

// The looks of the percentage wheel: the paint of its wheel (here) and the
// colours, borders and grounds of its page (styles/weighted-looks.css, under
// [data-look]). The layout, the words and the behaviour are the same in all.

export type LookId = "vitrail" | "faience" | "vinyle" | "gateau";
export interface PageLook { skin: WheelSkin; colors: string[] }

export const LOOKS: Record<LookId, PageLook> = {
  vitrail: { skin: VITRAIL, colors: VITRAIL_COLORS },
  faience: { skin: FAIENCE, colors: FAIENCE_COLORS },
  vinyle: { skin: VINYLE, colors: VINYLE_COLORS },
  gateau: { skin: GATEAU, colors: GATEAU_COLORS },
};
/** What the page wears. */
export const LOOK: LookId = "vinyle";
export const isLook = (v: string | null | undefined): v is LookId => !!v && Object.hasOwn(LOOKS, v);
