/* WeightedPickerProIsland.tsx
 *
 * Pro-mode weighted random picker for /weighted-random-picker.
 *
 * Features:
 *  - Up to 100 entries with weights from 1 to 9 999
 *  - 4 presets: Equal, Geometric, Tier (1/3/9), Draft (last-priority)
 *  - Bulk paste from CSV / Excel / line-separated text with auto-detection of weight syntax
 *  - 3 tabs: Wheel | Pie chart | Distribution simulator (10 000-run chi² goodness-of-fit)
 *  - Multi-winner mode without replacement
 *  - Export results to CSV with timestamp
 *  - Share configuration via URL parameter
 */
import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Plus, Trash2, Sparkles, FileText, Download, Share2, Play, PieChart, Hash, Activity } from 'lucide-react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { SpinningWheel, DEFAULT_COLORS, sliceColor } from '@/components/SpinningWheel';
import DrawButton from '@/components/DrawButton';
import WinnerResult from '@/components/WinnerResult';
import { ConfettiEffect } from '@/components/ConfettiEffect';
import { useHeaderImport } from '@/hooks/useHeaderImport';
import { ActBar, actWords } from "@/components/WheelActions";
import ImportListButton, { importWords } from '@/components/ImportListButton';

// ───── Types ────────────────────────────────────────────────────────────────
interface Item {
  id: string;
  name: string;
  weight: number;
}

interface SimResult {
  observed: number[];
  expected: number[];
  chi2: number;
  df: number;
  pValue: number;
  ranAt: string;
}

// ───── Constants ────────────────────────────────────────────────────────────
const MAX_ENTRIES = 100;
const MAX_WEIGHT = 9999;
const SIM_RUNS = 10000;
const STORAGE_KEY = 'rwp:weighted-pro:v1';

// The list's dots and the pie use the wheel's own colours, slice by slice.
const COLORS = DEFAULT_COLORS;

const DEFAULTS: Item[] = [
  { id: 'a', name: 'Alice',   weight: 30 },
  { id: 'b', name: 'Bob',     weight: 20 },
  { id: 'c', name: 'Carol',   weight: 20 },
  { id: 'd', name: 'David',   weight: 10 },
];

const sumsTo100 = (list: Item[]) => Math.abs(list.reduce((sum, i) => sum + i.weight, 0) - 100) < 0.05;

// ───── Interface text (English and French) ─────────────────────────────
type WLang = 'en' | 'fr' | 'es' | 'pt' | 'de' | 'it';

// Entries used when the tool opens in percent mode: they add up to 100, with
// first names of the page's language.
const PCT_NAMES: Record<WLang, [string, string, string, string]> = {
  en: ['Alice', 'Bob', 'Carol', 'David'],
  fr: ['Alice', 'Bastien', 'Chloé', 'David'],
  es: ['Ana', 'Bruno', 'Carmen', 'Diego'],
  pt: ['Ana', 'Bruno', 'Camila', 'Daniel'],
  de: ['Anna', 'Ben', 'Clara', 'David'],
  it: ['Alessia', 'Bruno', 'Chiara', 'Davide'],
};
const DEFAULTS_PCT = Object.fromEntries(
  (Object.keys(PCT_NAMES) as WLang[]).map(l => [l, PCT_NAMES[l].map((name, i) => ({ id: 'abcd'[i], name, weight: [40, 30, 20, 10][i] }))]),
) as Record<WLang, Item[]>;

/** One of the examples, never edited (any language: the saved list is shared by the pages). */
const isUntouchedExample = (list: Item[]) =>
  [DEFAULTS, ...Object.values(DEFAULTS_PCT)].some(ex =>
    list.length === ex.length && list.every((it, i) => it.name === ex[i].name && it.weight === ex[i].weight));

// Field separator of the CSV export: Excel in French, German, Spanish,
// Italian and Portuguese reads ";" (the comma is their decimal mark).
const CSV_SEMICOLON: ReadonlySet<WLang> = new Set<WLang>(['fr', 'de', 'es', 'it', 'pt']);
const WP_TEXT = {
  en: {
    locale: 'en-US', pctSign: '%',
    title: 'Weighted Picker — Pro mode',
    entriesCount: (n: number, max: number) => `${n}/${max} entries`,
    share: 'Share', shareAria: 'Share configuration via URL', csv: 'CSV', csvAria: 'Export current configuration to CSV',
    bulk: 'Bulk paste', bulkAria: 'Open bulk paste editor',
    bulkHelp: 'Paste from Excel / Google Sheets / CSV / one per line. Supported:', bulkOr: 'or just', bulkDefault: '(defaults weight 1).',
    bulkArea: 'Bulk paste participant list', cancel: 'Cancel', replace: (n: number) => `Replace list (${n} entries)`,
    presets: 'Presets:',
    pEqual: ['Equal', 'All weights = 1'], pGeo: ['Geometric ×2', '1, 2, 4, 8, 16…'], pTier: ['Tier (Gold/Silver/Bronze)', '9 / 3 / 1 cycling'],
    pDraft: ['Draft priority', 'Last-place highest'], pReset: ['Reset', '2 entries, weight 1'],
    listTitle: 'Entries & weights', add: 'Add', addAria: 'Add a new entry', namePh: 'Entry name',
    nameAria: (i: number) => `Name for entry ${i}`, weightAria: (n: string) => `Weight for ${n}`, pctAria: (n: string) => `Percentage for ${n}`,
    removeAria: (n: string) => `Remove ${n}`, entry: (i: number) => `Entry ${i}`,
    modeAria: 'How chances are entered', modeWeights: 'Weights', modePercent: 'Percent',
    pctOk: 'Total: 100%', pctOff: (t: string) => `Total: ${t}%. The wheel uses each share in proportion (shown on the right).`, pctFix: 'Adjust to 100%',
    winnersLabel: 'Winners to draw:', of: (n: number) => `of ${n}`, noReplace: 'Without replacement',
    tabWheel: 'Wheel', tabPie: 'Pie chart', tabSim: 'Simulator',
    pieAria: 'Probability distribution pie chart', pieNote: 'Live probability distribution. Slice size = entry weight ÷ total weight.',
    simTitle: 'Distribution simulator',
    simText: (n: string) => `Run ${n} weighted draws and verify the empirical distribution matches your declared weights with a chi-squared goodness-of-fit test.`,
    simRun: (n: string) => `Run ${n} simulations`, simRunning: 'Running…', observed: 'Observed', expected: 'Expected',
    chi: 'chi-squared', df: 'degrees of freedom (df)', pval: 'p-value',
    simOk: '✓ Distribution matches declared weights at standard statistical confidence.',
    simWarn: '⚠ Marginal — distribution may deviate slightly. Re-run for confirmation.',
    statEntries: 'Entries', statTotal: 'Total weight', statWinners: 'Winners',
    copied: 'Link copied to clipboard', spinFromList: 'Spin the wheel',
    csvHead: ['Timestamp', 'Entry', 'Weight', 'Probability (%)', 'Was Winner'], yes: 'Yes', no: 'No', csvFile: 'weighted-draw',
  },
  fr: {
    locale: 'fr-FR', pctSign: ' %',
    title: 'Roue avec pourcentages',
    entriesCount: (n: number, max: number) => `${n}/${max} entrées`,
    share: 'Partager', shareAria: 'Partager la configuration par lien', csv: 'CSV', csvAria: 'Exporter la configuration en CSV',
    bulk: 'Coller une liste', bulkAria: "Ouvrir l'éditeur de liste",
    bulkHelp: 'Colle depuis Excel, Google Sheets, un CSV ou une ligne par entrée. Formats acceptés :', bulkOr: 'ou simplement', bulkDefault: '(poids 1 par défaut).',
    bulkArea: 'Liste de participants à coller', cancel: 'Annuler', replace: (n: number) => `Remplacer la liste (${n} entrées)`,
    presets: 'Modèles :',
    pEqual: ['Égal', 'Mêmes chances pour tous'], pGeo: ['Géométrique ×2', '1, 2, 4, 8, 16…'], pTier: ['Paliers (or, argent, bronze)', '9 / 3 / 1 en boucle'],
    pDraft: ['Priorité inversée', 'Le dernier a le plus de chances'], pReset: ['Réinitialiser', '2 entrées à égalité'],
    listTitle: 'Entrées et chances', add: 'Ajouter', addAria: 'Ajouter une entrée', namePh: "Nom de l'entrée",
    nameAria: (i: number) => `Nom de l'entrée ${i}`, weightAria: (n: string) => `Poids de ${n}`, pctAria: (n: string) => `Pourcentage de ${n}`,
    removeAria: (n: string) => `Supprimer ${n}`, entry: (i: number) => `Entrée ${i}`,
    modeAria: 'Mode de saisie des chances', modeWeights: 'Poids', modePercent: 'Pourcentages',
    pctOk: 'Total : 100 %', pctOff: (t: string) => `Total : ${t} %. La roue applique chaque part en proportion (valeur affichée à droite).`, pctFix: 'Ajuster à 100 %',
    winnersLabel: 'Gagnants à tirer :', of: (n: number) => `sur ${n}`, noReplace: 'Sans remise',
    tabWheel: 'Roue', tabPie: 'Camembert', tabSim: 'Simulateur',
    pieAria: 'Camembert de la répartition des probabilités', pieNote: "Répartition des probabilités en direct. Taille de la part = poids de l'entrée ÷ poids total.",
    simTitle: 'Simulateur de répartition',
    simText: (n: string) => `Lance ${n} tirages pondérés et vérifie, par un test du khi-deux, que la répartition obtenue correspond aux chances déclarées.`,
    simRun: (n: string) => `Lancer ${n} simulations`, simRunning: 'Calcul…', observed: 'Observé', expected: 'Attendu',
    chi: 'khi-deux', df: 'degrés de liberté (ddl)', pval: 'valeur p',
    simOk: '✓ La répartition correspond aux chances déclarées, au seuil statistique habituel.',
    simWarn: "⚠ Résultat limite : la répartition s'écarte légèrement. Relance pour confirmer.",
    statEntries: 'Entrées', statTotal: 'Total', statWinners: 'Gagnants',
    copied: 'Lien copié dans le presse-papiers', spinFromList: 'Lancer la roue',
    csvHead: ['Horodatage', 'Entrée', 'Poids', 'Probabilité (%)', 'Gagnant'], yes: 'Oui', no: 'Non', csvFile: 'tirage-pondere',
  },
  es: {
    locale: 'es-ES', pctSign: ' %',
    title: 'Ruleta con porcentajes',
    entriesCount: (n: number, max: number) => `${n}/${max} entradas`,
    share: 'Compartir', shareAria: 'Compartir la configuración con un enlace', csv: 'CSV', csvAria: 'Exportar la configuración a CSV',
    bulk: 'Pegar una lista', bulkAria: 'Abrir el editor de lista',
    bulkHelp: 'Pega desde Excel, Google Sheets, un CSV o una entrada por línea. Formatos aceptados:', bulkOr: 'o simplemente', bulkDefault: '(peso 1 por defecto).',
    bulkArea: 'Lista de participantes para pegar', cancel: 'Cancelar', replace: (n: number) => `Reemplazar la lista (${n} entradas)`,
    presets: 'Plantillas:',
    pEqual: ['Iguales', 'Misma probabilidad para todos'], pGeo: ['Geométrica ×2', '1, 2, 4, 8, 16…'], pTier: ['Niveles (oro, plata, bronce)', '9 / 3 / 1 en ciclo'],
    pDraft: ['Prioridad inversa', 'El último tiene más probabilidad'], pReset: ['Restablecer', '2 entradas iguales'],
    listTitle: 'Entradas y probabilidades', add: 'Añadir', addAria: 'Añadir una entrada', namePh: 'Nombre de la entrada',
    nameAria: (i: number) => `Nombre de la entrada ${i}`, weightAria: (n: string) => `Peso de ${n}`, pctAria: (n: string) => `Porcentaje de ${n}`,
    removeAria: (n: string) => `Eliminar ${n}`, entry: (i: number) => `Entrada ${i}`,
    modeAria: 'Cómo se indican las probabilidades', modeWeights: 'Pesos', modePercent: 'Porcentajes',
    pctOk: 'Total: 100 %', pctOff: (t: string) => `Total: ${t} %. La ruleta aplica cada parte en proporción (valor a la derecha).`, pctFix: 'Ajustar a 100 %',
    winnersLabel: 'Ganadores a sortear:', of: (n: number) => `de ${n}`, noReplace: 'Sin repetir',
    tabWheel: 'Ruleta', tabPie: 'Gráfico circular', tabSim: 'Simulador',
    pieAria: 'Gráfico circular de la distribución de probabilidades', pieNote: 'Distribución de probabilidades en directo. Tamaño de la porción = peso de la entrada ÷ peso total.',
    simTitle: 'Simulador de distribución',
    simText: (n: string) => `Lanza ${n} sorteos ponderados y comprueba, con una prueba de chi cuadrado, que la distribución obtenida coincide con las probabilidades indicadas.`,
    simRun: (n: string) => `Lanzar ${n} simulaciones`, simRunning: 'Calculando…', observed: 'Observado', expected: 'Esperado',
    chi: 'chi cuadrado', df: 'grados de libertad (gl)', pval: 'valor p',
    simOk: '✓ La distribución coincide con las probabilidades indicadas, con el nivel de confianza estadística habitual.',
    simWarn: '⚠ Resultado al límite: la distribución se desvía un poco. Vuelve a lanzar para confirmarlo.',
    statEntries: 'Entradas', statTotal: 'Total', statWinners: 'Ganadores',
    copied: 'Enlace copiado al portapapeles', spinFromList: 'Girar la ruleta',
    csvHead: ['Fecha y hora', 'Entrada', 'Peso', 'Probabilidad (%)', 'Ganador'], yes: 'Sí', no: 'No', csvFile: 'sorteo-ponderado',
  },
  pt: {
    locale: 'pt-BR', pctSign: '%',
    title: 'Roleta com porcentagem',
    entriesCount: (n: number, max: number) => `${n}/${max} entradas`,
    share: 'Compartilhar', shareAria: 'Compartilhar a configuração por link', csv: 'CSV', csvAria: 'Exportar a configuração em CSV',
    bulk: 'Colar uma lista', bulkAria: 'Abrir o editor de lista',
    bulkHelp: 'Cole do Excel, do Google Sheets, de um CSV ou uma entrada por linha. Formatos aceitos:', bulkOr: 'ou simplesmente', bulkDefault: '(peso 1 por padrão).',
    bulkArea: 'Lista de participantes para colar', cancel: 'Cancelar', replace: (n: number) => `Substituir a lista (${n} entradas)`,
    presets: 'Modelos:',
    pEqual: ['Iguais', 'Mesma chance para todos'], pGeo: ['Geométrica ×2', '1, 2, 4, 8, 16…'], pTier: ['Níveis (ouro, prata, bronze)', '9 / 3 / 1 em ciclo'],
    pDraft: ['Prioridade invertida', 'O último tem mais chance'], pReset: ['Redefinir', '2 entradas iguais'],
    listTitle: 'Entradas e chances', add: 'Adicionar', addAria: 'Adicionar uma entrada', namePh: 'Nome da entrada',
    nameAria: (i: number) => `Nome da entrada ${i}`, weightAria: (n: string) => `Peso de ${n}`, pctAria: (n: string) => `Porcentagem de ${n}`,
    removeAria: (n: string) => `Remover ${n}`, entry: (i: number) => `Entrada ${i}`,
    modeAria: 'Como as chances são informadas', modeWeights: 'Pesos', modePercent: 'Porcentagem',
    pctOk: 'Total: 100%', pctOff: (t: string) => `Total: ${t}%. A roleta aplica cada parte em proporção (valor à direita).`, pctFix: 'Ajustar para 100%',
    winnersLabel: 'Ganhadores a sortear:', of: (n: number) => `de ${n}`, noReplace: 'Sem repetir',
    tabWheel: 'Roleta', tabPie: 'Gráfico de pizza', tabSim: 'Simulador',
    pieAria: 'Gráfico de pizza da distribuição de probabilidades', pieNote: 'Distribuição de probabilidades em tempo real. Tamanho da fatia = peso da entrada ÷ peso total.',
    simTitle: 'Simulador de distribuição',
    simText: (n: string) => `Faça ${n} sorteios ponderados e confira, com um teste qui-quadrado, se a distribuição obtida corresponde às chances informadas.`,
    simRun: (n: string) => `Fazer ${n} simulações`, simRunning: 'Calculando…', observed: 'Observado', expected: 'Esperado',
    chi: 'qui-quadrado', df: 'graus de liberdade (gl)', pval: 'valor-p',
    simOk: '✓ A distribuição corresponde às chances informadas, no nível de confiança estatística usual.',
    simWarn: '⚠ Resultado no limite: a distribuição se desvia um pouco. Rode de novo para confirmar.',
    statEntries: 'Entradas', statTotal: 'Total', statWinners: 'Ganhadores',
    copied: 'Link copiado para a área de transferência', spinFromList: 'Girar a roleta',
    csvHead: ['Data e hora', 'Entrada', 'Peso', 'Probabilidade (%)', 'Ganhador'], yes: 'Sim', no: 'Não', csvFile: 'sorteio-ponderado',
  },
  de: {
    locale: 'de-DE', pctSign: ' %',
    title: 'Glücksrad mit Prozent',
    entriesCount: (n: number, max: number) => `${n}/${max} Einträge`,
    share: 'Teilen', shareAria: 'Einstellungen per Link teilen', csv: 'CSV', csvAria: 'Einstellungen als CSV exportieren',
    bulk: 'Liste einfügen', bulkAria: 'Listen-Editor öffnen',
    bulkHelp: 'Füge die Liste aus Excel, Google Sheets, einer CSV-Datei oder mit einem Eintrag pro Zeile ein. Unterstützte Formate:', bulkOr: 'oder einfach', bulkDefault: '(Standardgewicht 1).',
    bulkArea: 'Teilnehmerliste zum Einfügen', cancel: 'Abbrechen', replace: (n: number) => `Liste ersetzen (${n} Einträge)`,
    presets: 'Vorlagen:',
    pEqual: ['Gleich', 'Gleiche Chance für alle'], pGeo: ['Geometrisch ×2', '1, 2, 4, 8, 16…'], pTier: ['Stufen (Gold, Silber, Bronze)', '9 / 3 / 1 im Wechsel'],
    pDraft: ['Umgekehrte Priorität', 'Der Letzte hat die größte Chance'], pReset: ['Zurücksetzen', '2 gleiche Einträge'],
    listTitle: 'Einträge und Chancen', add: 'Hinzufügen', addAria: 'Eintrag hinzufügen', namePh: 'Name des Eintrags',
    nameAria: (i: number) => `Name von Eintrag ${i}`, weightAria: (n: string) => `Gewicht von ${n}`, pctAria: (n: string) => `Prozentsatz von ${n}`,
    removeAria: (n: string) => `${n} entfernen`, entry: (i: number) => `Eintrag ${i}`,
    modeAria: 'Wie die Chancen eingegeben werden', modeWeights: 'Gewichte', modePercent: 'Prozent',
    pctOk: 'Summe: 100 %', pctOff: (t: string) => `Summe: ${t} %. Das Rad verwendet jeden Anteil im Verhältnis (rechts angezeigt).`, pctFix: 'Auf 100 % anpassen',
    winnersLabel: 'Anzahl Gewinner:', of: (n: number) => `von ${n}`, noReplace: 'Ohne Zurücklegen',
    tabWheel: 'Rad', tabPie: 'Kreisdiagramm', tabSim: 'Simulator',
    pieAria: 'Kreisdiagramm der Wahrscheinlichkeitsverteilung', pieNote: 'Wahrscheinlichkeitsverteilung live. Größe eines Stücks = Gewicht des Eintrags ÷ Gesamtgewicht.',
    simTitle: 'Verteilungssimulator',
    simText: (n: string) => `Führe ${n} gewichtete Ziehungen durch und prüfe mit einem Chi-Quadrat-Test, ob die beobachtete Verteilung zu deinen Chancen passt.`,
    simRun: (n: string) => `${n} Simulationen starten`, simRunning: 'Wird berechnet…', observed: 'Beobachtet', expected: 'Erwartet',
    chi: 'Chi-Quadrat', df: 'Freiheitsgrade (df)', pval: 'p-Wert',
    simOk: '✓ Die Verteilung passt zu den angegebenen Chancen, auf dem üblichen statistischen Niveau.',
    simWarn: '⚠ Grenzwertig: Die Verteilung weicht leicht ab. Zur Bestätigung erneut starten.',
    statEntries: 'Einträge', statTotal: 'Summe', statWinners: 'Gewinner',
    copied: 'Link in die Zwischenablage kopiert', spinFromList: 'Rad drehen',
    csvHead: ['Zeitpunkt', 'Eintrag', 'Gewicht', 'Wahrscheinlichkeit (%)', 'Gewonnen'], yes: 'Ja', no: 'Nein', csvFile: 'gewichtete-auslosung',
  },
  it: {
    locale: 'it-IT', pctSign: '%',
    title: 'Ruota con percentuali',
    entriesCount: (n: number, max: number) => `${n}/${max} voci`,
    share: 'Condividi', shareAria: 'Condividi la configurazione con un link', csv: 'CSV', csvAria: 'Esporta la configurazione in CSV',
    bulk: 'Incolla un elenco', bulkAria: "Apri l'editor dell'elenco",
    bulkHelp: 'Incolla da Excel, Google Sheets, un CSV o una voce per riga. Formati accettati:', bulkOr: 'oppure semplicemente', bulkDefault: '(peso 1 predefinito).',
    bulkArea: 'Elenco dei partecipanti da incollare', cancel: 'Annulla', replace: (n: number) => `Sostituisci l'elenco (${n} voci)`,
    presets: 'Modelli:',
    pEqual: ['Uguali', 'Stessa probabilità per tutti'], pGeo: ['Geometrica ×2', '1, 2, 4, 8, 16…'], pTier: ['Livelli (oro, argento, bronzo)', '9 / 3 / 1 a rotazione'],
    pDraft: ['Priorità inversa', "L'ultimo ha più probabilità"], pReset: ['Reimposta', '2 voci uguali'],
    listTitle: 'Voci e probabilità', add: 'Aggiungi', addAria: 'Aggiungi una voce', namePh: 'Nome della voce',
    nameAria: (i: number) => `Nome della voce ${i}`, weightAria: (n: string) => `Peso di ${n}`, pctAria: (n: string) => `Percentuale di ${n}`,
    removeAria: (n: string) => `Rimuovi ${n}`, entry: (i: number) => `Voce ${i}`,
    modeAria: 'Come si indicano le probabilità', modeWeights: 'Pesi', modePercent: 'Percentuali',
    pctOk: 'Totale: 100%', pctOff: (t: string) => `Totale: ${t}%. La ruota applica ogni parte in proporzione (valore a destra).`, pctFix: 'Porta a 100%',
    winnersLabel: 'Vincitori da estrarre:', of: (n: number) => `su ${n}`, noReplace: 'Senza ripetizioni',
    tabWheel: 'Ruota', tabPie: 'Grafico a torta', tabSim: 'Simulatore',
    pieAria: 'Grafico a torta della distribuzione delle probabilità', pieNote: 'Distribuzione delle probabilità in tempo reale. Dimensione della fetta = peso della voce ÷ peso totale.',
    simTitle: 'Simulatore di distribuzione',
    simText: (n: string) => `Esegui ${n} estrazioni pesate e verifica con un test del chi quadrato che la distribuzione ottenuta corrisponda alle probabilità indicate.`,
    simRun: (n: string) => `Esegui ${n} simulazioni`, simRunning: 'Calcolo…', observed: 'Osservato', expected: 'Atteso',
    chi: 'chi quadrato', df: 'gradi di libertà (gdl)', pval: 'valore p',
    simOk: '✓ La distribuzione corrisponde alle probabilità indicate, al consueto livello di confidenza statistica.',
    simWarn: '⚠ Risultato al limite: la distribuzione si discosta leggermente. Ripeti per conferma.',
    statEntries: 'Voci', statTotal: 'Totale', statWinners: 'Vincitori',
    copied: 'Link copiato negli appunti', spinFromList: 'Gira la ruota',
    csvHead: ['Data e ora', 'Voce', 'Peso', 'Probabilità (%)', 'Vincitore'], yes: 'Sì', no: 'No', csvFile: 'estrazione-pesata',
  },
} as const;

// ───── Helpers ──────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);

function clampWeight(w: number): number {
  if (!Number.isFinite(w) || w <= 0) return 1;
  return Math.min(MAX_WEIGHT, Math.max(0.01, w));
}

/** Parse a bulk-paste textarea. Accepts CSV, TSV, line-separated, "name:weight" / "name=weight" / "name (weight)". */
function parseBulk(text: string): Item[] {
  return text
    .split(/[\r\n]+/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      // Try "name<sep>weight" patterns
      const sepMatch = line.match(/^(.+?)\s*[,;:=\t]\s*(\d+(?:\.\d+)?)\s*$/);
      if (sepMatch) {
        return { id: uid(), name: sepMatch[1].trim().slice(0, 60), weight: clampWeight(parseFloat(sepMatch[2])) };
      }
      // Try "name (weight)" pattern
      const parenMatch = line.match(/^(.+?)\s*\(\s*(\d+(?:\.\d+)?)\s*\)\s*$/);
      if (parenMatch) {
        return { id: uid(), name: parenMatch[1].trim().slice(0, 60), weight: clampWeight(parseFloat(parenMatch[2])) };
      }
      return { id: uid(), name: line.slice(0, 60), weight: 1 };
    })
    .filter(item => item.name.length > 0)
    .slice(0, MAX_ENTRIES);
}

/** crypto-secure uniform [0, 1) */
function cryptoRand(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 0x100000000;
}

/** Walk-through weighted selection */
function pickWeightedIndex(weights: number[], totalOverride?: number): number {
  const total = totalOverride ?? weights.reduce((s, w) => s + w, 0);
  const t = cryptoRand() * total;
  let cum = 0;
  for (let i = 0; i < weights.length; i++) {
    cum += weights[i];
    if (t < cum) return i;
  }
  return weights.length - 1;
}

/** Wilson-Hilferty approximation of chi² p-value */
function chi2pValue(chi2: number, df: number): number {
  if (df <= 0 || chi2 < 0) return 1;
  const a = 2 / (9 * df);
  const z = (Math.cbrt(chi2 / df) - (1 - a)) / Math.sqrt(a);
  return 1 - normalCdf(z);
}

function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z >= 0 ? 1 - p : p;
}

/** Run N weighted draws and compute chi² goodness-of-fit vs declared weights. */
function runSimulation(items: Item[], n: number): SimResult {
  const weights = items.map(i => i.weight);
  const total = weights.reduce((s, w) => s + w, 0);
  const observed = new Array(items.length).fill(0);
  for (let k = 0; k < n; k++) {
    observed[pickWeightedIndex(weights, total)]++;
  }
  const expected = weights.map(w => (w / total) * n);
  let chi2 = 0;
  for (let i = 0; i < items.length; i++) {
    if (expected[i] > 0) {
      chi2 += Math.pow(observed[i] - expected[i], 2) / expected[i];
    }
  }
  const df = items.length - 1;
  const pValue = chi2pValue(chi2, df);
  return { observed, expected, chi2, df, pValue, ranAt: new Date().toISOString() };
}

/** Encode current items + winnersCount into URL-safe base64 */
function encodeShare(items: Item[], winnersCount: number): string {
  const payload = JSON.stringify({ i: items.map(({ name, weight }) => [name, weight]), w: winnersCount });
  return typeof window === 'undefined' ? '' : btoa(encodeURIComponent(payload)).replace(/=+$/, '');
}

function decodeShare(b64: string): { items: Item[]; winnersCount: number } | null {
  try {
    const json = decodeURIComponent(atob(b64.replace(/-/g, '+').replace(/_/g, '/')));
    const data = JSON.parse(json) as { i: [string, number][]; w: number };
    return {
      items: data.i.slice(0, MAX_ENTRIES).map(([name, weight]) => ({ id: uid(), name: String(name).slice(0, 60), weight: clampWeight(Number(weight)) })),
      winnersCount: Math.max(1, Math.min(MAX_ENTRIES, Number(data.w) || 1)),
    };
  } catch { return null; }
}

// ───── Pie chart canvas ─────────────────────────────────────────────────────
function PieChartCanvas({ items, total, label }: { items: Item[]; total: number; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || total <= 0) return;
    const dpr = window.devicePixelRatio || 1;
    // Drawn at 360 px; on screen it takes the width available, up to 360 px.
    const size = 360;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2, cy = size / 2;
    const r = size / 2 - 12;
    let angle = -Math.PI / 2;

    items.forEach((item, i) => {
      const slice = (item.weight / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + slice);
      ctx.closePath();
      ctx.fillStyle = sliceColor(COLORS, i, items.length);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Label inside slice if > 4%
      if (item.weight / total > 0.04) {
        const lblA = angle + slice / 2;
        const lx = cx + Math.cos(lblA) * r * 0.62;
        const ly = cy + Math.sin(lblA) * r * 0.62;
        const pct = ((item.weight / total) * 100).toFixed(1);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 3;
        const truncated = item.name.length > 10 ? item.name.slice(0, 9) + '…' : item.name;
        ctx.fillText(truncated, lx, ly - 7);
        ctx.font = '11px system-ui, -apple-system, sans-serif';
        ctx.fillText(`${pct}%`, lx, ly + 8);
        ctx.shadowBlur = 0;
      }

      angle += slice;
    });

    // Inner circle
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0f1a';
    ctx.fill();
    ctx.fillStyle = '#f5c518';
    ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Σ = ${total.toFixed(total % 1 === 0 ? 0 : 1)}`, cx, cy);
  }, [items, total]);

  return (
    <canvas
      ref={canvasRef}
      className="block mx-auto"
      style={{ width: '100%', maxWidth: 360, height: 'auto', aspectRatio: '1 / 1' }}
      role="img"
      aria-label={label}
    />
  );
}

/** Number box that keeps what the user is typing (including "0," or "12.") and
 *  only reports valid positive numbers. Accepts a decimal comma. */
function NumField({ value, onCommit, ariaLabel, locale, disabled = false }: { value: number; onCommit: (n: number) => void; ariaLabel: string; locale: string; disabled?: boolean }) {
  const show = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2, useGrouping: false });
  const [text, setText] = useState(show(value));
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setText(show(value)); }, [value, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <input
      type="text"
      inputMode="decimal"
      value={text}
      onFocus={e => { focused.current = true; e.target.select(); }}
      onBlur={() => { focused.current = false; setText(show(value)); }}
      onChange={e => {
        const raw = e.target.value.replace(',', '.').trim();
        if (!/^\d{0,4}\.?\d{0,2}$/.test(raw)) return;
        setText(e.target.value);
        const n = parseFloat(raw);
        if (Number.isFinite(n) && n > 0) onCommit(n);
      }}
      disabled={disabled}
      className="w-16 text-center text-xs border border-border rounded-md bg-card text-foreground outline-none focus:ring-1 focus:ring-primary py-1 tabular-nums disabled:opacity-60 disabled:cursor-not-allowed"
      aria-label={ariaLabel}
    />
  );
}

// ───── Main component ──────────────────────────────────────────────────────
const WeightedPickerProInner = ({ lang, percentDefault }: { lang?: WLang; percentDefault: boolean }) => {
  const ctx = useLanguage();
  const wlang: WLang = lang ?? ((ctx.language in WP_TEXT ? ctx.language : 'en') as WLang);
  const L = WP_TEXT[wlang];
  const locale = L.locale;
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 });
  // The example this page opens with (kept as is, by identity: see the save below).
  const [example] = useState<Item[]>(() => percentDefault ? DEFAULTS_PCT[wlang] : DEFAULTS);
  const [items, setItems] = useState<Item[]>(example);
  // Percent mode: the number typed next to each entry is read as a percentage.
  const [pctMode, setPctMode] = useState(percentDefault);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [activeTab, setActiveTab] = useState<'wheel' | 'pie' | 'sim'>('wheel');
  const [winnersCount, setWinnersCount] = useState(1);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winners, setWinners] = useState<string[]>([]);
  const [simResult, setSimResult] = useState<SimResult | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  // Winners of the last draw: they stay marked in the CSV after the ticket is closed.
  const [lastWinners, setLastWinners] = useState<string[]>([]);
  const wheelRef = useRef<HTMLDivElement>(null);
  const launchMobileRef = useRef<HTMLDivElement>(null);
  const launchDeskRef = useRef<HTMLDivElement>(null);
  const spinningRef = useRef(isSpinning);
  spinningRef.current = isSpinning;

  // ── Load from URL share param or localStorage on mount ─────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // New links carry the list in the fragment, which is never sent to a
    // server; links created before that (?s=) keep working.
    const shareParam = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('s')
      || new URLSearchParams(window.location.search).get('s');
    if (shareParam) {
      const decoded = decodeShare(shareParam);
      if (decoded && decoded.items.length > 0) {
        setItems(decoded.items);
        setWinnersCount(decoded.winnersCount);
        // A shared list whose values add up to 100 was written as percentages.
        setPctMode(sumsTo100(decoded.items));
        return;
      }
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved) as { items: Item[]; winnersCount: number; pctMode?: boolean };
        if (Array.isArray(data.items) && data.items.length > 0) {
          if (typeof data.pctMode === 'boolean') {
            setItems(data.items);
            setWinnersCount(data.winnersCount || 1);
            setPctMode(data.pctMode);
          } else if (percentDefault && isUntouchedExample(data.items)) {
            // Saved before percent mode existed and never edited: keep the new example.
          } else {
            // Saved before percent mode existed: the visitor's own values decide the mode.
            setItems(data.items);
            setWinnersCount(data.winnersCount || 1);
            setPctMode(sumsTo100(data.items));
          }
        }
      }
    } catch { /* ignore */ }
  }, []);

  // ── Persist to localStorage on change ──────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // The untouched example is not the visitor's work: saving it would carry one
    // page's example over to the other language's page (they share this key).
    const untouched = items === example && winnersCount === 1 && pctMode === percentDefault;
    if (untouched) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, winnersCount, pctMode }));
    } catch { /* quota exceeded — ignore */ }
  }, [items, winnersCount, pctMode, percentDefault, example]);

  // A list from a file (the Import button of the panel, or the header's)
  // replaces the list. A table with a column of weights keeps them; a plain
  // list of names gives weight 1. Not during a spin: the list is locked until
  // the wheel stops.
  const importEntries = (list: { pseudo: string; weight: number }[]) => {
    if (spinningRef.current) return;
    const imported = list
      .map(p => ({ id: uid(), name: p.pseudo.trim().slice(0, 60), weight: clampWeight(p.weight) }))
      .filter(i => i.name.length > 0)
      .slice(0, MAX_ENTRIES);
    if (imported.length === 0) return;
    setItems(imported);
    setWinnersCount(c => Math.min(c, imported.length));
    setWinners([]);
    setLastWinners([]);
    setSimResult(null);
  };
  useHeaderImport(importEntries);

  const totalWeight = useMemo(() => items.reduce((s, i) => s + i.weight, 0), [items]);
  const participants = useMemo(() => items.map(i => ({ pseudo: i.name, weight: i.weight })), [items]);
  // Nothing is drawn from fewer than 2 entries that have a chance.
  const drawableCount = useMemo(() => items.filter(i => i.weight > 0).length, [items]);
  const canDraw = drawableCount >= 2;

  const totalIs100 = Math.abs(totalWeight - 100) < 0.05;

  const getPct = useCallback((weight: number) => totalWeight > 0 ? ((weight / totalWeight) * 100).toFixed(1) : '0.0', [totalWeight]);

  // ── Item ops ───────────────────────────────────────────────────
  const addItem = useCallback(() => {
    if (items.length >= MAX_ENTRIES) return;
    setItems(prev => [...prev, { id: uid(), name: L.entry(prev.length + 1), weight: 10 }]);
  }, [items.length, L]);

  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateName = useCallback((id: string, name: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, name: name.slice(0, 60) } : i));
  }, []);

  const updateWeight = useCallback((id: string, weightInput: number) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, weight: clampWeight(weightInput) } : i));
  }, []);

  // Rescale every entry so the total is exactly 100 (one decimal). The rounding
  // remainder goes to the largest share.
  const normalizeTo100 = useCallback(() => {
    setItems(prev => {
      const total = prev.reduce((sum, i) => sum + i.weight, 0);
      if (total <= 0) return prev;
      const scaled = prev.map(i => ({ ...i, weight: Math.max(0.1, Math.round((i.weight / total) * 1000) / 10) }));
      const diff = Math.round((100 - scaled.reduce((sum, i) => sum + i.weight, 0)) * 10) / 10;
      if (diff !== 0) {
        let k = 0;
        scaled.forEach((it, idx) => { if (it.weight > scaled[k].weight) k = idx; });
        scaled[k] = { ...scaled[k], weight: Math.max(0.1, Math.round((scaled[k].weight + diff) * 10) / 10) };
      }
      return scaled;
    });
  }, []);

  // ── Presets ────────────────────────────────────────────────────
  const applyPreset = useCallback((preset: 'equal' | 'geometric' | 'tier' | 'draft' | 'clear') => {
    if (preset === 'clear') {
      setItems([{ id: uid(), name: L.entry(1), weight: 1 }, { id: uid(), name: L.entry(2), weight: 1 }]);
      setLastWinners([]);
      return;
    }
    setItems(prev => prev.map((item, i) => {
      let weight = 1;
      if (preset === 'equal') weight = 1;
      if (preset === 'geometric') weight = Math.pow(2, Math.min(i, 12)); // 1, 2, 4, 8, 16... capped at 4096
      if (preset === 'tier') {
        const t = i % 3;
        weight = t === 0 ? 9 : t === 1 ? 3 : 1; // gold/silver/bronze cycling
      }
      if (preset === 'draft') weight = Math.max(1, prev.length - i); // last-place gets highest
      return { ...item, weight };
    }));
  }, [L]);

  // ── Bulk paste ─────────────────────────────────────────────────
  const handleBulkPaste = useCallback(() => {
    if (isSpinning) return;
    const parsed = parseBulk(bulkText);
    if (parsed.length > 0) {
      setItems(parsed);
      setLastWinners([]);
      setBulkOpen(false);
      setBulkText('');
    }
  }, [bulkText, isSpinning]);

  // ── Simulator ──────────────────────────────────────────────────
  const handleRunSimulation = useCallback(() => {
    if (isSimulating || !canDraw) return;
    setIsSimulating(true);
    // Yield to the event loop so the spinner renders before the heavy compute
    setTimeout(() => {
      const result = runSimulation(items, SIM_RUNS);
      setSimResult(result);
      setIsSimulating(false);
    }, 16);
  }, [isSimulating, items, canDraw]);

  // ── Spin ───────────────────────────────────────────────────────
  const handleDraw = useCallback(() => {
    if (isSpinning || !canDraw) return;
    setActiveTab('wheel');
    setIsSpinning(true);
    setWinners([]);
    // only when the wheel is partly off screen (a spin from the list, on a phone)
    const box = wheelRef.current?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > window.innerHeight + 40)) {
      setTimeout(() => wheelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    }
  }, [isSpinning, canDraw]);

  const [winColor, setWinColor] = useState<string | undefined>();
  const [drawCount, setDrawCount] = useState(0);
  const handleComplete = useCallback((w: string[], color?: string) => {
    setWinColor(color);
    setDrawCount((n) => n + 1);
    setWinners(w);
    setLastWinners(w);
    setIsSpinning(false);
    if (w.length > 0) setShowConfetti(true);
  }, []);

  // When the ticket is closed, the focus goes back to the launch button on screen.
  const focusLaunch = useCallback(() => {
    window.requestAnimationFrame(() => {
      for (const box of [launchDeskRef.current, launchMobileRef.current]) {
        const btn = box?.querySelector<HTMLButtonElement>('button.btn-launch');
        if (btn && !btn.disabled && btn.getClientRects().length > 0) {
          btn.focus({ preventScroll: true });
          return;
        }
      }
    });
  }, []);

  const handleCloseResult = useCallback(() => {
    setWinners([]);
    focusLaunch();
  }, [focusLaunch]);

  const handleRelaunch = useCallback(() => {
    setWinners([]);
    // the list can be edited while the ticket is open
    if (!canDraw) return;
    setTimeout(() => setIsSpinning(true), 100);
  }, [canDraw]);

  // Take the winners off the list and spin again (a draft: each pick leaves the draw).
  const remainingAfterWinners = useMemo(() => items.filter(i => !winners.includes(i.name)), [items, winners]);
  const canRemoveWinners = winners.length > 0 && remainingAfterWinners.filter(i => i.weight > 0).length >= 2;
  const handleRemoveAndRespin = useCallback(() => {
    if (isSpinning || !canRemoveWinners) return;
    setItems(remainingAfterWinners);
    setWinnersCount(c => Math.min(c, remainingAfterWinners.length));
    setWinners([]);
    setTimeout(() => setIsSpinning(true), 100);
  }, [isSpinning, canRemoveWinners, remainingAfterWinners]);

  // ── Export / Share ─────────────────────────────────────────────
  // UTF-8 with a BOM (Excel reads accents right), ";" and decimal commas where
  // Excel expects them (fr, de, es, it, pt), "," and decimal points in English.
  const handleExportCSV = useCallback(() => {
    const sep = CSV_SEMICOLON.has(wlang) ? ';' : ',';
    const num = (n: string) => (sep === ';' ? n.replace('.', ',') : n);
    const cell = (s: string, quote = false) =>
      quote || s.includes(sep) || /["\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    // A name starting like a formula would be run by the spreadsheet: shown as text.
    const text = (s: string) => cell(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s, true);
    const ts = new Date().toISOString();
    const rows = [
      L.csvHead.map(h => cell(h)).join(sep),
      ...items.map(i => [
        ts,
        text(i.name),
        num(String(i.weight)),
        num(getPct(i.weight)),
        lastWinners.includes(i.name) ? L.yes : L.no,
      ].join(sep)),
    ];
    const blob = new Blob(['﻿' + rows.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${L.csvFile}-${ts.replace(/[:.]/g, '-').slice(0, 19)}.csv`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Revoked once the download has started (at once, some browsers cancel it).
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }, [items, lastWinners, getPct, L, wlang]);

  const handleShareConfig = useCallback(async () => {
    const param = encodeShare(items, winnersCount);
    const shareUrl = `${window.location.origin}${window.location.pathname}#s=${param}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareToast(L.copied);
    } catch {
      setShareToast(shareUrl);
    }
    setTimeout(() => setShareToast(null), 3500);
  }, [items, winnersCount, L]);

  // ── Render ─────────────────────────────────────────────────────
  // The button stays in place during the spin (disabled, "Spinning…"); under 2
  // entries with a chance it is disabled and says to add at least 2.
  const launch = (
    <DrawButton onDraw={handleDraw} isSpinning={isSpinning} disabled={!canDraw} participantCount={canDraw ? drawableCount : 0} mode="advanced" />
  );
  // Screen-reader text of the pie: every entry and its share.
  const pieLabel = `${L.pieAria}: ${items.map(i => `${i.name || '—'} ${fmt(parseFloat(getPct(i.weight)))}${L.pctSign}`).join(', ')}`;
  // The action bar: in the panel under the launch button on a computer, under
  // the launch button on a phone (rendered twice, one copy hidden).
  const actionBar = (
    <>
    {/* The action bar of every wheel: four tiles, two to a row. The
        word on each is its name; the longer description is its tooltip. */}
    <ActBar label={actWords(wlang).group}>
      <button type="button" onClick={handleShareConfig} className="ws-act" data-act="share" title={L.shareAria}>
        <Share2 aria-hidden="true" />
        <span>{L.share}</span>
      </button>
      <button type="button" onClick={handleExportCSV} className="ws-act" data-act="csv" title={L.csvAria}>
        <Download aria-hidden="true" />
        <span>{L.csv}</span>
      </button>
      <button type="button" onClick={() => setBulkOpen(b => !b)} className="ws-act" data-act="paste" aria-expanded={bulkOpen} title={L.bulkAria}>
        <FileText aria-hidden="true" />
        <span>{L.bulk}</span>
      </button>
      <ImportListButton onImport={importEntries} label={importWords(wlang).label} title={importWords(wlang).title} disabled={isSpinning} className="ws-act" iconClassName="" />
    </ActBar>
    </>
  );

  return (
    <div className="ws-bleed">
      <ConfettiEffect active={showConfetti} onComplete={() => setShowConfetti(false)} />
      <div className="ws is-fit">

        {/* The wheel, the pie or the simulation, as large as the screen allows */}
        <section ref={wheelRef} className="ws-stage">
          {/* Tabs */}
          <div role="tablist" className="inline-flex rounded-lg border border-border bg-muted/30 p-1 text-xs font-medium">
            {([
              { id: 'wheel' as const, label: L.tabWheel, Icon: Play },
              { id: 'pie' as const,   label: L.tabPie, Icon: PieChart },
              { id: 'sim' as const,   label: L.tabSim, Icon: Activity },
            ]).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                // Leaving the wheel tab would take the turning wheel off the page.
                disabled={isSpinning && id !== 'wheel'}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md transition-all disabled:opacity-50 disabled:cursor-not-allowed ${activeTab === id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground enabled:hover:text-foreground'}`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>


            {activeTab === 'wheel' && (
              <>
                <SpinningWheel
                  participants={participants}
                  isSpinning={isSpinning}
                  onComplete={handleComplete}
                  mode="advanced"
                  winnersCount={winnersCount}
                  onSpin={handleDraw}
                  showPercent
                />
                <div ref={launchMobileRef} className="ws-launch-mobile">{launch}</div>
                <div className="ws-acts-mobile">{actionBar}</div>
                {winners.length > 0 && !isSpinning && (
                  <WinnerResult
                    overlay
                    onClose={handleCloseResult}
                    winners={winners}
                    onRelaunch={handleRelaunch}
                    onRemoveWinnersAndRespin={handleRemoveAndRespin}
                    canRemoveWinners={canRemoveWinners}
                    mode="advanced"
                    accent={winColor}
                    drawNumber={drawCount}
                  />
                )}
              </>
            )}

            <div className="w-full max-w-2xl">
            {activeTab === 'pie' && (
              <div className="space-y-3 w-full">
                <PieChartCanvas items={items} total={totalWeight} label={pieLabel} />
                <p className="text-xs text-muted-foreground text-center">{L.pieNote}</p>
              </div>
            )}

            {activeTab === 'sim' && (
              <div className="space-y-4 w-full">
                <div className="text-center space-y-2">
                  <Activity className="w-8 h-8 text-primary mx-auto" aria-hidden="true" />
                  <h4 className="text-base font-bold text-foreground">{L.simTitle}</h4>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    {L.simText(SIM_RUNS.toLocaleString(locale))}
                  </p>
                  <button
                    onClick={handleRunSimulation}
                    disabled={isSimulating || !canDraw}
                    className="px-4 py-2 rounded-md text-sm font-bold bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                  >
                    {isSimulating ? L.simRunning : L.simRun(SIM_RUNS.toLocaleString(locale))}
                  </button>
                </div>

                {simResult && (
                  <div className="space-y-3 pt-2">
                    {/* Histogram */}
                    <div className="space-y-1.5">
                      {items.map((item, i) => {
                        const obs = simResult.observed[i];
                        const exp = simResult.expected[i];
                        const obsPct = (obs / SIM_RUNS) * 100;
                        const expPct = (exp / SIM_RUNS) * 100;
                        const maxPct = Math.max(...simResult.expected.map(e => e / SIM_RUNS * 100));
                        return (
                          <div key={item.id} className="flex items-center gap-2 text-xs">
                            <span className="w-20 truncate text-foreground" title={item.name}>{item.name}</span>
                            <div className="flex-1 h-5 rounded bg-muted/30 overflow-hidden relative">
                              <div className="absolute inset-y-0 left-0 bg-primary/30" style={{ width: `${(expPct / maxPct) * 100}%` }} />
                              <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${(obsPct / maxPct) * 100}%`, opacity: 0.85 }} />
                            </div>
                            <span className="text-muted-foreground tabular-nums w-32 text-right">
                              {obs.toLocaleString(locale)} / {Math.round(exp).toLocaleString(locale)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-xs text-muted-foreground flex gap-3 justify-center">
                      <span className="flex items-center gap-1"><span className="w-3 h-3 inline-block bg-primary" /> {L.observed}</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 inline-block bg-primary/30" /> {L.expected}</span>
                    </div>

                    {/* Stat verdict */}
                    <div className={`rounded-lg p-3 border ${simResult.pValue > 0.05 ? 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400' : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-700 dark:text-yellow-400'}`}>
                      <div className="font-mono text-xs space-y-0.5">
                        <div>{L.chi} = {simResult.chi2.toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</div>
                        <div>{L.df} = {simResult.df}</div>
                        <div>{L.pval} ≈ {simResult.pValue.toLocaleString(locale, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}</div>
                      </div>
                      <div className="text-sm font-bold mt-2">
                        {simResult.pValue > 0.05
                          ? L.simOk
                          : L.simWarn}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            </div>
        </section>

        {/* The list of chances */}
        <aside className="ws-panel">
          <div className="ws-panel-body">
            <p className="text-xs text-muted-foreground tabular-nums">{L.entriesCount(items.length, MAX_ENTRIES)} · Σ {fmt(totalWeight)}</p>
      {/* Read out by screen readers ("Link copied…"): a live region that is
          always there, out of the layout (absolute, so no gap in the column). */}
      <div className="sr-only" role="status" aria-live="polite">{shareToast ?? ''}</div>
      {shareToast && (
        <div className="text-xs text-center py-2 px-3 bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/30 rounded-md break-all" aria-hidden="true">
          {shareToast}
        </div>
      )}

      {/* Bulk paste area */}
      {bulkOpen && (
        <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2">
          <p className="text-xs text-muted-foreground">
            {L.bulkHelp} <code className="bg-muted px-1 rounded">Alice, 3</code>, <code className="bg-muted px-1 rounded">Alice: 3</code>, <code className="bg-muted px-1 rounded">Alice (3)</code>, <code className="bg-muted px-1 rounded">{'Alice'}[TAB]{'3'}</code>, {L.bulkOr} <code className="bg-muted px-1 rounded">Alice</code> {L.bulkDefault}
          </p>
          <textarea
            value={bulkText}
            onChange={e => setBulkText(e.target.value)}
            placeholder={`Alice: 3\nBob: 1\nCarol: 1\nDavid: 1\nEva (5)`}
            rows={8}
            className="w-full text-sm bg-card border border-border rounded-md p-2 font-mono text-foreground outline-none focus:ring-2 focus:ring-primary"
            aria-label={L.bulkArea}
          />
          <div className="flex gap-2 justify-end">
            <button onClick={() => { setBulkOpen(false); setBulkText(''); }} className="px-3 py-1.5 text-xs rounded-md bg-muted hover:bg-muted/70 text-muted-foreground">{L.cancel}</button>
            <button onClick={handleBulkPaste} disabled={!bulkText.trim() || isSpinning} className="px-3 py-1.5 text-xs rounded-md bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed font-bold">
              {L.replace(parseBulk(bulkText).length)}
            </button>
          </div>
        </div>
      )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 min-w-0">
              <h3 className="text-sm font-bold text-foreground">{L.listTitle}</h3>
              <div role="group" aria-label={L.modeAria} className="inline-flex rounded-md border border-border bg-muted/30 p-0.5 text-[11px] font-medium">
                <button type="button" aria-pressed={!pctMode} onClick={() => setPctMode(false)} disabled={isSpinning} className={`px-2 py-0.5 rounded disabled:cursor-not-allowed ${!pctMode ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground enabled:hover:text-foreground'}`}>{L.modeWeights}</button>
                <button type="button" aria-pressed={pctMode} onClick={() => setPctMode(true)} disabled={isSpinning} className={`px-2 py-0.5 rounded disabled:cursor-not-allowed ${pctMode ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground enabled:hover:text-foreground'}`}>{L.modePercent}</button>
              </div>
            </div>
            <button
              onClick={addItem}
              disabled={items.length >= MAX_ENTRIES || isSpinning}
              className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={L.addAria}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" /> {L.add}
            </button>
          </div>

          <div className="ws-scroll-list flex-1 min-h-[12rem] overflow-y-auto pr-1 space-y-1.5 rounded-md border border-border bg-muted/10 p-2">
            {items.map((item, idx) => {
              const pct = parseFloat(getPct(item.weight));
              const color = sliceColor(COLORS, idx, items.length);
              return (
                <div key={item.id} className="flex items-center gap-2 p-2 rounded-md bg-card border border-border">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />
                  <input
                    type="text"
                    value={item.name}
                    onChange={e => updateName(item.id, e.target.value)}
                    disabled={isSpinning}
                    className="flex-1 min-w-0 text-sm bg-transparent border-none outline-none rounded-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60 disabled:cursor-not-allowed"
                    placeholder={L.namePh}
                    maxLength={60}
                    aria-label={L.nameAria(idx + 1)}
                  />
                  <NumField
                    value={item.weight}
                    onCommit={n => updateWeight(item.id, pctMode ? Math.min(100, n) : n)}
                    ariaLabel={pctMode ? L.pctAria(item.name) : L.weightAria(item.name)}
                    locale={locale}
                    disabled={isSpinning}
                  />
                  {pctMode && <span className="text-xs text-muted-foreground -ml-1" aria-hidden="true">%</span>}
                  {(!pctMode || !totalIs100) && (
                    <span className="text-xs font-bold text-primary min-w-[44px] text-right tabular-nums">{fmt(pct)}{L.pctSign}</span>
                  )}
                  {items.length > 2 && (
                    <button
                      onClick={() => removeItem(item.id)}
                      disabled={isSpinning}
                      className="text-muted-foreground/40 enabled:hover:text-destructive transition-colors p-1 disabled:cursor-not-allowed"
                      aria-label={L.removeAria(item.name)}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Percent mode: say whether the shares add up to 100 */}
          {pctMode && (totalIs100 ? (
            <p className="px-1 text-xs font-medium text-green-700 dark:text-green-400">{L.pctOk} ✓</p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2">
              <p className="text-xs text-amber-700 dark:text-amber-300">{L.pctOff(fmt(totalWeight))}</p>
              <button type="button" onClick={normalizeTo100} disabled={isSpinning} className="px-2.5 py-1 rounded-md text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed">{L.pctFix}</button>
            </div>
          ))}

          {/* Presets — they rewrite the chances, so they live with the list */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-xs font-semibold text-muted-foreground mr-1">{L.presets}</span>
            {([
              { id: 'equal' as const, label: L.pEqual[0], desc: L.pEqual[1] },
              { id: 'geometric' as const, label: L.pGeo[0], desc: L.pGeo[1] },
              { id: 'tier' as const, label: L.pTier[0], desc: L.pTier[1] },
              { id: 'draft' as const, label: L.pDraft[0], desc: L.pDraft[1] },
              { id: 'clear' as const, label: L.pReset[0], desc: L.pReset[1] },
            ]).map(p => (
              <button
                key={p.id}
                onClick={() => { applyPreset(p.id); if (pctMode) normalizeTo100(); }}
                disabled={isSpinning}
                title={p.desc}
                className="px-2.5 py-1 rounded-md text-xs font-medium bg-secondary enabled:hover:bg-secondary/80 text-secondary-foreground border border-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Multi-winner control */}
          <div className="flex items-center gap-3 p-3 rounded-md border border-border bg-muted/10">
            <Hash className="w-4 h-4 text-primary" aria-hidden="true" />
            <label htmlFor="winnersCount" className="text-xs font-medium text-foreground">{L.winnersLabel}</label>
            <input
              id="winnersCount"
              type="number"
              min={1}
              max={Math.max(1, items.length)}
              value={winnersCount}
              onChange={e => setWinnersCount(Math.max(1, Math.min(items.length, Number(e.target.value) || 1)))}
              disabled={isSpinning}
              className="w-16 text-center text-sm border border-border rounded-md bg-card text-foreground outline-none focus:ring-1 focus:ring-primary py-1 tabular-nums disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <span className="text-xs text-muted-foreground">{L.of(items.length)}</span>
            {winnersCount > 1 && <span className="text-xs text-muted-foreground italic ml-auto">{L.noReplace}</span>}
          </div>

          {/* Phones and tablets: the wheel sits above the list, this brings you back to it and spins */}
          <button
            type="button"
            onClick={handleDraw}
            disabled={isSpinning || !canDraw}
            className="lg:hidden w-full flex items-center justify-center gap-2 rounded-[11px] bg-accent text-accent-foreground font-bold text-sm py-3 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4" aria-hidden="true" /> {L.spinFromList}
          </button>
          </div>
          <div className="ws-panel-foot is-desk-only">
            <div ref={launchDeskRef} className="ws-launch-desk">{launch}</div>
            <div className="ws-acts-desk">{actionBar}</div>
          </div>
        </aside>
      </div>
    </div>
  );
};

/** `lang` forces the interface language; `percent` opens the tool in percent mode. */
const WeightedPickerProIsland = ({ lang, percent = false }: { lang?: WLang; percent?: boolean }) => (
  <LanguageProvider initial={lang}>
    <WeightedPickerProInner lang={lang} percentDefault={percent} />
  </LanguageProvider>
);

export default WeightedPickerProIsland;
