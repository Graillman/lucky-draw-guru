import { createElement } from "react";
const el = (tag: string) => ({ children, ...p }: any) => createElement(tag, { className: p.className }, children);
export const Root = el("div"), Track = el("div"), Range = el("div"), Thumb = el("div");
