interface Participant {
  pseudo: string;
  weight: number;
}

export const buildShareURL = (participants: Participant[], drawTitle?: string): string => {
  try {
    const params = new URLSearchParams();
    params.set("entries", participants.map((p) => p.pseudo).join(","));
    if (drawTitle) params.set("title", drawTitle);
    // Fragment, not query string: what follows "#" is never sent to a server
    // (no access logs, no Referer header), so the names stay in the link.
    return `${window.location.origin}${window.location.pathname}#${params.toString()}`;
  } catch {
    return window.location.href;
  }
};

export const readShareURLConfig = (): { items: Participant[]; title?: string } | null => {
  try {
    // New links carry the wheel in the fragment; links created before that
    // (query string) keep working.
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const params = hashParams.get("entries") ? hashParams : new URLSearchParams(window.location.search);
    const entries = params.get("entries");
    if (!entries) return null;
    const items = entries
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((pseudo) => ({ pseudo, weight: 1 }));
    const title = params.get("title") || undefined;
    return { items, title };
  } catch {
    return null;
  }
};
