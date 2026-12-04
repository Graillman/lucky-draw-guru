import { useState, type FormEvent } from "react";
import { supabaseEnabled, insertRow } from "@/lib/supabase";

// Visitor comments, shown in the footer of every page.
// Insert-only: rows go to public.wheel_feedback (see supabase/migrations), which the
// public key can write to but never read. Nothing is displayed publicly from here.

const TEXT = {
  en: {
    title: "A comment, an idea, a bug?",
    sub: "Tell us in a line or two. Every message is read.",
    message: "Your message",
    name: "First name (optional)",
    rating: "Your rating (optional)",
    stars: (n: number) => `${n} out of 5`,
    consent: "You may show my comment on the site",
    send: "Send",
    sending: "Sending…",
    done: "Thank you. Your message has arrived.",
    again: "Write another one",
    error: "The message did not go through. Try again in a moment.",
    short: "Write at least a few words.",
  },
  fr: {
    title: "Un avis, une idée, un bug ?",
    sub: "Dites-le-nous en une ligne ou deux. Chaque message est lu.",
    message: "Votre message",
    name: "Prénom (facultatif)",
    rating: "Votre note (facultative)",
    stars: (n: number) => `${n} sur 5`,
    consent: "Vous pouvez afficher mon commentaire sur le site",
    send: "Envoyer",
    sending: "Envoi…",
    done: "Merci. Votre message est bien arrivé.",
    again: "En écrire un autre",
    error: "Le message n'est pas parti. Réessayez dans un instant.",
    short: "Écrivez au moins quelques mots.",
  },
  es: {
    title: "¿Un comentario, una idea, un error?",
    sub: "Cuéntanoslo en una o dos líneas. Leemos todos los mensajes.",
    message: "Tu mensaje",
    name: "Nombre (opcional)",
    rating: "Tu valoración (opcional)",
    stars: (n: number) => `${n} de 5`,
    consent: "Acepto que mi comentario se muestre en el sitio",
    send: "Enviar",
    sending: "Enviando…",
    done: "Gracias. Hemos recibido tu mensaje.",
    again: "Escribir otro",
    error: "No se pudo enviar el mensaje. Inténtalo de nuevo en un momento.",
    short: "Escribe al menos unas palabras.",
  },
  de: {
    title: "Ein Kommentar, eine Idee, ein Fehler?",
    sub: "Schreib uns in ein, zwei Zeilen. Wir lesen jede Nachricht.",
    message: "Deine Nachricht",
    name: "Vorname (optional)",
    rating: "Deine Bewertung (optional)",
    stars: (n: number) => `${n} von 5`,
    consent: "Mein Kommentar darf auf der Website erscheinen",
    send: "Senden",
    sending: "Wird gesendet…",
    done: "Danke! Deine Nachricht ist angekommen.",
    again: "Noch eine schreiben",
    error: "Die Nachricht wurde nicht gesendet. Versuch es gleich noch einmal.",
    short: "Schreib bitte mindestens ein paar Wörter.",
  },
  pt: {
    title: "Um comentário, uma ideia, um bug?",
    sub: "Conte para nós em uma ou duas linhas. Todas as mensagens são lidas.",
    message: "Sua mensagem",
    name: "Nome (opcional)",
    rating: "Sua nota (opcional)",
    stars: (n: number) => `${n} de 5`,
    consent: "Autorizo a exibição do meu comentário no site",
    send: "Enviar",
    sending: "Enviando…",
    done: "Obrigado! Recebemos sua mensagem.",
    again: "Escrever outra",
    error: "A mensagem não foi enviada. Tente de novo em instantes.",
    short: "Escreva pelo menos algumas palavras.",
  },
  it: {
    title: "Un commento, un'idea, un bug?",
    sub: "Scrivicelo in una o due righe. Leggiamo ogni messaggio.",
    message: "Il tuo messaggio",
    name: "Nome (facoltativo)",
    rating: "Il tuo voto (facoltativo)",
    stars: (n: number) => `${n} su 5`,
    consent: "Acconsento alla pubblicazione del mio commento sul sito",
    send: "Invia",
    sending: "Invio in corso…",
    done: "Grazie! Il tuo messaggio è arrivato.",
    again: "Scrivine un altro",
    error: "Il messaggio non è partito. Riprova tra un momento.",
    short: "Scrivi almeno qualche parola.",
  },
};

type Status = "idle" | "sending" | "done" | "error" | "short";

const FeedbackBox = ({ lang }: { lang: string }) => {
  const s = TEXT[lang as keyof typeof TEXT] ?? TEXT.en;
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  if (!supabaseEnabled) return null;

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    if (trap) { setStatus("done"); return; } // hidden field: only bots fill it
    const text = message.trim();
    if (text.length < 3) { setStatus("short"); return; }
    setStatus("sending");
    const { error } = await insertRow("wheel_feedback", {
      message: text.slice(0, 2000),
      name: name.trim().slice(0, 60) || null,
      rating: rating || null,
      can_publish: consent,
      page: window.location.pathname.slice(0, 200),
      lang: lang.slice(0, 8),
    });
    if (error) { setStatus("error"); return; }
    setMessage(""); setName(""); setRating(0); setConsent(false); setStatus("done");
  };

  const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";

  return (
    <section aria-labelledby="feedback-title" className="mb-10 rounded-xl border border-border bg-card p-5">
      <h4 id="feedback-title" className="font-semibold text-foreground">{s.title}</h4>
      <p className="mt-1 text-sm text-muted-foreground">{s.sub}</p>

      {status === "done" ? (
        <div className="mt-4 flex flex-wrap items-center gap-3" role="status">
          <p className="text-sm font-semibold text-foreground">{s.done}</p>
          <button type="button" onClick={() => setStatus("idle")} className="text-sm text-primary underline">{s.again}</button>
        </div>
      ) : (
        <form onSubmit={send} className="mt-4 space-y-3">
          <label htmlFor="feedback-message" className="sr-only">{s.message}</label>
          <textarea
            id="feedback-message"
            value={message}
            onChange={(e) => { setMessage(e.target.value); if (status !== "idle") setStatus("idle"); }}
            placeholder={s.message}
            rows={3}
            maxLength={2000}
            className={field}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="feedback-name" className="sr-only">{s.name}</label>
            <input id="feedback-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={s.name} maxLength={60} autoComplete="given-name" className={`${field} max-w-xs`} />
            <div className="flex items-center gap-1" role="group" aria-label={s.rating}>
              <span className="mr-1 text-xs text-muted-foreground">{s.rating}</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-label={s.stars(n)} aria-pressed={rating === n} onClick={() => setRating(rating === n ? 0 : n)} className={`text-xl leading-none ${n <= rating ? "text-yellow-500" : "text-muted-foreground"}`}>★</button>
              ))}
            </div>
          </div>
          <input type="text" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input id="feedback-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
            <span>{s.consent}</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={status === "sending"} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {status === "sending" ? s.sending : s.send}
            </button>
            {status === "error" && <p className="text-sm text-red-600" role="alert">{s.error}</p>}
            {status === "short" && <p className="text-sm text-muted-foreground" role="alert">{s.short}</p>}
          </div>
        </form>
      )}
    </section>
  );
};

export default FeedbackBox;
