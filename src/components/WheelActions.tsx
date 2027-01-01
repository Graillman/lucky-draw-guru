import { useEffect, useState, type ReactNode } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

// The action bar under the launch button, the same on every wheel of the site.
//
// Each action is a real button (border, raised edge, a paint of the wheel
// behind its icon) with a visible word: flat links with weak signifiers cost
// users time and attention (NN/g eye-tracking study, 2017), and icons without
// a word are guessed wrong (NN/g, Icon Usability). The tiles share one grid,
// three to a row (see .ws-acts in system.css): two or four tiles go two to a
// row, five go three then two, so the bar is always symmetric.

/** Short words of the tiles (the longer descriptions stay in their tooltips). */
export type ActWords = {
  /** Name of the whole bar, read by screen readers. */
  group: string;
  share: string;
  /** Opens the wheel's settings (look, sounds, spin time). */
  customize: string;
  publish: string;
  embed: string;
  image: string;
  sound: string;
  fullscreen: string;
};

// A soft hyphen (­) lets a long word break inside a narrow tile.
const ACT_WORDS: Record<string, ActWords> = {
  en: { group: "Share and display", share: "Share", customize: "Customize", publish: "Publish", embed: "Embed", image: "Image", sound: "Sound", fullscreen: "Full screen" },
  fr: { group: "Partager et afficher", share: "Partager", customize: "Réglages", publish: "Publier", embed: "Intégrer", image: "Image", sound: "Son", fullscreen: "Plein écran" },
  es: { group: "Compartir y mostrar", share: "Compartir", customize: "Ajustes", publish: "Publicar", embed: "Insertar", image: "Imagen", sound: "Sonido", fullscreen: "Pantalla completa" },
  pt: { group: "Compartilhar e exibir", share: "Compar­tilhar", customize: "Ajustes", publish: "Publicar", embed: "Incorporar", image: "Imagem", sound: "Som", fullscreen: "Tela cheia" },
  de: { group: "Teilen und anzeigen", share: "Teilen", customize: "Anpassen", publish: "Veröffent­lichen", embed: "Einbetten", image: "Bild", sound: "Ton", fullscreen: "Vollbild" },
  it: { group: "Condividi e mostra", share: "Condividi", customize: "Opzioni", publish: "Pubblica", embed: "Incorpora", image: "Immagine", sound: "Suono", fullscreen: "Schermo intero" },
  ja: { group: "共有と表示", share: "共有", customize: "カスタマイズ", publish: "公開", embed: "埋め込み", image: "画像", sound: "サウンド", fullscreen: "全画面" },
  ko: { group: "공유 및 표시", share: "공유", customize: "꾸미기", publish: "게시", embed: "퍼가기", image: "이미지", sound: "소리", fullscreen: "전체 화면" },
  zh: { group: "分享与显示", share: "分享", customize: "自定义", publish: "发布", embed: "嵌入", image: "图片", sound: "声音", fullscreen: "全屏" },
  ru: { group: "Поделиться и показать", share: "Поде­литься", customize: "Настроить", publish: "Опубли­ковать", embed: "Встроить", image: "Картинка", sound: "Звук", fullscreen: "Полный экран" },
  pl: { group: "Udostępnianie i widok", share: "Udostępnij", customize: "Dostosuj", publish: "Opublikuj", embed: "Osadź", image: "Obraz", sound: "Dźwięk", fullscreen: "Pełny ekran" },
  tr: { group: "Paylaş ve göster", share: "Paylaş", customize: "Özelleştir", publish: "Yayınla", embed: "Yerleştir", image: "Görsel", sound: "Ses", fullscreen: "Tam ekran" },
  nl: { group: "Delen en weergeven", share: "Delen", customize: "Aanpassen", publish: "Publiceren", embed: "Insluiten", image: "Afbeel­ding", sound: "Geluid", fullscreen: "Volledig scherm" },
  id: { group: "Bagikan dan tampilkan", share: "Bagikan", customize: "Sesuaikan", publish: "Terbitkan", embed: "Sematkan", image: "Gambar", sound: "Suara", fullscreen: "Layar penuh" },
  vi: { group: "Chia sẻ và hiển thị", share: "Chia sẻ", customize: "Tùy chỉnh", publish: "Đăng", embed: "Nhúng", image: "Hình ảnh", sound: "Âm thanh", fullscreen: "Toàn màn hình" },
  ar: { group: "المشاركة والعرض", share: "مشاركة", customize: "تخصيص", publish: "نشر", embed: "تضمين", image: "صورة", sound: "الصوت", fullscreen: "ملء الشاشة" },
  th: { group: "แชร์และแสดงผล", share: "แชร์", customize: "ปรับแต่ง", publish: "เผยแพร่", embed: "ฝัง", image: "รูปภาพ", sound: "เสียง", fullscreen: "เต็มจอ" },
  hi: { group: "शेयर और डिस्प्ले", share: "शेयर करें", customize: "अनुकूलित करें", publish: "प्रकाशित करें", embed: "एम्बेड करें", image: "चित्र", sound: "ध्वनि", fullscreen: "फ़ुल स्क्रीन" },
  uk: { group: "Поділитися та показати", share: "Поді­литися", customize: "Налаш­тувати", publish: "Опублі­кувати", embed: "Вбуду­вати", image: "Зобра­ження", sound: "Звук", fullscreen: "Повний екран" },
  sv: { group: "Dela och visa", share: "Dela", customize: "Anpassa", publish: "Publicera", embed: "Bädda in", image: "Bild", sound: "Ljud", fullscreen: "Helskärm" },
  cs: { group: "Sdílení a zobrazení", share: "Sdílet", customize: "Nastavení", publish: "Publikovat", embed: "Vložit", image: "Obrázek", sound: "Zvuk", fullscreen: "Celá obrazovka" },
  ro: { group: "Distribuie și afișează", share: "Distribuie", customize: "Setări", publish: "Publică", embed: "Încorpo­rează", image: "Imagine", sound: "Sunet", fullscreen: "Ecran complet" },
};

export const actWords = (lang: string | undefined): ActWords => ACT_WORDS[lang ?? "en"] ?? ACT_WORDS.en;

/** The bar itself: a labelled group of tiles. */
export function ActBar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ws-acts" role="group" aria-label={label}>
      {children}
    </div>
  );
}

/** Full screen, as a tile. Browsers without full screen for a page (iPhone)
 *  never show it: the bar then keeps its symmetry with one tile less. */
export function FullscreenAct({ label, onLabel, offLabel, className = "ws-act" }: { label: string; onLabel: string; offLabel: string; className?: string }) {
  const [isFs, setIsFs] = useState(false);
  const [can, setCan] = useState(true);
  useEffect(() => {
    setCan(!!document.fullscreenEnabled);
    const h = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);
  if (!can) return null;
  const toggle = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  return (
    <button type="button" onClick={toggle} title={isFs ? offLabel : onLabel} aria-pressed={isFs} aria-label={label} className={className} data-act="fullscreen">
      {isFs ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
      <span>{label}</span>
    </button>
  );
}
