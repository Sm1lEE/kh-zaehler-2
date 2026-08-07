# Ein Blatt für Anlegen und Korrigieren

Es gibt **ein** Mengen-Blatt, und es hat zwei Modi. Ein Tipp auf eine Kachel öffnet es zum Anlegen, ein
Tipp auf eine Zeile der Tagesliste zum Korrigieren. **Löschen liegt darin**, nicht in einer Geste und
nicht in einem Menü.

Der Satz, der drei Gegenentwürfe erschlägt, kommt vom Anwender: *„Eine einheitliche UI für Anlegen und
Editieren halte ich für besser."* Das ist dieselbe Regel, mit der ADR 0018 den Erfassungs-Einstieg
abgeschafft hat — für jede Sache genau einen Weg —, nur diesmal auf die Nachbearbeitung angewandt.

## Was das Blatt trägt

```ts
type SheetTarget =
  | { kind: 'new'; food: Food; day: string }
  | { kind: 'correct'; entry: Entry }

/** Correcting recomputes from the entry's own snapshot and rounds afresh (ADR 0001, ADR 0004). */
const correctedCarbs = (entry: Entry, grams: number) => carbsFor(grams, entry.carbsPer100g)

const GRAMS_STEP = 10 // fixed, in grams
const COUNT_STEP = 0.5 // in portions (ADR 0017)
```

Unverändert aus ADR 0017: das **Grammfeld ist immer offen, fokussiert und vorbelegt**, die Portion ist
eine untergeordnete Abkürzung, und Gramm zu tippen löst sie ab (ADR 0003). Der Fokus bleibt auch dann,
wenn er die Tastatur öffnet — die Folge daraus trägt ADR 0021.

Neu sind drei Dinge:

**Das ± ist kontextabhängig.** Hängt eine Portion am Eintrag, verstellt es die **Anzahl** in halben
Schritten — genau die Bedienung, die ADR 0017 vorgesehen hat. Hängt keine, verstellt es die **Gramm** in
festen 10-g-Schritten. Ein Bedienelement, dessen Bedeutung an der Portion hängt und dessen Beschriftung
sie jederzeit ausspricht (`−10 g`, oder `3 × 1 mittlere` zwischen den Knöpfen).

**Die Schrittweite ist fest und rastet nicht ein.** Wer 137 g gewogen und getippt hat, kommt mit `+` auf
147, nicht auf 140. Ein Stepper, der auf Vielfache schnappt, frisst eine gewogene Zahl — und Wiegen ist
nach ADR 0017 der Normalfall.

**Eine zusammengeklappte Zeile „+ Etikett"**, auch beim Anlegen. Damit ist das Mahlzeit-Etikett nicht
mehr nur nachträglich setzbar. Das **präzisiert ADR 0018**, der dem Overlay „nur Name, Grammfeld,
KH-Wert und die Portions-Abkürzungen" zugestanden hat: eine zugeklappte Zeile kostet keine
Aufmerksamkeit, und die vier Chips erscheinen erst auf einen Tipp.

**BE/KE stehen hier und nur hier**, neben den Kohlenhydraten des Eintrags — dort, wo eine Menge
entschieden wird. Die Leitzahl bleibt in Gramm (ADR 0019).

## Löschen mit einem Schritt Bestätigung

„Eintrag löschen" öffnet keinen Dialog, sondern ersetzt sich selbst durch „Wirklich löschen — kein
Papierkorb". Danach ist der Eintrag fort: keine Grabsteine, kein Papierkorb, kein Rückgängig (ADR 0014).
Der zweite Tipp ist der ganze Schutz, den es gibt, und deshalb sagt er, was er bedeutet.

## Considered Options

**Wischen zum Löschen, mit Rückgängig-Band.** Gebaut, am Gerät als „unnötig" verworfen. Die Begründung
ist die Zuarbeit aus #12: die **häufigste Änderung ist das Ändern, nicht das Löschen** — aufgetischt
100 g, übrig 20 g, korrigiert auf 80 g. Eine Geste für den seltenen Fall zu reservieren und den häufigen
auf einen Tipp zu legen, verteilt die Kosten falsch. Dazu ein Zweites: das Rückgängig hätte den
gelöschten Datensatz mit derselben ULID zurückgeschrieben und damit einen Zustand eingeführt, in dem ein
Eintrag „fort, aber noch da" ist — ADR 0014 hat Grabsteine ausdrücklich abgelehnt.

**Ein „⋯" je Zeile, das ein Aktionsblatt öffnet.** Sichtbarer als eine Geste und trotzdem verworfen: es
kostet **einen Tap mehr** auf dem häufigsten Griff der App. Ein Menü ist die richtige Form, wenn es viele
Handlungen gibt; hier sind es zwei, und eine davon ist die häufige.

**Ein Inline-Editor in der Zeile** mit ± direkt darin. Am Gerät als interessant befunden und an einem
konkreten Verlust gescheitert: er kann nur die Grammzahl verstellen, **nicht die Portionsmenge**. Wer
„3 × 1 mittlere" erfasst hat, verliert in der Zeile den Zugriff auf die Anzahl — und damit auf das, was
ADR 0017 als Gedächtnis für den Fall ohne Waage begründet hat. Ein zweiter, kleinerer Editor müsste alles
können, was das Blatt kann, oder er ist eine Falle.

**Schrittweite am aktuellen Wert bemessen** (unter 20 g ein Gramm, bis 100 g fünf, darüber zehn).
Verworfen, weil sie **nicht umkehrbar** ist: von 20 mit Schritt 5 auf 25 hinauf, von 25 mit Schritt 10 auf
15 hinunter. Ein Stepper, bei dem `+` und `−` nicht zueinander invers sind, fühlt sich kaputt an, und
niemand findet den Grund.

**Schrittweite einmal aus der Ausgangsmenge bestimmt** (etwa ein Zehntel, auf eine glatte Zahl gerundet)
und dann konstant. Umkehrbar und verhältnismäßig, und trotzdem verworfen — zugunsten der einfacheren
Regel. Der Grund ist ein Befund über den Wirkungsbereich: **der Kleinmengenfall läuft gar nicht über
diesen Stepper.** Traubenzucker (3 g je Plättchen), Butter und Zucker (5 g je TL) haben alle eine
Portion, dort verstellt ± die Anzahl. Der Gramm-Stepper arbeitet praktisch zwischen 30 und 500 g, und
dort ist 10 g fast immer richtig. Eine Regel, die nur in Fällen glänzt, die es nicht gibt, ist keine
bessere Regel.

**Das Etikett aus der Uhrzeit vorschlagen.** Verworfen, und zwar aus zwei Richtungen. Fachlich: die
Uhrzeit kann „Snack" nicht von „Abend" unterscheiden — ein Apfelsaft um 15 Uhr und ein spätes Abendessen
um 22 Uhr fallen beide falsch. Grundsätzlich: wenn das Etikett aus `eatenAt` ableitbar wäre, gehörte es
nach der Logik dieses Projekts **nicht in den Datensatz** (Tag, Herkunft, Vorschlagsreihenfolge und
Verlauf sind alle abgeleitet). Es ist aber nicht ableitbar, sondern nur ratbar — und ein geratener Wert,
der gespeichert wird, macht aus `CONTEXT.md`s „kein Etikett zu tragen ist ein normaler Zustand" eine
Ausnahme.

**Vier Etikett-Chips offen im Blatt.** Ein Tipp weniger und dauerhaft eine Zeile Bedienoberfläche in
jedem Erfassungsvorgang — auch in den vielen, in denen sie ungenutzt bleibt. Bei offener Tastatur ist
das genau die Höhe, die woanders fehlt (ADR 0021).

## Consequences

- **Die Korrektur rührt den Snapshot nicht an.** Geändert werden `grams`, `portion` und `mealLabel`; Name
  und KH-Wert bleiben, wie sie im Moment der Erfassung galten (ADR 0001). Die Kohlenhydrate werden aus
  `entry.carbsPer100g` neu gerechnet und **neu gerundet** (ADR 0004).
- **Die Gramm zu verstellen löst die Portion ab** — auch über die ± Knöpfe, weil sie in diesem Modus
  ohnehin nur erscheinen, wenn keine Portion hängt.
- **Ein Eintrag ohne Portion kann keine bekommen.** Die Abkürzungs-Pillen im Blatt stammen vom
  Lebensmittel; ist es gelöscht, zeigt das Blatt nur Gramm. Der Snapshot trägt trotzdem (ADR 0005).
- **Löschen ist nicht rückholbar**, und die Erfassung bietet weiter kein Rückgängig (ADR 0018). Ein
  versehentlich gesicherter Eintrag wird hier gelöscht, mit zwei Tipps.
- **Das Blatt wird höher als das aus #12.** Grammfeld, Abkürzungen, Anzahl-Stepper, Etikett-Zeile und
  „Sichern" — bei offener Tastatur ist das eng, und deshalb ist die Positionierung über der Tastatur
  keine Feinheit, sondern Voraussetzung (ADR 0021).
- **Das Blatt trägt seit ADR 0022 zwei Zeilen mehr**, beide zugeklappt wie die Etikett-Zeile: im
  `new`-Modus eine **Uhrzeit** (vorbelegt, aufgeklappt, wenn der angezeigte Tag nicht heute ist —
  ein Datum trägt dieser Modus nie), im `correct`-Modus **„Zeitpunkt ändern"**, das sich nach dem
  Muster von „Eintrag löschen" selbst durch sein Interface ersetzt und Datum *und* Uhrzeit trägt.
  Damit ist auch das „⋯" ein zweites Mal verworfen — die seltene Handlung liegt im Blatt, nicht an
  der Zeile. Die Höhenwarnung des letzten Punktes gilt entsprechend verschärft.
- **Ein Modus mehr heißt ein Text mehr.** Der Knopf heißt beim Anlegen „Sichern" und beim Korrigieren
  „Übernehmen", der Kopf trägt im Korrektur-Modus eine Zeile „Menge korrigieren". Ohne diese Marken
  sähen beide Modi identisch aus, und das wäre schlimmer als zwei Wörter.
