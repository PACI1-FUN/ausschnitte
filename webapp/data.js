// Startthemen, Fristen und Beispiele. Beispiele liegen nur hier und verschwinden mit dem ersten eigenen Artikel.
const DAY = 864e5;
const START_THEMES = [
  { id: "geschaeft", name: "Geschäftlich", emoji: "💼", subs: ["Strategie", "Finanzen", "Team"] },
  { id: "essen", name: "Essen", emoji: "🍳", subs: ["Rezepte", "Kochen", "Frühstück", "Hauptgerichte", "Desserts", "Drinks"] },
  { id: "gesundheit", name: "Gesundheit", emoji: "🫀", subs: ["Schlaf", "Bewegung", "Ernährung"] },
  { id: "reisen", name: "Reisen", emoji: "🧳", subs: ["Schweiz", "Städte", "Natur"] },
  { id: "wohnen", name: "Wohnen", emoji: "🏡", subs: ["Garten", "Einrichten", "Energie"] },
  { id: "kultur", name: "Kultur", emoji: "🎭", subs: ["Bücher", "Film", "Musik"] },
  { id: "politik", name: "Politik", emoji: "🏛️", subs: ["Schweiz", "International", "Wahlen"] },
  { id: "gesetze", name: "Gesetze", emoji: "⚖️", subs: ["Arbeit", "Miete", "Familie"] },
  { id: "erziehung", name: "Erziehung", emoji: "👨‍👩‍👧", subs: ["Schule", "Medien", "Alltag"] },
  { id: "saeugling", name: "Säugling", emoji: "👶", subs: ["Schlaf", "Ernährung", "Pflege"] },
  { id: "kind", name: "Kind", emoji: "🧒", subs: ["Spielen", "Basteln", "Lernen"] },
  { id: "jugendliche", name: "Jugendliche", emoji: "🎧", subs: ["Schule", "Berufswahl", "Freizeit"] },
  { id: "hotels", name: "Hotels", emoji: "🏨", subs: ["Schweiz", "Ausland", "Wellness"] },
  { id: "auto", name: "Auto", emoji: "🚗", subs: ["Elektroauto", "Unterhalt", "Verkehr"] },
  { id: "bahn", name: "Bahn", emoji: "🚆", subs: ["Schweiz", "Ausland", "Nachtzug"] },
  { id: "energie", name: "Energie", emoji: "⚡", subs: ["Solar", "Heizung", "Strom sparen"] },
  { id: "sport", name: "Sport", emoji: "🏅", subs: ["Fussball", "Eishockey", "Tennis", "Ski", "Rugby", "Darts", "Snooker", "Segeln", "Klettern", "Leichtathletik"] },
];
// Damit startet die App. Alle anderen liegen unter «Weitere Themen».
const CORE = ["geschaeft", "essen", "gesundheit", "reisen", "wohnen", "kultur", "politik", "sport"];
// Diese Themen kamen mit der Bibliothek dazu. Wer die App schon nutzt, bekommt sie einmal ergänzt.
const LIBRARY = ["politik", "gesetze", "erziehung", "saeugling", "kind", "jugendliche", "hotels", "auto", "bahn", "energie", "sport"];
// Emoji für Unterthemen und Wörter, bei denen die Suche nichts oder etwas Unpassendes findet (alles klein, ss statt ß)
const OWN_EMOJI = {
  fussball: "⚽", eishockey: "🏒", tennis: "🎾", ski: "⛷️", rugby: "🏉", darts: "🎯", snooker: "🎱", segeln: "⛵", klettern: "🧗", leichtathletik: "🏃",
  strategie: "🧭", finanzen: "💰", rezepte: "📖", kochen: "🧑‍🍳", team: "🤝", "frühstück": "🥐", vorspeisen: "🥗", hauptgerichte: "🍽️", desserts: "🍰", drinks: "🍹", backen: "🥖", techniken: "🔪", grundlagen: "🧂",
  schlaf: "😴", bewegung: "🤸", "ernährung": "🥦", schweiz: "🇨🇭", "städte": "🏙️", natur: "🏞️", garten: "🪴", einrichten: "🛋️", energie: "⚡", "bücher": "📚", film: "🎬", musik: "🎵",
  international: "🌍", wahlen: "🗳️", arbeit: "🧑‍💼", miete: "🔑", familie: "👪", schule: "🏫", medien: "📱", alltag: "🗓️", pflege: "🧴", spielen: "🧩", basteln: "✂️", lernen: "✏️", berufswahl: "🧑‍🔧", freizeit: "🛹",
  ausland: "🌍", wellness: "🧖", elektroauto: "🔌", unterhalt: "🔧", verkehr: "🚦", nachtzug: "🌙", solar: "☀️", heizung: "🔥", "strom sparen": "💡",
  tiere: "🐾", haustiere: "🐾", geschichte: "📜", mode: "👗", fotografie: "📷", technik: "⚙️", versicherung: "🛡️", versicherungen: "🛡️", steuern: "🧾", immobilien: "🏘️", klima: "🌡️", umwelt: "🌱", velo: "🚲", wetter: "⛅", fischen: "🎣", computer: "💻", wein: "🍷", curling: "🥌", "militär": "🪖", medizin: "💊",
  astronomie: "🔭", wissenschaft: "🔬", forschung: "🔬", wirtschaft: "📈", "börse": "📈", geld: "💶", kunst: "🎨", literatur: "📚", spiele: "🎲", internet: "🌐", handwerk: "🛠️", feuerwehr: "🚒", polizei: "🚓", pflanzen: "🌿", blumen: "💐", psychologie: "🧠", beruf: "💼", weihnachten: "🎄", ostern: "🐣", wandern: "🥾", kinder: "🧒", senioren: "🧓",
};
const TERMS = [[30, "1 Monat"], [90, "3 Monate"], [180, "6 Monate"], [365, "12 Monate"], [0, "Nie fragen"]];
const EMOJIS = ["📰", "💼", "🍳", "🧑‍🍳", "📖", "🫀", "🧳", "🏡", "🎭", "💡", "🌱", "💶", "⚽", "🔬", "👨‍👩‍👧", "🚗", "🎁", "🐾"];

const EXAMPLES = (() => {
  const n = Date.now();
  const x = (id, emoji, title, source, theme, sub, age, due, a1, a2, tags, notes = [], more = []) => ({
    id: "bsp" + id, type: "article", kind: source === "Notizzettel" ? "Notiz" : "Artikel", emoji, title, source, topics: [[theme, sub], ...more].map(([t, s]) => ({ theme: t, subs: [s || []].flat() })), a1, a2, tags,
    text: a1 + "\n\n" + a2, notes: notes.map((t, i) => ({ id: "n" + i, t, at: n - (age - 1) * DAY })), photos: [], keepPaper: id % 2 === 0, place: id % 2 ? "" : "Ordner Küche",
    created: n - age * DAY, every: 90, reviewAt: n + due * DAY,
  });
  return [
    x(1, "🥣", "Frühstück, das bis zum Mittag hält", "Wochenendbeilage", "essen", "Frühstück", 92, -2,
      "Haferflocken, Nüsse und Joghurt sättigen länger als Weissbrot mit Konfitüre, weil sie mehr Eiweiss und Ballaststoffe liefern.",
      "Am Vorabend 50 g Haferflocken einweichen und am Morgen nur noch Früchte dazugeben.", ["Vorrat", "Eiweiss", "Alltag"], ["Mit Birne statt Apfel probieren."], [["gesundheit", "Ernährung"]]),
    x(2, "🍋", "Zitronentarte ohne Blindbacken", "Kochmagazin", "essen", ["Rezepte", "Desserts"], 91, -1,
      "Der Boden wird gefroren gebacken und bleibt so auch ohne Hülsenfrüchte in Form.",
      "Form nach dem Auslegen 30 Min. ins Gefrierfach stellen, dann direkt in den heissen Ofen.", ["Backen", "Vorrat"]),
    x(3, "📈", "Warum kleine Teams schneller entscheiden", "Wirtschaftsteil", "geschaeft", "Team", 12, 78,
      "Der Beitrag zeigt, dass Entscheide weniger an Wissen scheitern als an der Zahl der Beteiligten.",
      "Pro Entscheid eine verantwortliche Person benennen und höchstens fünf Leute einladen.", ["Alltag", "Führung"], ["Für die Sitzung im Januar mitnehmen."]),
    x(4, "😴", "Schlaf: Der Abend beginnt am Nachmittag", "Tageszeitung", "gesundheit", "Schlaf", 9, 81,
      "Koffein wirkt je nach Mensch noch viele Stunden nach und verschiebt das Einschlafen.",
      "Letzten Kaffee auf den frühen Nachmittag legen und zwei Wochen beobachten.", ["Alltag", "Routine"]),
    x(5, "🍹", "Holunder-Spritz ohne Alkohol", "Notizzettel", "essen", ["Rezepte", "Drinks"], 6, 84,
      "Rezept von einem Zettel: Holunderblütensirup, Limette, Minze und viel Eis.",
      "2 cl Sirup, Saft einer halben Limette, mit 2 dl Mineralwasser auffüllen.", ["Sommer", "Vorrat"]),
    x(6, "🚆", "Drei Winterwanderungen direkt ab Bahnhof", "Reisebeilage", "reisen", "Schweiz", 4, 86,
      "Vorgestellt werden drei gepfadete Wege, die alle direkt an einer Bahnstation starten.",
      "Vor dem Start den Pistenbericht prüfen und eine Rückfahrt vor der Dämmerung einplanen.", ["Winter", "Bewegung"]),
    x(7, "🍲", "Eintopf für vier Tage", "Kochmagazin", "essen", ["Rezepte", "Hauptgerichte"], 2, 88,
      "Ein Grundrezept mit Linsen, das mit wechselnden Gewürzen vier verschiedene Essen ergibt.",
      "Grosse Menge ohne Säure kochen, portionieren und erst beim Aufwärmen würzen.", ["Vorrat", "Alltag"]),
  ];
})();

// Stichwörter für den Themenvorschlag ohne KI (Themen-ID oder Unterthema)
const HINTS = {
  geschaeft: ["unternehmen", "firma", "umsatz", "börse", "aktie", "wirtschaft", "mitarbeit", "kunden", "chef"],
  essen: ["restaurant", "menü", "gericht", "geniessen", "mahlzeit", "gastronom", "speise", "backofen", "kochen", "schneiden", "pfanne", "anbraten", "dünsten", "gemüse", "rezept", "zutaten", "zubereitung", "esslöffel", "teelöffel", "prise", "mehl", "zucker", "butter", "dl", "el", "tl"],
  kochen: ["backofen", "kochen", "schneiden", "pfanne", "anbraten", "dünsten", "gemüse"],
  rezepte: ["rezept", "zutaten", "zubereitung", "esslöffel", "teelöffel", "prise", "mehl", "zucker", "butter", "dl", "el", "tl"],
  gesundheit: ["arzt", "ärzt", "patient", "krankheit", "medizin", "spital", "therapie", "gesund"],
  reisen: ["reise", "hotel", "ferien", "wander", "flug", "bahnhof", "strand", "ausflug"],
  wohnen: ["wohnung", "möbel", "garten", "pflanze", "heizung", "miete", "küche"],
  kultur: ["roman", "buch", "konzert", "museum", "ausstellung", "theater", "regisseur", "album"],
  politik: ["bundesrat", "parlament", "nationalrat", "ständerat", "abstimmung", "wahl", "partei", "regierung", "minister", "initiative", "landtag"],
  gesetze: ["gesetz", "rechtlich", "bundesgericht", "urteil", "verordnung", "klage", "anwalt", "anwält", "vertrag", "paragraf"],
  erziehung: ["erzieh", "eltern", "mutter", "mütter", "vater", "väter"],
  saeugling: ["säugling", "baby", "stillen", "windel", "neugeboren", "hebamme"],
  kind: ["kinder", "kindes", "kita", "kindergarten", "spielzeug"],
  jugendliche: ["jugend", "teenager", "pubertät", "lehrling", "lehrstelle"],
  hotels: ["hotelzimmer", "übernacht", "gäste", "suite"],
  auto: ["autos", "fahrzeug", "wagen", "motor", "autobahn", "tanken", "elektroauto"],
  bahn: ["bahnhof", "bahnen", "zug", "züge", "sbb", "lokomotive", "gleis", "nachtzug", "fahrplan"],
  energie: ["strom", "solar", "photovoltaik", "kraftwerk", "wärmepumpe", "heizung", "windkraft"],
  sport: ["sportler", "spieler", "trainer", "mannschaft", "meisterschaft", "turnier", "liga", "saison", "sieg", "match", "olympi"],
  Fussball: ["tor", "tore", "goalie", "stürmer", "elfmeter", "penalty"], Eishockey: ["puck", "hockey"], Tennis: ["aufschlag", "racket"], Ski: ["skifahr", "skirennen", "slalom", "piste"], Segeln: ["segel", "regatta"], Klettern: ["kletter"], Leichtathletik: ["sprint", "marathon", "hochsprung", "weitsprung"],
  Finanzen: ["börse", "aktie", "umsatz", "gewinn"], Team: ["mitarbeit", "sitzung"],
  Backen: ["backofen", "backen", "mehl", "teig"], "Ernährung": ["ballaststoff", "eiweiss", "vitamin", "ernährung"],
  Kochen: ["backofen", "kochen", "schneiden", "pfanne", "anbraten", "dünsten", "gemüse"], Rezepte: ["rezept", "zutaten", "zubereitung", "esslöffel", "teelöffel", "prise", "mehl", "zucker", "butter", "dl", "el", "tl"],
  "Frühstück": ["müesli", "haferflocken", "brötchen"], Desserts: ["kuchen", "torte", "schokolade", "glace", "dessert"], Drinks: ["cocktail", "sirup", "limonade", "wein"], Hauptgerichte: ["braten", "eintopf", "pasta", "sauce"],
  Schlaf: ["schlaf"], Bewegung: ["sport", "training"], "Bücher": ["buch", "roman"], Musik: ["konzert", "album"],
};

// Bündel: Hauptwörter, die nichts über den Inhalt sagen, und Wörter, die nur am Satzanfang gross stehen
const NO_BUNDLE = new Set(("jahr jahre jahren tag tage tagen woche wochen monat monate monaten zeit zeiten stunde stunden minute minuten sekunden uhr morgen abend mittag nacht mensch menschen leute person personen frau frauen mann männer prozent franken euro million millionen gramm liter kilo deziliter esslöffel teelöffel prise zutaten zutat rezept rezepte zubereitung portion portionen artikel thema themen beispiel beispiele teil teile frage fragen antwort grund gründe ende anfang ding dinge fall fälle form art arten weg wege zahl zahlen menge mengen anzahl seite seiten bild bilder text titel hilfe tipp tipps idee ideen problem probleme lösung ergebnis folge folgen möglichkeit rolle hand hände kopf auge augen stelle ort orte haus platz welt land länder stadt leben arbeit sache wert werte grösse höhe hälfte viertel stück stücke montag dienstag mittwoch donnerstag freitag samstag sonntag januar februar märz april mai juni juli august september oktober november dezember alltag aufwand übersicht vergleich studie studien forschung experten expertin fachleute leiterin leiter autor autorin foto redaktion zeitung ausgabe " +
"der die das den dem des ein eine einer eines einem einen er sie es wir ihr ihnen ihre ihren ihrem ihrer sein seine seinen unser unsere und oder aber denn doch wer was wann wie warum weshalb wo woher wohin welche welcher welches für mit ohne von vom zum zur bei nach vor aus auf an am im in ins über unter zwischen gegen durch seit bis während wegen trotz wenn weil dass ob als auch noch nur nicht kein keine keinen mehr sehr so dann danach dort hier heute gestern jetzt immer nie alle alles viele viel wenig wenige manche einige andere jeder jede jedes dieser diese dieses diesen man sich ist sind war waren wird werden wurde hat haben kann können muss müssen soll sollte darf entscheidend wichtig dazu davon dabei deshalb darum zudem ausserdem allerdings trotzdem vielleicht etwa rund fast ganz neue neuer neues neuen grosse grosser grosses kleine kleiner gute guter gutes beste erste ersten zweite zweiten drei vier fünf sechs sieben acht neun zehn zwei").split(" "));
const BUNDLE_EMOJI = { zwiebel: "🧅", knoblauch: "🧄", haferflock: "🥣", brot: "🍞", sauerteig: "🍞", zitron: "🍋", kas: "🧀", tomat: "🍅", kartoffel: "🥔", karott: "🥕", rubli: "🥕", apfel: "🍎", schokolad: "🍫", kuch: "🍰", kaffe: "☕", tee: "🍵", wein: "🍷", fisch: "🐟", pilz: "🍄", kurbis: "🎃", nuss: "🥜", salat: "🥗", supp: "🍲", nudel: "🍝", pasta: "🍝", reis: "🍚", fleisch: "🥩", butter: "🧈", honig: "🍯", winter: "❄️", sommer: "☀️", fruhling: "🌷", herbst: "🍂", vorrat: "🫙", garten: "🪴", rose: "🌹", baum: "🌳", velo: "🚲", bahn: "🚆", auto: "🚗", wander: "🥾", energi: "⚡", strom: "⚡", wasser: "💧", geld: "💶", kind: "🧒", hund: "🐕", katz: "🐈", buch: "📚", schlaf: "😴", herz: "❤️", eiweiss: "💪" };
