import { useState, type FormEvent } from "react";
import { supabaseEnabled, insertRow } from "@/lib/supabase";

// Visitor comments, shown in the footer of every page (on the home, `fold`: one
// line that opens, with fields of 16 px, their outline at 3:1 and targets of 44 px).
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
  ja: {
    title: "ご意見、アイデア、不具合はありますか？",
    sub: "1〜2行で教えてください。すべてのメッセージに目を通しています。",
    message: "メッセージ",
    name: "お名前（任意）",
    rating: "評価（任意）",
    stars: (n: number) => `5段階中${n}`,
    consent: "このコメントをサイトに掲載してもかまいません",
    send: "送信",
    sending: "送信中…",
    done: "ありがとうございます。メッセージを受け取りました。",
    again: "もう1通書く",
    error: "送信できませんでした。少し時間をおいてもう一度お試しください。",
    short: "もう少し詳しく書いてください。",
  },
  ko: {
    title: "의견, 아이디어, 버그가 있나요?",
    sub: "한두 줄로 알려 주세요. 모든 메시지를 읽습니다.",
    message: "메시지",
    name: "이름 (선택)",
    rating: "평점 (선택)",
    stars: (n: number) => `5점 만점에 ${n}점`,
    consent: "제 의견을 사이트에 게시해도 됩니다",
    send: "보내기",
    sending: "보내는 중…",
    done: "감사합니다. 메시지가 잘 도착했습니다.",
    again: "하나 더 쓰기",
    error: "메시지를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
    short: "몇 단어 이상 적어 주세요.",
  },
  zh: {
    title: "有意见、想法，或发现了问题？",
    sub: "用一两句话告诉我们。每条消息我们都会阅读。",
    message: "你的留言",
    name: "名字（选填）",
    rating: "你的评分（选填）",
    stars: (n: number) => `${n} 分（满分 5 分）`,
    consent: "可以在网站上展示我的留言",
    send: "发送",
    sending: "发送中…",
    done: "谢谢！你的消息已送达。",
    again: "再写一条",
    error: "消息没有发出去，请稍后再试。",
    short: "请至少写几个字。",
  },
  ru: {
    title: "Отзыв, идея, ошибка?",
    sub: "Напишите нам в одной-двух строках. Мы читаем каждое сообщение.",
    message: "Ваше сообщение",
    name: "Имя (необязательно)",
    rating: "Ваша оценка (необязательно)",
    stars: (n: number) => `${n} из 5`,
    consent: "Можно показать мой отзыв на сайте",
    send: "Отправить",
    sending: "Отправка…",
    done: "Спасибо! Ваше сообщение получено.",
    again: "Написать ещё одно",
    error: "Сообщение не отправилось. Попробуйте ещё раз чуть позже.",
    short: "Напишите хотя бы несколько слов.",
  },
  pl: {
    title: "Uwaga, pomysł, błąd?",
    sub: "Napisz nam w jednym, dwóch zdaniach. Czytamy każdą wiadomość.",
    message: "Twoja wiadomość",
    name: "Imię (opcjonalnie)",
    rating: "Twoja ocena (opcjonalnie)",
    stars: (n: number) => `${n} na 5`,
    consent: "Możecie pokazać mój komentarz na stronie",
    send: "Wyślij",
    sending: "Wysyłanie…",
    done: "Dziękujemy! Twoja wiadomość dotarła.",
    again: "Napisz kolejną",
    error: "Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę.",
    short: "Napisz przynajmniej kilka słów.",
  },
  tr: {
    title: "Bir yorum, bir fikir ya da bir hata mı var?",
    sub: "Bir iki satırla anlat. Her mesajı okuyoruz.",
    message: "Mesajın",
    name: "Adın (isteğe bağlı)",
    rating: "Puanın (isteğe bağlı)",
    stars: (n: number) => `5 üzerinden ${n}`,
    consent: "Yorumum sitede gösterilebilir",
    send: "Gönder",
    sending: "Gönderiliyor…",
    done: "Teşekkürler! Mesajın bize ulaştı.",
    again: "Bir tane daha yaz",
    error: "Mesaj gönderilemedi. Birazdan tekrar dene.",
    short: "En az birkaç kelime yaz.",
  },
  nl: {
    title: "Een opmerking, een idee, een fout?",
    sub: "Vertel het ons in een paar regels. We lezen elk bericht.",
    message: "Je bericht",
    name: "Voornaam (optioneel)",
    rating: "Je beoordeling (optioneel)",
    stars: (n: number) => `${n} van de 5`,
    consent: "Jullie mogen mijn reactie op de site tonen",
    send: "Versturen",
    sending: "Bezig met versturen…",
    done: "Bedankt! Je bericht is aangekomen.",
    again: "Nog een schrijven",
    error: "Het bericht is niet verstuurd. Probeer het zo meteen opnieuw.",
    short: "Schrijf minstens een paar woorden.",
  },
  id: {
    title: "Punya komentar, ide, atau menemukan bug?",
    sub: "Ceritakan dalam satu atau dua kalimat. Setiap pesan kami baca.",
    message: "Pesanmu",
    name: "Nama depan (opsional)",
    rating: "Nilaimu (opsional)",
    stars: (n: number) => `${n} dari 5`,
    consent: "Komentarku boleh ditampilkan di situs",
    send: "Kirim",
    sending: "Mengirim…",
    done: "Terima kasih. Pesanmu sudah sampai.",
    again: "Tulis pesan lain",
    error: "Pesan gagal terkirim. Coba lagi sebentar lagi.",
    short: "Tulis setidaknya beberapa kata.",
  },
  vi: {
    title: "Bạn có nhận xét, ý tưởng hay gặp lỗi?",
    sub: "Hãy cho chúng tôi biết trong một hai dòng. Mọi tin nhắn đều được đọc.",
    message: "Tin nhắn của bạn",
    name: "Tên (không bắt buộc)",
    rating: "Đánh giá của bạn (không bắt buộc)",
    stars: (n: number) => `${n} trên 5`,
    consent: "Có thể hiển thị nhận xét của tôi trên trang",
    send: "Gửi",
    sending: "Đang gửi…",
    done: "Cảm ơn bạn. Tin nhắn đã được gửi đến.",
    again: "Viết thêm tin khác",
    error: "Tin nhắn chưa gửi được. Hãy thử lại sau giây lát.",
    short: "Hãy viết ít nhất vài từ.",
  },
  ar: {
    title: "تعليق، فكرة، أو خطأ؟",
    sub: "أخبرنا في سطر أو سطرين. نقرأ كل رسالة.",
    message: "رسالتك",
    name: "الاسم الأول (اختياري)",
    rating: "تقييمك (اختياري)",
    stars: (n: number) => `${n} من 5`,
    consent: "يمكنكم عرض تعليقي على الموقع",
    send: "إرسال",
    sending: "جارٍ الإرسال…",
    done: "شكرًا لك. وصلت رسالتك.",
    again: "اكتب رسالة أخرى",
    error: "لم تُرسَل الرسالة. حاول مرة أخرى بعد قليل.",
    short: "اكتب بضع كلمات على الأقل.",
  },
  th: {
    title: "มีความเห็น ไอเดีย หรือเจอข้อผิดพลาดไหม",
    sub: "บอกเราสั้นๆ สักหนึ่งหรือสองบรรทัด เราอ่านทุกข้อความ",
    message: "ข้อความของคุณ",
    name: "ชื่อ (ไม่บังคับ)",
    rating: "คะแนนของคุณ (ไม่บังคับ)",
    stars: (n: number) => `${n} จาก 5`,
    consent: "แสดงความเห็นของฉันบนเว็บไซต์ได้",
    send: "ส่ง",
    sending: "กำลังส่ง…",
    done: "ขอบคุณ ข้อความของคุณส่งถึงแล้ว",
    again: "เขียนอีกข้อความ",
    error: "ส่งข้อความไม่สำเร็จ ลองใหม่อีกครั้งในอีกสักครู่",
    short: "เขียนอย่างน้อยสองสามคำ",
  },
  hi: {
    title: "कोई राय, सुझाव या गड़बड़ी?",
    sub: "एक-दो पंक्तियों में बताइए। हम हर संदेश पढ़ते हैं।",
    message: "आपका संदेश",
    name: "नाम (वैकल्पिक)",
    rating: "आपकी रेटिंग (वैकल्पिक)",
    stars: (n: number) => `5 में से ${n}`,
    consent: "मेरी टिप्पणी साइट पर दिखाई जा सकती है",
    send: "भेजें",
    sending: "भेजा जा रहा है…",
    done: "धन्यवाद। आपका संदेश पहुँच गया है।",
    again: "एक और लिखें",
    error: "संदेश नहीं भेजा जा सका। थोड़ी देर में फिर कोशिश करें।",
    short: "कम से कम कुछ शब्द लिखें।",
  },
  uk: {
    title: "Відгук, ідея, помилка?",
    sub: "Напишіть нам у рядок чи два. Ми читаємо кожне повідомлення.",
    message: "Ваше повідомлення",
    name: "Ім’я (необов’язково)",
    rating: "Ваша оцінка (необов’язково)",
    stars: (n: number) => `${n} з 5`,
    consent: "Мій відгук можна показати на сайті",
    send: "Надіслати",
    sending: "Надсилання…",
    done: "Дякуємо! Ваше повідомлення отримано.",
    again: "Написати ще одне",
    error: "Повідомлення не надіслалося. Спробуйте ще раз за мить.",
    short: "Напишіть хоча б кілька слів.",
  },
  sv: {
    title: "En kommentar, en idé, en bugg?",
    sub: "Berätta på en rad eller två. Vi läser varje meddelande.",
    message: "Ditt meddelande",
    name: "Förnamn (valfritt)",
    rating: "Ditt betyg (valfritt)",
    stars: (n: number) => `${n} av 5`,
    consent: "Ni får visa min kommentar på webbplatsen",
    send: "Skicka",
    sending: "Skickar…",
    done: "Tack! Ditt meddelande har kommit fram.",
    again: "Skriv ett till",
    error: "Meddelandet gick inte iväg. Försök igen om en stund.",
    short: "Skriv åtminstone några ord.",
  },
  cs: {
    title: "Názor, nápad, chyba?",
    sub: "Napište nám to na řádek nebo dva. Čteme každou zprávu.",
    message: "Vaše zpráva",
    name: "Jméno (nepovinné)",
    rating: "Vaše hodnocení (nepovinné)",
    stars: (n: number) => `${n} z 5`,
    consent: "Můj komentář smíte zveřejnit na webu",
    send: "Odeslat",
    sending: "Odesílání…",
    done: "Děkujeme. Vaše zpráva dorazila.",
    again: "Napsat další",
    error: "Zprávu se nepodařilo odeslat. Zkuste to za chvíli znovu.",
    short: "Napište aspoň pár slov.",
  },
  ro: {
    title: "Un comentariu, o idee, o eroare?",
    sub: "Spune-ne într-un rând sau două. Citim fiecare mesaj.",
    message: "Mesajul tău",
    name: "Prenume (opțional)",
    rating: "Nota ta (opțional)",
    stars: (n: number) => `${n} din 5`,
    consent: "Puteți afișa comentariul meu pe site",
    send: "Trimite",
    sending: "Se trimite…",
    done: "Mulțumim! Mesajul tău a ajuns.",
    again: "Scrie încă unul",
    error: "Mesajul nu a plecat. Încearcă din nou peste câteva clipe.",
    short: "Scrie măcar câteva cuvinte.",
  },
};

type Status = "idle" | "sending" | "done" | "error" | "short";

const FeedbackBox = ({ lang, fold = false }: { lang: string; fold?: boolean }) => {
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

  const field = fold ? "fb-field" : "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";

  const body = (
    <>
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
            <div className={`flex items-center ${fold ? "fb-stars" : "gap-1"}`} role="group" aria-label={s.rating}>
              <span className={`mr-1 ${fold ? "text-sm" : "text-xs"} text-muted-foreground`}>{s.rating}</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-label={s.stars(n)} aria-pressed={rating === n} onClick={() => setRating(rating === n ? 0 : n)} className={`text-xl leading-none ${n <= rating ? "text-yellow-500" : "text-muted-foreground"}`}>★</button>
              ))}
            </div>
          </div>
          <input type="text" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <label className={`flex gap-2 text-muted-foreground ${fold ? "fb-consent items-center text-sm" : "items-start text-xs"}`}>
            <input id="feedback-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className={fold ? undefined : "mt-0.5"} />
            <span>{s.consent}</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={status === "sending"} className={`rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60${fold ? " fb-send" : ""}`}>
              {status === "sending" ? s.sending : s.send}
            </button>
            {status === "error" && <p className="text-sm text-red-600" role="alert">{s.error}</p>}
            {status === "short" && <p className="text-sm text-muted-foreground" role="alert">{s.short}</p>}
          </div>
        </form>
      )}
    </>
  );

  return fold ? (
    <details className="fb-fold">
      <summary><span id="feedback-title">{s.title}</span></summary>
      <div className="fb-body">{body}</div>
    </details>
  ) : (
    <section aria-labelledby="feedback-title" className="mb-10 rounded-xl border border-border bg-card p-5">
      <h4 id="feedback-title" className="font-semibold text-foreground">{s.title}</h4>
      {body}
    </section>
  );
};

export default FeedbackBox;
