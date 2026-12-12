import { createElement, forwardRef } from "react";
export const clsx = (...a) => a.flat(Infinity).filter(Boolean).map(x => typeof x === "object" ? Object.keys(x).filter(k => x[k]).join(" ") : String(x)).join(" ");
export default clsx;
export const twMerge = (...a) => a.filter(Boolean).join(" ");
const C = (tag) => forwardRef((p, r) => createElement(tag, { ...p, ref: r }));
export const Root = C("div"); export const Track = C("div"); export const Range = C("div"); export const Thumb = C("div");
