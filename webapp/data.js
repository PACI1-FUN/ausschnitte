// Startthemen, Fristen und Beispiele. Beispiele liegen nur hier und verschwinden mit dem ersten eigenen Artikel.
const DAY = 864e5;
const START_THEMES = [
  { id: "geschaeft", name: "Geschäftlich", emoji: "💼", subs: ["Strategie", "Finanzen", "Team"] },
  { id: "essen", name: "Essen", emoji: "🍳", subs: ["Frühstück", "Hauptgerichte", "Desserts", "Drinks"] },
  { id: "kochen", name: "Kochen", emoji: "🧑‍🍳", subs: ["Backen", "Techniken", "Vorrat"] },
  { id: "rezepte", name: "Rezepte", emoji: "📖", subs: ["Vorspeisen", "Hauptgerichte", "Desserts", "Drinks"] },
  { id: "gesundheit", name: "Gesundheit", emoji: "🫀", subs: ["Schlaf", "Bewegung", "Ernährung"] },
  { id: "reisen", name: "Reisen", emoji: "🧳", subs: ["Schweiz", "Städte", "Natur"] },
  { id: "wohnen", name: "Wohnen", emoji: "🏡", subs: ["Garten", "Einrichten", "Energie"] },
  { id: "kultur", name: "Kultur", emoji: "🎭", subs: ["Bücher", "Film", "Musik"] },
];
const TERMS = [[30, "1 Monat"], [90, "3 Monate"], [180, "6 Monate"], [365, "1 Jahr"], [0, "Nie fragen"]];
const EMOJIS = ["📰", "💼", "🍳", "🧑‍🍳", "📖", "🫀", "🧳", "🏡", "🎭", "💡", "🌱", "💶", "⚽", "🔬", "👨‍👩‍👧", "🚗", "🎁", "🐾"];

const EXAMPLES = (() => {
  const n = Date.now();
  const x = (id, emoji, title, source, theme, sub, age, due, read, a1, a2, tags, notes = [], more = []) => ({
    id: "bsp" + id, type: "article", kind: source === "Notizzettel" ? "Notiz" : "Artikel", emoji, title, source, topics: [[theme, sub], ...more].map(([t, s]) => ({ theme: t, subs: s ? [s] : [] })), a1, a2, tags,
    text: a1 + "\n\n" + a2, notes: notes.map((t, i) => ({ id: "n" + i, t, at: n - (age - 1) * DAY })), photos: [], keepPaper: id % 2 === 0, place: id % 2 ? "" : "Ordner Küche",
    created: n - age * DAY, every: 90, reviewAt: n + due * DAY, read,
  });
  return [
    x(1, "🥣", "Frühstück, das bis zum Mittag hält", "Wochenendbeilage", "essen", "Frühstück", 92, -2, false,
      "Haferflocken, Nüsse und Joghurt sättigen länger als Weissbrot mit Konfitüre, weil sie mehr Eiweiss und Ballaststoffe liefern.",
      "Am Vorabend 50 g Haferflocken einweichen und am Morgen nur noch Früchte dazugeben.", ["Vorrat", "Eiweiss", "Alltag"], ["Mit Birne statt Apfel probieren."], [["gesundheit", "Ernährung"]]),
    x(2, "🍋", "Zitronentarte ohne Blindbacken", "Kochmagazin", "essen", "Desserts", 91, -1, false,
      "Der Boden wird gefroren gebacken und bleibt so auch ohne Hülsenfrüchte in Form.",
      "Form nach dem Auslegen 30 Min. ins Gefrierfach stellen, dann direkt in den heissen Ofen.", ["Backen", "Vorrat"], [], [["rezepte", "Desserts"]]),
    x(3, "📈", "Warum kleine Teams schneller entscheiden", "Wirtschaftsteil", "geschaeft", "Team", 12, 78, false,
      "Der Beitrag zeigt, dass Entscheide weniger an Wissen scheitern als an der Zahl der Beteiligten.",
      "Pro Entscheid eine verantwortliche Person benennen und höchstens fünf Leute einladen.", ["Alltag", "Führung"], ["Für die Sitzung im Januar mitnehmen."]),
    x(4, "😴", "Schlaf: Der Abend beginnt am Nachmittag", "Tageszeitung", "gesundheit", "Schlaf", 9, 81, true,
      "Koffein wirkt je nach Mensch noch viele Stunden nach und verschiebt das Einschlafen.",
      "Letzten Kaffee auf den frühen Nachmittag legen und zwei Wochen beobachten.", ["Alltag", "Routine"]),
    x(5, "🍹", "Holunder-Spritz ohne Alkohol", "Notizzettel", "essen", "Drinks", 6, 84, false,
      "Rezept von einem Zettel: Holunderblütensirup, Limette, Minze und viel Eis.",
      "2 cl Sirup, Saft einer halben Limette, mit 2 dl Mineralwasser auffüllen.", ["Sommer", "Vorrat"], [], [["rezepte", "Drinks"]]),
    x(6, "🚆", "Drei Winterwanderungen direkt ab Bahnhof", "Reisebeilage", "reisen", "Schweiz", 4, 86, false,
      "Vorgestellt werden drei gepfadete Wege, die alle direkt an einer Bahnstation starten.",
      "Vor dem Start den Pistenbericht prüfen und eine Rückfahrt vor der Dämmerung einplanen.", ["Winter", "Bewegung"]),
    x(7, "🍲", "Eintopf für vier Tage", "Kochmagazin", "essen", "Hauptgerichte", 2, 88, false,
      "Ein Grundrezept mit Linsen, das mit wechselnden Gewürzen vier verschiedene Essen ergibt.",
      "Grosse Menge ohne Säure kochen, portionieren und erst beim Aufwärmen würzen.", ["Vorrat", "Alltag"], [], [["rezepte", "Hauptgerichte"]]),
  ];
})();

// Stichwörter für den Themenvorschlag ohne KI (Themen-ID oder Unterthema)
const HINTS = {
  geschaeft: ["unternehmen", "firma", "umsatz", "börse", "aktie", "wirtschaft", "mitarbeit", "kunden", "chef"],
  essen: ["restaurant", "menü", "gericht", "geniessen", "mahlzeit", "gastronom", "speise"],
  kochen: ["backofen", "kochen", "schneiden", "pfanne", "anbraten", "dünsten", "gemüse"],
  rezepte: ["rezept", "zutaten", "zubereitung", "esslöffel", "teelöffel", "prise", "mehl", "zucker", "butter", "dl", "el", "tl"],
  gesundheit: ["arzt", "ärzt", "patient", "krankheit", "medizin", "spital", "therapie", "gesund"],
  reisen: ["reise", "hotel", "ferien", "wander", "flug", "bahnhof", "strand", "ausflug"],
  wohnen: ["wohnung", "möbel", "garten", "pflanze", "heizung", "miete", "küche"],
  kultur: ["roman", "buch", "konzert", "museum", "ausstellung", "theater", "regisseur", "album"],
  Finanzen: ["börse", "aktie", "umsatz", "gewinn"], Team: ["mitarbeit", "sitzung"],
  Backen: ["backofen", "backen", "mehl", "teig"], "Ernährung": ["ballaststoff", "eiweiss", "vitamin", "ernährung"],
  "Frühstück": ["müesli", "haferflocken", "brötchen"], Desserts: ["kuchen", "torte", "schokolade", "glace", "dessert"], Drinks: ["cocktail", "sirup", "limonade", "wein"], Hauptgerichte: ["braten", "eintopf", "pasta", "sauce"],
  Schlaf: ["schlaf"], Bewegung: ["sport", "training"], "Bücher": ["buch", "roman"], Musik: ["konzert", "album"],
};
