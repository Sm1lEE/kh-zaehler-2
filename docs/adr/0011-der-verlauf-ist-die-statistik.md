# Der Verlauf ist die Statistik

Die App rechnet **keine Kennzahlen** aus. Es gibt keinen Durchschnitt, keine Bilanz „Tage im
Ziel", keine Rangliste der häufigsten Lebensmittel, keine Verteilung über den Tagesverlauf und
keine Serie. Was die Rückschau leistet, leistet **ein einziges Bild**: ein Kalendergitter, in dem
jeder Tag als Balken vor einer Ziellinie steht.

Der **Verlauf** ist dabei nicht ein Aussichtspunkt neben der Erfassung, sondern zugleich der
einzige Weg in einen vergangenen Tag. Ein Tag im Gitter ist antippbar und führt in die
Tagesansicht genau dieses Tages. „Statistik" ist kein eigener Ort.

```ts
type DayCell = {
  day: string // 'YYYY-MM-DD', the date part of eatenAt (ADR 0008)
  total: number | null // dailyTotal; null means nothing was ever recorded for this day
  target: number | null // the target in force on that day (ADR 0009)
}

/** One fixed scale for the whole history, so bar heights mean the same in every month. */
const historyScale = (cells: DayCell[]): number =>
  Math.max(...cells.map((cell) => cell.total ?? 0), 1)

const HISTORY_HEADROOM_MONTHS = 1 // room to backfill days before the first entry
```

Das Gitter trägt **sieben Wochentagsspalten** und läuft senkrecht durch, mit Monatsüberschriften
statt Monatsgrenzen. Die Zelle zeigt **Datum, Balken und Ziellinie — keine Grammzahl**.

## Considered Options

### Verworfene Kennzahlen

Jede vorgeschlagene Kennzahl ist entweder unzuverlässig, an anderer Stelle schon erledigt oder
folgenlos. Das ist der eigentliche Grund für dieses ADR: nicht Sparsamkeit, sondern dass keine
von ihnen ihre Berechtigung nachweisen konnte.

**Durchschnittlicher Tagesverbrauch.** Verworfen, weil die App **Vollständigkeit nicht erkennen
kann**. Sie unterscheidet „nichts erfasst" von „etwas erfasst", aber nicht „teilweise erfasst"
von „vollständig erfasst": wer das Frühstück einträgt und das Abendessen vergisst, erzeugt einen
Tag mit 60 g, der aussieht wie ein echter Tag und den Durchschnitt still nach unten zieht. Jeder
Mittelwert wäre damit eine Untergrenze, die als Messwert dasteht. Nachzufragen („war dieser Tag
vollständig?") schafft eine zweite Wahrheit neben den Einträgen und eine Pflicht, die niemand
erfüllt.

**Häufigste Lebensmittel.** Verworfen, weil es sie schon gibt: die **Vorschlagsreihenfolge** nach
ADR 0010 sortiert die Lebensmittelliste nach Einträgen im 30-Tage-Fenster. Das *ist* die
Rangliste, und sie steht dort, wo sie etwas bewirkt — beim Erfassen. Eine zweite Ansicht
derselben Ordnung wäre Dopplung mit eigener Pflege.

**Tage im Ziel, Abweichung vom Zielwert, Serie.** Verworfen, weil sie die **weiche Obergrenze aus
ADR 0009 wieder hart machen**. Die Ziellinie in der Zelle sagt „darüber" oder „darunter" auf einen
Blick; daraus `12 von 18` zu machen, verwandelt eine Latte in eine Bilanz. Bei der Serie ist es am
schärfsten: sie reißt um Mitternacht — genau das Tor, das ADR 0009 abgelehnt hat — und sie reißt
auch dann, wenn nur die Erfassung ausblieb. Damit bestrafte sie das Nicht-Protokollieren, nicht
das Essen.

**Verteilung über den Tagesverlauf.** Die einzige, die nirgends sonst steht, und trotzdem
verworfen: sie ist in dieser App **folgenlos**. „Ich esse abends das Meiste" führt zu keiner
Handlung, die ein Kohlenhydratzähler stützen kann — dafür bräuchte er Insulin und Blutzucker, und
die sind ausdrücklich außerhalb des Zuschnitts. Für den bloßen Blick genügt die chronologische
Tagesliste.

**Abdeckung („erfasst an 18 von 31 Tagen").** Diese Zahl war die beste von allen, weil sie nicht
bewertet und die anderen erst lesbar macht. Sie fällt mit ihnen: ohne Durchschnitt gibt es keinen
Nenner, den sie offenlegen müsste.

### Verworfene Formen

**Balkenreihe der letzten 30 Tage plus Tagesliste.** Stark im Größenvergleich, aber der
Wochentags-Rhythmus bleibt darin unsichtbar, und ein Datum nachzuschlagen heißt, hunderte Zeilen
zu scrollen. Ein Kalendergitter zeigt den Rhythmus **gratis** — die Spalten *sind* die Wochentage
—, und ADR 0009 hält ausdrücklich fest, dass „samstags isst man anders" ein echter Fall ist; dort
wurde er nur als *Zielwert* verworfen, nicht als Beobachtung.

**Kalendergitter als nackte Zahlenmatrix.** Verworfen, weil 30 Zahlen nicht verglichen, sondern
gelesen werden müssen. Der Balken in der Zelle holt den Größenvergleich zurück, den ein Gitter
allein verliert.

**Datum und Grammzahl gemeinsam in der Zelle.** Verworfen: bei „14" über „217" ist auf einen
Blick nicht erkennbar, welche Zahl das Datum ist. Das Datum muss in einem Kalender stehen, also
geht die Grammzahl — und sie geht leicht, weil Präzision keinen Blick braucht, sondern einen
Fingertipp. Der führt in die Tagesansicht, wo der genaue `dailyTotal` **mit seinen Einträgen**
steht; genau dort soll die Summe nach ADR 0004 sichtbar aufgehen, was eine 51 px breite Zelle
ohne die Teile nicht leistet.

**Umschalter zwischen Monats- und Wochenansicht.** Verworfen, weil **die Woche im Monatsgitter
schon sichtbar ist — sie ist eine Zeile**. Der Zoom auf eine Zeile bringt größere Balken, aber
keine neue Information, und der Fall, den er erleichtern würde (sieben Nachbartage vergleichen),
ist der, in dem das Gitter ohnehin gut ist. Die Zoomleiter existiert bereits und heißt
**Monat → Tag**. Dazu müsste jede Größe für zwei Zeiträume definiert werden, und der Umschalter
wäre Zustand mit einer Standardwahl.

**Skala je Monat (Maximum des angezeigten Monats).** Zunächst vorgesehen, dann verworfen: mit dem
Wegfall aller Kennzahlen ist „Monate vergleichen" das **einzige** Werkzeug für den langen Blick.
Eine je Monat neu gesetzte Skala macht genau diesen Vergleich zur Lüge — derselbe 200-g-Tag stünde
in einem ruhigen Monat hoch und in einem schweren niedrig.

**Skala gegen den Zielwert.** Verworfen, weil „kein Zielwert" nach ADR 0009 ein normaler
Dauerzustand ist; dann fehlte jede Skala. Der Zielwert ist deshalb **Überlagerung, nicht Maßstab**
— die Darstellung spricht mit und ohne ihn dieselbe Sprache.

**Rollendes 30-Tage-Fenster als Zeitraum.** Gegenstandslos geworden: ohne Kennzahlen gibt es
keinen Zeitraum, über den gerechnet wird. Das Anliegen — „die letzten 30 Tage sehen, auch wenn sie
über zwei Monate laufen" — erfüllt das durchlaufende Gitter kostenlos.

**Seitliches Blättern Monat für Monat.** Verworfen, weil der Monat hier ein Darstellungsraster ist
und keine Tatsache: der Körper kennt keine Monatsgrenze. Seitliches Blättern macht aus dieser
Bedeutungslosigkeit eine Wand.

**Ein Kalender-Picker neben dem Verlauf** und **ein freier Datumsbereich.** Verworfen als zweite
Tür in denselben Raum beziehungsweise als viel Bedienoberfläche für eine Frage, die niemand
zweimal stellt.

## Consequences

- **Ein leerer Tag ist eine Lücke, nie eine Null.** Bei einem Diabetiker ist ein Tag mit
  wirklich 0 g praktisch unmöglich; „0" wäre eine falsche Behauptung. Die Zelle trägt ihr Datum
  ohne Balken.
- **Drei leere Zustände müssen unterscheidbar bleiben:** Zukunft und Tage vor dem ersten Eintrag
  gedimmt, Lücke mitten in der Nutzung normal dargestellt. Nur die dritte ist eine Information.
- **Antippbar ist jeder vergangene Tag, auch ein leerer** — er führt in eine leere Tagesansicht,
  in der nachgetragen werden kann. Zukunftstage sind nicht antippbar.
- **Der Verlauf reicht bis zum ersten Eintrag zurück, plus `HISTORY_HEADROOM_MONTHS`.** Ein
  harter Anschlag am ersten Eintrag wäre eine Sackgasse für das Nachtragen früherer Tage; ein
  Monat Luft kostet nichts und ersetzt keine endlose graue Fläche.
- **Chronologisch, Älteres oben; der Verlauf öffnet unten auf heute.** Ein Monat wird von oben
  nach unten gelesen; diese Richtung umzudrehen und die Tage darin trotzdem vorwärts laufen zu
  lassen, wäre widersprüchlich. **Heute** ist durch Ring oder Fettung markiert, nicht durch
  Farbe — die App bewertet nicht.
- **Ein einzelner Ausreißer drückt alle Balken flach.** Eine Feier mit 600 g setzt die Skala
  dauerhaft hoch. Die Abhilfe steht bereit und ändert nichts an dieser Entscheidung: `historyScale`
  auf das 95. Perzentil setzen und die wenigen Tage darüber oben auslaufen lassen.
- **Die Skala verschiebt sich bei jedem neuen Höchstwert.** Alle Balken werden dann etwas
  niedriger, ohne dass sich ein Wert geändert hat. Hingenommen: das passiert selten und
  gleichmäßig.
- **„Ist es über ein halbes Jahr besser geworden?" bekommt keine Zahl.** Beantwortet wird das
  durch Zurückscrollen und Bilder vergleichen. Gröber als eine Trendzahl — und ehrlicher, weil
  eine Trendzahl aus lückenhaft erfassten Tagen die falsche Antwort mit Nachdruck gäbe.
- **Der Verlauf ist vollständig abgeleitet.** Es liegt kein Byte anders im Speicher, kein
  Schlüssel im Export. Jede Form hier — Wochenansicht, Kennzahl, seitliches Blättern — ist ohne
  Migration nachrüstbar, im Gegensatz zu den Entscheidungen über Persistenz und Exportformat.
- **`USAGE_WINDOW_DAYS` bleibt allein bei der Vorschlagsreihenfolge.** Der Gedanke, dieselben 30
  Tage auch für die Statistik zu nutzen, damit die App *einen* Begriff von „letzter Zeit" hat,
  entfällt mit den Kennzahlen. Die beiden Zahlen tun verschiedene Dinge.
