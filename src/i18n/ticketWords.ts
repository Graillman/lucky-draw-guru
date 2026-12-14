// The words and the date format of the stub of a result ticket (the winner's
// ticket, components/WinnerResult.tsx) in the six languages that write their
// own; the other languages take theirs from i18n/extra. The image cards of
// the yes or no wheel and of the coin print their stub with them too, and
// their "Copy image" says COPY_FAIL's label when the clipboard refuses.

export interface TicketText { date: string; time: string; entries: string; backups: string; locale: string }

export const TICKET_TEXT: Record<string, TicketText> = {
  en: { date: "Date", time: "Time", entries: "Entries", backups: "Backups, in order", locale: "en-US" },
  fr: { date: "Date", time: "Heure", entries: "Entrées", backups: "Suppléants, dans l'ordre", locale: "fr-FR" },
  es: { date: "Fecha", time: "Hora", entries: "Entradas", backups: "Suplentes, por orden", locale: "es-ES" },
  de: { date: "Datum", time: "Uhrzeit", entries: "Einträge", backups: "Nachrücker, der Reihe nach", locale: "de-DE" },
  pt: { date: "Data", time: "Hora", entries: "Entradas", backups: "Suplentes, por ordem", locale: "pt-BR" },
  it: { date: "Data", time: "Ora", entries: "Partecipanti", backups: "Riserve, in ordine", locale: "it-IT" },
};

// Written on the Copy or Share button when the clipboard refuses the text,
// and what to do then (read out, and shown when the pointer rests on it).
// The image cards' "Copy image" says the label too.
export const COPY_FAIL: Record<string, { label: string; hint: string }> = {
  en: { label: "Couldn't copy", hint: "The browser blocked the clipboard: select the names on the ticket and copy them by hand." },
  fr: { label: "Copie impossible", hint: "Le navigateur a bloqué le presse-papiers : sélectionnez les noms sur le ticket et copiez-les à la main." },
  es: { label: "No se pudo copiar", hint: "El navegador bloqueó el portapapeles: selecciona los nombres del ticket y cópialos a mano." },
  de: { label: "Kopieren fehlgeschlagen", hint: "Der Browser hat die Zwischenablage blockiert: Namen auf dem Ticket markieren und von Hand kopieren." },
  pt: { label: "Não foi possível copiar", hint: "O navegador bloqueou a área de transferência: selecione os nomes no bilhete e copie-os manualmente." },
  it: { label: "Copia non riuscita", hint: "Il browser ha bloccato gli appunti: seleziona i nomi sul biglietto e copiali a mano." },
};

/** The date and the time of a result, as the ticket's stub writes them ("14 déc. 2026", "21:16"). */
export function stampText(at: Date, locale: string): { date: string; time: string } {
  return {
    date: at.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }),
    time: at.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
  };
}

/** The two facts of a stub: the date and the time, with their labels. */
export function stampFacts(lang: string, at: Date): { label: string; value: string }[] {
  const t = TICKET_TEXT[lang] ?? TICKET_TEXT.en;
  const s = stampText(at, t.locale);
  return [{ label: t.date, value: s.date }, { label: t.time, value: s.time }];
}
