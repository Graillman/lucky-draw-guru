import { useId, useState } from "react";

// The form writes the email for you and opens your email app with it: this
// site has no mail server, so nothing leaves your device until you press
// Send there. The address is shown too, for webmail users.
const ADDRESS = "contact@realwheelpicker.com";

const TOPICS = [
  { id: "bug", label: "Something does not work", subject: "Bug" },
  { id: "idea", label: "An idea or a wheel request", subject: "Idea" },
  { id: "press", label: "Press or partnership", subject: "Press / partnership" },
  { id: "other", label: "Something else", subject: "Message" },
] as const;

const ContactFormIsland = () => {
  const uid = useId();
  const [topic, setTopic] = useState<(typeof TOPICS)[number]["id"]>("bug");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = TOPICS.find((x) => x.id === topic) ?? TOPICS[3];
    const page = typeof document !== "undefined" ? document.referrer : "";
    const subject = encodeURIComponent(`[Real Wheel Picker] ${t.subject}${name.trim() ? ` from ${name.trim()}` : ""}`);
    const lines = [message.trim()];
    if (topic === "bug") {
      lines.push("", "—", `Browser: ${navigator.userAgent}`);
      if (page) lines.push(`Page: ${page}`);
    }
    const body = encodeURIComponent(lines.join("\n"));
    window.location.href = `mailto:${ADDRESS}?subject=${subject}&body=${body}`;
    setOpened(true);
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    window.setTimeout(() => setCopied(""), 2500);
  };

  return (
    <form onSubmit={handleSubmit} className="contact-form">
      <fieldset className="contact-topics">
        <legend className="contact-label">What is it about?</legend>
        <div className="contact-topic-row">
          {TOPICS.map((t) => (
            <label key={t.id} className="contact-topic">
              <input
                type="radio"
                name={`${uid}-topic`}
                value={t.id}
                checked={topic === t.id}
                onChange={() => setTopic(t.id)}
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="contact-field">
        <label htmlFor={`${uid}-name`} className="contact-label">
          Your name <span className="contact-optional">(optional)</span>
        </label>
        <input
          id={`${uid}-name`}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          autoComplete="name"
          className="contact-input"
        />
      </div>

      <div className="contact-field">
        <label htmlFor={`${uid}-message`} className="contact-label">Your message</label>
        <textarea
          id={`${uid}-message`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={2000}
          rows={6}
          required
          aria-describedby={`${uid}-hint`}
          className="contact-input contact-textarea"
          placeholder={topic === "bug" ? "What did you do, what did you expect, what happened instead?" : ""}
        />
        <p id={`${uid}-hint`} className="contact-hint">
          {topic === "bug"
            ? "Your browser's name is added under the message, to help us reproduce the bug."
            : "Your email app adds your address when you send."}
        </p>
      </div>

      <button type="submit" className="btn-launch contact-submit">Write the email</button>
      <p className="contact-hint" aria-live="polite">
        {opened
          ? "Your email app should now be open with the message ready: press Send there. Nothing opened? Copy the address below."
          : "This opens your email app with the message ready. Nothing is sent until you press Send there."}
      </p>

      <div className="contact-address">
        <span>Or write directly to</span>{" "}
        <a href={`mailto:${ADDRESS}`} className="link-ink">{ADDRESS}</a>{" "}
        <button type="button" className="contact-copy" onClick={copyAddress}>
          {copied === "ok" ? "Copied" : copied === "fail" ? "Copy failed" : "Copy"}
        </button>
      </div>
    </form>
  );
};

export default ContactFormIsland;
