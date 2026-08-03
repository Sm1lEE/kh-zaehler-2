# Die Tagesansicht hat drei Zonen und die Leitzahl oben

Die Startseite besteht aus **Kopf, Liste und Band**, in dieser Reihenfolge von oben nach unten. Der
**Tagesverbrauch steht oben und groß**, mit einem Balken und einer **Ziellinie** darin. Die Liste
darunter ist **chronologisch**, immer. Das Kachelband unten ist im Ruhezustand **eine waagrechte
Reihe**, aufklappbar zu einem Gitter.

Am Gerät geprüft wurden vier Fassungen (Branch `prototype/tagesansicht`), die sich in fünf Punkten
gleichzeitig widersprachen. Diese hier ist keine davon: sie ist A's Kopf und Liste, ergänzt um C's
waagrechte Bandreihe und B's Ausklappen.

## Die Leitzahl steht oben, und sie bewertet nicht

```ts
/** Same sentence in both directions, in neutral grey — never a colour, never a sign. */
const targetLine = (total: number, target: number | null): string | null => {
  if (target === null) return null
  return total > target ? `${total - target} g über dem Ziel` : `${target - total} g bis zum Ziel`
}

/** The bar grows past the target line; the scale stretches instead of clamping at 100 %. */
const barScale = (total: number, target: number) => Math.max(total, target)
```

Damit ist die Frage eingelöst, die ADR 0009 ausdrücklich offen gelassen hat („Die Darstellung der
Überschreitung entscheidet die Tagesansicht"). Die **Überschreitung wird benannt, nicht signalisiert**:
Der Balken läuft über die Ziellinie hinaus, die Skala dehnt sich mit, und darunter steht derselbe
sachliche Satz wie in der anderen Richtung. Eine Farbe ab der Ziellinie wäre der Punkt, an dem aus der
weichen Latte ein Signal wird — und dieselbe Zurückhaltung hat ADR 0011 dem Verlauf bis in die
Markierung von „heute" abverlangt.

Die Differenz wird **beziffert**, nicht nur gezeigt, weil sie beim Dosieren die eigentlich nützliche
Zahl ist. Sie kostet eine Zeile und keine Deutung.

**BE/KE stehen hier nicht.** Der Zielwert wird in Gramm gesetzt (ADR 0009); eine zweite Skala neben
der Leitzahl hätte kein Ziel, gegen das sie zu lesen wäre. Die Anzeigeeinheit gehört dorthin, wo eine
Menge entschieden wird — ins Mengen-Blatt (ADR 0020).

## Die Chronologie ist die eine Ordnung, das Etikett bildet Läufe

```ts
type LabelRun = {
  label: MealLabel | null
  entries: Entry[]
  total: number // subtotal; only rendered when label !== null
}

/** Chronology is never reordered (ADR 0008). Adjacent entries sharing a label form a run. */
const labelRuns = (entries: Entry[]): LabelRun[] => // entries already sorted by eatenAt
  entries.reduce<LabelRun[]>((runs, entry) => {
    const open = runs.at(-1)
    if (open && open.label === (entry.mealLabel ?? null)) {
      open.entries.push(entry)
      open.total += entry.carbs
      return runs
    }
    return [...runs, { label: entry.mealLabel ?? null, entries: [entry], total: entry.carbs }]
  }, [])
```

Ein Lauf mit Etikett trägt eine Überschrift mit Zwischensumme, ein Lauf ohne Etikett steht schlicht da.
Das gibt dem optionalen Etikett einen **Zweck**, ohne die Zeit zu verbiegen: Wer ein Etikett setzt,
bekommt eine Zwischensumme; wer keines setzt, verliert nichts.

Verworfen wurde die **Gruppierung nach Etikett** in fester Reihenfolge (Frühstück → Mittag → Abend →
Snack, Rest in einen letzten Topf). Sie sieht an einem durchgängig etikettierten Tag aufgeräumter aus
und lügt an jedem anderen: Der Traubenzucker um 3 Uhr landet am Ende des Tages, obwohl ADR 0008 den
Zeitpunkt gerade zur fachlichen Tatsache gemacht hat. Ein Etikett, das die Zeit überstimmt, ist keine
Beschriftung mehr, sondern eine zweite Ordnung.

## Das Band: eine Reihe, die sich zum Gitter öffnet

Im Ruhezustand **eine waagrechte Reihe**, seitlich durch die ganze Vorschlagsreihenfolge wischbar
(ADR 0010), darüber „Suchen". Ein **Griffstreifen über die ganze Breite** klappt sie zum **4 × 2-Gitter**
der ersten sieben plus „Neu" auf.

Das löst die Abwägung, die ADR 0018 ausdrücklich offen gelassen hat — „Band und Tag teilen sich eine
Bildschirmhöhe" —, und zwar zugunsten des Tages: im Ruhezustand kostet das Band **eine** Kachelhöhe,
nicht zwei. Ein dauerhaftes 4 × 2-Gitter war die ruhigste Fassung und ist daran gescheitert, dass es
rund 150 px dauerhaft besetzt, auch an einem Tag mit elf Einträgen — und dass die Ansicht zeigen soll,
was heute gegessen wurde.

**Aufklappen gibt Übersicht, nicht Reichweite.** Das ist kein Versehen: die Reihe erreicht durch
Wischen bereits alles, das Gitter zeigt nur die ersten sieben auf einmal. Wer weiter hinten sucht,
sucht (ADR 0021). Der Griffstreifen ist absichtlich die ganze Breite breit — die schmale Fassung des
Prototyps war am Gerät zu klein.

## Der Tagwechsel ist ein Pfeil, keine Geste

`‹ Datum ›` im Kopf. Am heutigen Tag bleibt `›` **stehen und wird gedimmt**, statt zu verschwinden.
Beide Pfeile haben **feste Breiten**, das Datum sitzt in einer `flex-1`-Box mittig dazwischen — sonst
wandern die Pfeile mit der Länge des Datums, und genau das ist am Gerät aufgefallen. Ein Bedienelement,
das seinen Platz wechselt, ist keines.

**Kein waagrechtes Wischen für den Tagwechsel.** Das Band wischt jetzt selbst waagrecht; zwei
Waagrecht-Gesten auf einem Bildschirm, deren Bedeutung davon abhängt, wo der Finger aufsetzt, sind
eine Kollision, auch in getrennten Bereichen. Für weiter zurück ist der Verlauf zuständig (ADR 0011);
der Pfeil ist der Nahweg für den häufigen Nachtrag „gestern das Abendessen vergessen".

## Considered Options

**Die Leitzahl unten, direkt über dem Band.** Der Gedanke war, die Zahl dorthin zu setzen, wo der
Daumen beim Erfassen ohnehin liegt — sie zählt nach dem Sichern hoch (ADR 0018), und der Blick müsste
nicht nach oben wandern. Am Gerät verworfen: eine Kopfzahl liest sich als Überschrift des Tages, eine
Fußzahl als Nebenprodukt des Bandes.

**Der Ring.** Als Form die interessanteste Fassung und an ihrem Platzverbrauch gescheitert — ein Ring
braucht Fläche in beiden Richtungen, wo ein Balken eine Zeile braucht. Dazu ein Fehler, den erst der
Schalter „kein Zielwert" sichtbar gemacht hat: Ein Ring macht den Zielwert zum **Maßstab**, und ohne
Zielwert bleibt eine leere Scheibe übrig. ADR 0009 nennt „kein Zielwert" einen normalen Dauerzustand,
und ADR 0011 hat den Zielwert aus genau diesem Grund zur *Überlagerung* erklärt, nicht zum Maßstab.

**Die Summe am Fuß der Liste** („Kassenzettel"). Sachlich am schönsten begründet, weil eine Summe
unter ihre Posten gehört und der Tag dort nach ADR 0004 sichtbar aufgeht. Verworfen, weil die einzige
Rückmeldung nach dem Sichern der **hochzählende Tagesverbrauch** ist (ADR 0012, ADR 0018): steht die
Summe am Fuß, scrollt die Bestätigung aus dem Bild, und man müsste die Zahl ein zweites Mal in den
Kopf setzen. Zwei Orte für eine Leitzahl.

**Ein 14-Tage-Streifen unter der Leitzahl.** Der Versuch, den Verlauf nicht auf einen eigenen
Bildschirm zu verbannen. Als überflüssig verworfen: er kostet Höhe, die dem Tag und dem Band fehlt,
und der Verlauf ist nach ADR 0011 ohnehin ein Ort, den man aufsucht — nicht einer, den man im
Vorbeigehen streift.

**Der leere Tag mit Vortagszahl** („Vortag: 196 g"). Verworfen, weil er den Vergleich durch die
Hintertür einführt, den ADR 0011 für jede Kennzahl abgelehnt hat — und weil er bei einer **Lücke**
schweigen müsste, damit aus „nichts erfasst" nicht „0 g gegessen" wird. Stattdessen steht dort der
heute geltende Zielwert: die einzige Zahl, die morgens etwas nützt und nichts behauptet.

## Consequences

- **Die Ansicht hat keinen eigenen Ladezustand.** Nach ADR 0012 liegt der ganze Bestand im
  Arbeitsspeicher; `dailyTotal`, die Liste und die Läufe rechnen synchron. Auch der Sprung in einen
  weit zurückliegenden Tag lädt nichts nach.
- **Der Zielwert wird je Tag nachgeschlagen**, nicht global: ein vergangener Tag zeigt den Zielwert,
  der damals galt (ADR 0009). Das gilt auch für die Zeile „… bis zum Ziel".
- **Ein Lauf ist abgeleitet**, kein Datensatz und kein Schlüssel im Export. Wer ein Etikett ändert,
  ändert damit die Läufe — auch die der Nachbarn, wenn dadurch zwei Läufe zusammenfallen.
- **Die Zwischensumme eines Laufs ist keine Kennzahl.** Sie summiert bereits gerundete Einträge und
  geht damit nach ADR 0004 auf, genau wie der Tagesverbrauch. Ein Lauf ohne Etikett bekommt keine.
- **Das Band kostet dauerhaft eine Kachelhöhe.** Der gesparte Einstieg aus ADR 0018 wird weiter mit
  Fläche bezahlt, nur mit weniger. Ganz verschwinden kann das Band nicht, ohne die Entscheidung
  aufzugeben.
- **Zwei Zustände des Bandes sind ein Zustand mehr, als es gab.** Er ist nicht gespeichert: nach jedem
  Start liegt das Band eingefahren da. Etwas anderes wäre eine Einstellung, die niemand gesetzt hat.
- **Der Nachtrag landet auf dem angesehenen Tag** mit der aktuellen Uhrzeit. Wie man einen Eintrag
  umdatiert, entscheidet #17.
