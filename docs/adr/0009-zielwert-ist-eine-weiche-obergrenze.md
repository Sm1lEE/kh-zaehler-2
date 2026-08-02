# Der Zielwert ist eine weiche Obergrenze auf dem Tagesraster

Der Zielwert ist **eine einzige Grammzahl, die als Obergrenze gemeint und weich bewertet wird**.
Er ist optional: kein Zielwert zu haben ist ein normaler Dauerzustand, nicht bloß die Phase vor
der ersten Einstellung. Gemessen wird gegen ihn der **Tagesverbrauch je Kalendertag** — die
Leitzahl der App bleibt `dailyTotal`, nicht ein gleitendes Fenster.

```ts
type Target = {
  validFrom: string // 'YYYY-MM-DD'
  grams: number | null // null: from here on, no target
}

type Settings = {
  targets: Target[] // append-only, at most one per validFrom
  // …
}

const targetFor = (day: string, targets: Target[]): number | null =>
  targets.filter((t) => t.validFrom <= day).at(-1)?.grams ?? null
```

**Weich** heißt: keine Ampel, die um Mitternacht auf Grün zurückspringt, und kein aufgebrauchtes
Budget. In der Realität hat niemand um 24:00 seine 100 % erreicht und beginnt in der nächsten
Minute von vorn. Der Zielwert ist eine Latte neben der Zahl, an der man grob abliest, wo man
steht — nicht ein Tor, das zuschnappt. Die Darstellung der Überschreitung entscheidet die
Tagesansicht.

Aus dieser Weichheit folgt die feste Mitternachtsgrenze in ADR 0008: Eine verstellbare
Tagesgrenze würde eine Zahl scharf ausrichten, die ausdrücklich grob ist.

## Considered Options

**Rollend im Wortsinn** — die Leitzahl als Summe der letzten 24 Stunden oder als 7-Tage-Schnitt.
Verworfen, weil eine solche Zahl sinkt, während man nichts tut, nur weil das Frühstück von
gestern hinten aus dem Fenster fällt; sie lässt sich mit einem Blick auf die Tagesliste nicht
nachvollziehen. Genau das aufgehen zu lassen ist der erklärte Zweck von ADR 0004. Ein rollender
Blick bleibt als *zusätzliche* Kennzahl in den Statistiken möglich.

**Korridor** aus Unter- und Obergrenze. Verworfen, weil die Untergrenze eine Zahl ist, die kaum
jemand ehrlich nennen kann, und weil das Signal „zu wenig gegessen" eine Handlung nahelegt, die
diese App nicht ableiten kann — dafür müsste sie vom Insulin wissen, und das tut sie
ausdrücklich nicht.

**Anzustrebender Punktwert**, bei dem jede Abweichung gleich zählt. Verworfen: 40 g unter dem
Ziel sind nicht so erklärungsbedürftig wie 40 g darüber.

**Ein Wert je Wochentag.** Der Fall ist echt — samstags isst man anders —, aber bei einem
weichen Zielwert bereits bezahlt: Ein Samstag darüber ist eine Information, kein Alarm. Dagegen
stünde ein Aufwand, der sich mit der Versionierung multipliziert: sieben versionierte Stränge,
in denen jede Statistik für jeden Tag erst den richtigen Strang und darin die richtige Fassung
nachschlagen müsste.

**Ein Wert je Mahlzeit.** Verworfen, weil es mit dem Domänenmodell unvereinbar ist: Das
Mahlzeit-Etikett ist dort ausdrücklich optional. Ein Zielwert je Mahlzeit bräuchte eine
vollständige Zuordnung, sonst bliebe ein Topf „ohne Etikett" übrig, gegen den nichts zu messen
ist — das Etikett würde durch die Hintertür zur Pflicht.

## Consequences

- **Auflösung:** Ein Tag `D` wird gegen den letzten Zielwert mit `validFrom <= D` bewertet. Gibt
  es keinen, wird der Tag nicht bewertet — das gilt für Tage vor dem ersten Zielwert ebenso wie
  für Tage, an denen keiner gesetzt war.
- **`validFrom` ist ein Datum, kein Zeitstempel.** Der Tag ist die kleinste Einheit, gegen die
  überhaupt bewertet wird; eine Uhrzeit schnitte ihn in zwei Hälften mit verschiedenen Latten,
  was für eine Tagessumme keinen Sinn ergibt.
- **Eine Änderung gilt ab heute, einschließlich heute.** Die schon erfassten Einträge des
  laufenden Tages werden gegen den neuen Wert bewertet.
- **Höchstens eine Version je `validFrom`** — die zweite Änderung am selben Tag ersetzt die
  erste, sonst füllt sich die Liste mit Zwischenständen von jemandem, der am Regler dreht.
- **Abschalten ist selbst eine Version** (`grams: null`). Würde der Zielwert stattdessen entfernt,
  verlören alle vergangenen Tage rückwirkend ihre Bewertung — genau das, was die Versionierung
  aus ADR 0001 verhindern soll.
- **Die Historie ist unsichtbar und nicht bearbeitbar.** In der Oberfläche bleibt es ein Feld,
  die Liste wächst still. Ein Tippfehler — 1800 statt 180 —, der erst nach Tagen auffällt,
  bleibt stehen und bewertet eine Strecke falsch. Bewusst hingenommen: Der Schaden trifft eine
  ausdrücklich grobe Zahl, kein Eintrag und keine Kohlenhydratmenge geht verloren, und die
  Notausfahrt über den bearbeiteten Export existiert. Ein Editor für Zielwert-Versionen wäre ein
  eigener Bildschirm für ein Objekt, das der Nutzer sonst nie zu Gesicht bekommt.
- **`settings.targets` gehört vollständig in den Export.** Ohne die Historie wäre der
  Zielwert-Verlauf nach einem Gerätewechsel verloren und alle importierten Tage unbewertet.
