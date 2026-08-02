# Eine Liste, eine abgeleitete Vorschlagsreihenfolge

Es gibt genau **eine Lebensmittelliste**, und darin genau **eine Reihenfolge**. Favoriten sind
keine zweite Ansicht, zu der man wechselt, sondern eine Eigenschaft, die ein Lebensmittel nach
oben zieht. Die Suche ist dieselbe Liste, nur gefiltert — sie ändert nichts an der Reihenfolge.

Die **Vorschlagsreihenfolge** hat vier Klauseln und ist vollständig abgeleitet; nichts an ihr
wird gespeichert:

1. **gepinnt** — alphabetisch
2. **im Nutzungsfenster benutzt** — Anzahl der Einträge der letzten 30 Tage, absteigend; bei
   Gleichstand die jüngere Nutzung zuerst
3. **früher benutzt** — zuletzt benutzt, absteigend
4. **nie benutzt** — alphabetisch

```ts
const USAGE_WINDOW_DAYS = 30 // the one tuning screw: derived only, so no migration to change it

type Usage = {
  recentCount: number // entries whose day falls within the window
  lastUsedAt: string | null // 'YYYY-MM-DD' of the most recent entry, ever
}

const layerOf = (food: Food, usage: Usage): 0 | 1 | 2 | 3 =>
  food.isFavorite ? 0 : usage.recentCount > 0 ? 1 : usage.lastUsedAt ? 2 : 3

const byName = (a: Food, b: Food) => a.name.localeCompare(b.name, 'de')
const byLastUsed = (a: Usage, b: Usage) => (b.lastUsedAt ?? '').localeCompare(a.lastUsedAt ?? '')

const orderFoods = (foods: Food[], usageOf: (foodId: string) => Usage): Food[] =>
  [...foods].sort((a, b) => {
    const [ua, ub] = [usageOf(a.id), usageOf(b.id)]
    const [la, lb] = [layerOf(a, ua), layerOf(b, ub)]
    if (la !== lb) return la - lb
    if (la === 1) return ub.recentCount - ua.recentCount || byLastUsed(ua, ub)
    if (la === 2) return byLastUsed(ua, ub)
    return byName(a, b) // favorites and never-used alike
  })
```

Beide Mechaniken stehen nebeneinander, weil keine für sich reicht. Die Automatik begräbt das
**Seltene-aber-Dringende**: Traubenzucker braucht man selten, aber dann mit einer Hand um drei
Uhr nachts — die Nutzungsstatistik sortiert ihn genau dann nach unten, wenn er oben stehen muss.
Das Pinnen allein wäre umgekehrt eine Liste, die man drei Wochen lang pflegt.

Der Favorit merkt sich dabei **nichts**. Er trägt keine Grammzahl und keine Portion; statt eines
Ein-Tap-Favoriten gibt es die **Vorbelegung**, die für *jedes* Lebensmittel wirkt:

```ts
const prefillFor = (foodId: string, entries: Entry[]): Prefill | null => {
  const last = latestEntryOf(entries, foodId)
  return last ? { grams: last.grams, portion: last.portion } : null
}
```

Sie liest den letzten `Entry` zu dieser `foodId` — der trägt den Snapshot nach ADR 0001 bereits —
und veraltet deshalb nie: wer von zwei auf drei Scheiben wechselt, bekommt beim übernächsten Mal
drei angeboten, ohne etwas gepflegt zu haben.

## Considered Options

**Zwei getrennte Listen** — eine Favoritenansicht als Startpunkt, die Suche daneben. Verworfen,
weil dieselbe Entscheidung dann an zwei Orten getroffen werden muss (was steht drin, wie groß,
was beim Kaltstart) und der Nutzer zwischen zwei Orten wählen muss, an denen dieselben
Lebensmittel stehen. Als eine Sortierung lösen sich drei Teilfragen von selbst auf: Kaltstart ist
schlicht die alphabetische Liste, eine Größe gibt es nicht, und das Verhältnis zur Suche ist
Identität.

**Nur Automatik, ohne Pinnen.** Verworfen am Traubenzucker-Fall: sie kann nichts wissen, was
selten vorkommt und trotzdem sofort greifbar sein muss.

**Nur manuelles Pinnen.** Verworfen, weil es die Pflegearbeit für den Normalfall verlangt, den
die Nutzung ohnehin kennt.

**Nutzung über die ganze Historie gezählt.** Stabil bis zur Erstarrung — was 2026 gegessen wurde,
stünde 2029 noch oben. Das gleitende Fenster vergisst von selbst und erledigt damit nebenbei den
Ausschluss.

**Verschiedene Tage statt Einträge zählen.** Verworfen: Milch dreimal täglich im Kaffee *ist*
wichtiger als Brot einmal täglich, und die Rohzahl bildet genau das ab. Sie zählt ohnehin
Griffe, nicht Gramm — „3 Scheiben" ist nach ADR 0003 **ein** Eintrag mit `count: 3`.

**Nur zuletzt benutzt (Recency).** Verworfen, weil es rauscht: der Kuchen von der Feier gestern
stünde heute über dem täglichen Brot.

**Strikt alphabetisch unterhalb des Fensters**, ohne die Klausel „früher benutzt". Verworfen,
weil das Fenster damit eine Klippe wäre statt einer Rampe — gestern Platz 2, heute zwischen
Amaranth und Zwieback. Die Klausel kostet nichts: `lastUsedAt` fällt bei der Vorbelegung ohnehin
an. Sie ist auch nicht kosmetisch, denn die Suche sortiert nach derselben Regel.

**Ein einstellbares Nutzungsfenster.** Verworfen, weil niemand die Frage beantworten kann, ohne
das Ranking-Modell im Kopf zu haben — der Regler legt ein Implementierungsdetail auf den Tisch.
Der Einsatz ist klein (nur die mittlere Klausel sortiert schlechter), und die Person, die drehen
würde, ist dieselbe, die die Konstante ändern kann. Dieselbe Streichung wie bei der verstellbaren
Tagesgrenze in ADR 0008.

**Manuell sortierbare Favoriten (Drag & Drop)** und **eine Obergrenze für Favoriten.** Beides
verworfen: Drag & Drop ist ein `sortOrder`-Feld samt Neuindizierung und Touch-Interaktion für
eine Liste von etwa fünf Einträgen; eine Obergrenze wäre eine willkürliche Zahl mit
Fehlermeldung, deren Schaden selbstverschuldet und selbstheilend ist. `sortOrder` bleibt rein
additiv nachrüstbar.

**Eine Grammzahl am Favoriten** oder ein eigenes Konzept **Schnelleintrag**. Verworfen, weil
beides zwei Klassen von Lebensmitteln schafft — mit und ohne Gedächtnis — und still veraltet.
Ein Schnelleintrag wäre zusätzlich ein dritter Datensatztyp neben `Food` und `Entry`, mit eigener
Pflege-Oberfläche, eigenem Löschverhalten und eigenen Schlüsseln im Export.

**Ein dritter Zustand „unterdrückt".** Verworfen, weil es ihn schon gibt: ADR 0005 macht jedes
Lebensmittel wirklich löschbar, und das Verzeichnis der je ausgelieferten IDs hält Gelöschtes
dauerhaft draußen. Ein zweiter, schwächerer Löschmechanismus wäre ein weiteres Feld, eine weitere
Klausel und eine weitere Erklärung.

**Mitgelieferte Favoriten in der Startliste.** Verworfen, weil sie Nutzerzustand wären, den der
Lieferant schreibt: der Abgleich ist nach ADR 0005 additiv und idempotent, dürfte aber nichts
wieder setzen, was der Nutzer gelöst hat. Es bräuchte ein **zweites Verzeichnis** „bereits
angewandte Favoriten" — eine Maschinerie für die Bequemlichkeit der ersten Tage, deren Vermutung
meistens danebenläge.

**Ein eigener Bestand `favorites`** statt eines Feldes, wie ihn das Domänenmodell ursprünglich
vorsah (`{ foodId, since }`). Seine Begründung war, dass die Startliste beim App-Update ersetzt
wird und jeder darauf geschriebene Nutzerzustand verlorenginge — genau diese Prämisse hat ADR
0005 gestrichen. Übrig bliebe ein zweiter Store, ein zweiter Export-Schlüssel und die Kaskade als
handgeschriebene Regel; `since` liest wegen der alphabetischen Reihenfolge ohnehin niemand.

## Consequences

- **`isFavorite` ist ein Feld am Lebensmittel.** Es kehrt die dünne Beziehung aus dem
  Domänenmodell um. Die Kaskade beim Löschen entfällt als Regel und wird Struktur: das
  Lebensmittel löschen nimmt den Favoriten mit, weil er daran hängt.
- **Der Vergleich mit der Referenzkopie läuft über die ausgelieferten Felder** — `name`,
  `carbsPer100g`, `portions` —, nicht über den ganzen Datensatz. Sonst machte Pinnen aus einem
  mitgelieferten Lebensmittel eine **Korrektur**, und die App meldete „von dir geändert" für eine
  Sternchen-Markierung. Das präzisiert die Herkunftsableitung aus ADR 0006 und gilt für jedes
  weitere nutzereigene Feld, das später an ein Lebensmittel kommt.
- **`isFavorite` gehört in den Export.** Ohne es wäre nach einem Gerätewechsel die einzige
  manuell gepflegte Struktur der App verloren, während die abgeleiteten Klauseln sich aus den
  importierten Einträgen von selbst wieder aufbauen.
- **Das Fenster misst über den Datumsteil von `eatenAt`** (ADR 0008), 30 Kalendertage
  einschließlich heute. Es rechnet nicht mit Momenten, sondern mit Tagen — dieselbe Größe, gegen
  die auch der Zielwert bewertet wird.
- **`USAGE_WINDOW_DAYS` ist ohne Migration änderbar.** Die Reihenfolge ist reine Ableitung; es
  liegt nichts Gespeichertes an ihr. Der Unterschied zu den Export-Schlüsseln ist beabsichtigt:
  dort kostet ein späteres Umbenennen eine Migration, hier eine Zeile.
- **Die mittlere Klausel verschiebt sich still zwischen zwei App-Starts.** Muskelgedächtnis auf
  eine Position trägt nur in der Favoriten-Klausel. Bewusst hingenommen — das ist der Grund,
  warum es die Klausel gibt.
- **Die Vorbelegung kann nach einem Ausreißer danebenliegen.** Einmal 300 g Kuchen heißt beim
  nächsten Mal 300 g im Feld. Ein Tippen zum Korrigieren, billiger als jede Alternative.
- **Ohne Eintrag gibt es keine Vorbelegung.** Ein Lebensmittel, das noch nie erfasst wurde, wird
  mit leerem Grammfeld geöffnet; was die Oberfläche dort anbietet — etwa die erste Portion —
  entscheidet der Erfassungs-Flow, nicht dieses ADR.
- **Der Kaltstart ist die alphabetische Liste** samt Suchfeld: die App weiß noch nichts. Was ihn
  erträglich macht, ist die Suche, nicht die Sortierung.
- **Die Suche entscheidet nur noch das Treffen, nicht das Ranking.** Welche Eingabe welches
  Lebensmittel trifft — Umlaute, Tippfehler, Synonyme, der Umgang mit Dubletten — bleibt offen;
  die Reihenfolge der Treffer steht hier.
