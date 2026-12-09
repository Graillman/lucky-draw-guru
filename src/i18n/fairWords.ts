// The x10…x10,000 results of the home wheel: what the line on each bar means,
// in the site's 22 languages. [label of the line, note under the list]

const W: Record<string, [string, string]> = {
  en: ["Expected", "The line on each bar marks the share expected by chance. Small gaps are normal: a perfectly even result would be the suspicious one."],
  fr: ["Attendu", "Le trait sur chaque barre marque la part attendue par le hasard. De petits écarts sont normaux : un résultat parfaitement égal serait suspect."],
  es: ["Esperado", "La línea de cada barra marca la parte esperada por azar. Las pequeñas diferencias son normales: lo sospechoso sería un resultado perfectamente igualado."],
  pt: ["Esperado", "A linha em cada barra marca a parte esperada pelo acaso. Pequenas diferenças são normais: suspeito seria um resultado perfeitamente igual."],
  de: ["Erwartet", "Der Strich auf jedem Balken zeigt den Anteil, den der Zufall erwarten lässt. Kleine Abweichungen sind normal: Verdächtig wäre ein vollkommen gleichmäßiges Ergebnis."],
  it: ["Atteso", "La linea su ogni barra indica la quota attesa per caso. Piccole differenze sono normali: sospetto sarebbe un risultato perfettamente uguale."],
  ja: ["期待値", "各バーの線は、偶然に任せた場合に期待される割合です。多少の差は普通で、完全に均等な結果のほうが不自然です。"],
  ko: ["기댓값", "각 막대의 선은 우연에 맡겼을 때 기대되는 비율입니다. 약간의 차이는 정상이며, 완벽하게 똑같은 결과가 오히려 의심스럽습니다."],
  zh: ["预期", "每条横条上的竖线表示随机情况下的预期占比。出现小的偏差是正常的：结果完全均等反而可疑。"],
  ru: ["Ожидается", "Черта на каждой полосе — доля, ожидаемая при случайном выборе. Небольшие отклонения нормальны: подозрительным был бы идеально ровный результат."],
  pl: ["Oczekiwane", "Kreska na każdym pasku oznacza udział oczekiwany przy losowaniu. Małe różnice są normalne: podejrzany byłby wynik idealnie równy."],
  tr: ["Beklenen", "Her çubuktaki çizgi, şansa göre beklenen payı gösterir. Küçük farklar normaldir: asıl şüpheli olan tamamen eşit bir sonuçtur."],
  nl: ["Verwacht", "De streep op elke balk toont het aandeel dat je bij toeval verwacht. Kleine verschillen zijn normaal: een volmaakt gelijk resultaat zou verdacht zijn."],
  id: ["Diharapkan", "Garis pada setiap batang menandai bagian yang diharapkan secara acak. Selisih kecil itu wajar: hasil yang sama persis justru mencurigakan."],
  vi: ["Kỳ vọng", "Vạch trên mỗi thanh là tỉ lệ kỳ vọng theo xác suất. Chênh lệch nhỏ là bình thường: kết quả đều tuyệt đối mới đáng ngờ."],
  ar: ["المتوقع", "يشير الخط على كل شريط إلى النصيب المتوقع بالصدفة. الفروق الصغيرة طبيعية، أما النتيجة المتساوية تمامًا فهي المريبة."],
  th: ["ที่คาดไว้", "เส้นบนแต่ละแถบคือสัดส่วนที่คาดไว้ตามความน่าจะเป็น ความต่างเล็กน้อยเป็นเรื่องปกติ ผลที่เท่ากันเป๊ะต่างหากที่น่าสงสัย"],
  hi: ["अपेक्षित", "हर पट्टी पर बनी रेखा संयोग से अपेक्षित हिस्सा दिखाती है। छोटे अंतर सामान्य हैं: बिल्कुल बराबर नतीजा ही संदिग्ध होता।"],
  uk: ["Очікується", "Риска на кожній смузі — частка, очікувана за випадкового вибору. Невеликі відхилення нормальні: підозрілим був би ідеально рівний результат."],
  sv: ["Förväntat", "Strecket på varje stapel visar den andel som slumpen ger i snitt. Små skillnader är normala: ett helt jämnt resultat vore det misstänkta."],
  cs: ["Očekáváno", "Čárka na každém pruhu označuje podíl očekávaný náhodou. Malé odchylky jsou normální: podezřelý by byl dokonale vyrovnaný výsledek."],
  ro: ["Așteptat", "Linia de pe fiecare bară arată partea așteptată din întâmplare. Diferențele mici sunt normale: suspect ar fi un rezultat perfect egal."],
};

export const fairWords = (lang: string) => {
  const [expected, note] = W[lang] ?? W.en;
  return { expected, note };
};
