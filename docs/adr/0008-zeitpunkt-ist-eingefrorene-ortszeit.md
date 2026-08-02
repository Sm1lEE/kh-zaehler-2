# Der Zeitpunkt ist eingefrorene Ortszeit, der Tag beginnt um Mitternacht

Ein Eintrag hält seinen Zeitpunkt als **Wanduhrzeit, wie sie beim Erfassen dastand**, samt dem
damals geltenden Zeitzonen-Offset — ein ISO-8601-String der Form `2026-03-03T19:00+01:00`.
Angezeigt wird genau dieser Ortszeit-Anteil, unverändert und für immer. **Der Tag eines Eintrags
ist der Datumsteil dieses Strings**, entnommen ohne jede Umrechnung. Die Tagesgrenze liegt fest
um 00:00 und ist nicht einstellbar.

```ts
type Entry = {
  eatenAt: string // ISO 8601 with offset, e.g. '2026-03-03T19:00+01:00'
  // …
}

const dayOf = (entry: Entry): string => entry.eatenAt.slice(0, 10)
```

Ausschlaggebend ist derselbe Grundsatz, der schon ADR 0001 trägt: **Vergangenes darf sich nicht
still verschieben.** Die naheliegende Alternative — den absoluten Moment in UTC festhalten und
in der Zeitzone rendern, in der das Gerät gerade steht — verletzt das, sobald jemand reist. Der
Berliner Snack um 00:30 wird nach einem Umzug nach New York als 18:30 des Vortags angezeigt und
wandert damit in einen anderen Tag, dessen Verbrauch sich rückwirkend ändert, ohne dass der
Nutzer etwas getan hätte. Wer zurückblättert, um einen entgleisten Tag zu verstehen, findet dann
eine Historie vor, die nicht mehr die ist, die er erlebt hat.

Der mitgeführte Offset kostet nichts und hält den absoluten Moment rekonstruierbar — die
Randbedingung, das Datenmodell nicht sync-untauglich zu machen, bleibt erfüllt, ohne dass die
App zur Laufzeit je eine Zeitzone umrechnen müsste.

Die **feste Mitternachtsgrenze** folgt aus ADR 0009: Der Zielwert ist eine weiche Obergrenze,
keine Schranke, die um 00:00 zuschnappt. Eine einstellbare Grenze — etwa 03:00, damit der
Nachtsnack noch zum Vorabend zählt — würde eine Genauigkeit verteidigen, die es an dieser Zahl
gar nicht zu verteidigen gibt. Sie wäre außerdem rückwirkend: Wer sie später verstellt, ordnet
jeden vergangenen Nacht-Eintrag neu ein. Weil die Tagesliste flach und chronologisch ist und die
Uhrzeit anzeigt, steht der Eintrag von 01:30 sichtbar ganz oben im neuen Tag und ist beim
Zurückblättern unmittelbar neben dem Vorabend zu finden. Er ist nicht verloren, er steht nur eine
Zeile tiefer als erwartet.

Die dritte verworfene Möglichkeit, die Tageszugehörigkeit je Eintrag entscheiden zu lassen,
scheitert an ADR 0001 und am Domänenmodell: Sie machte den Tag wieder zu einer gespeicherten
Tatsache, statt ihn abzuleiten, und stellte dem Nutzer um halb zwei nachts eine Frage.

## Consequences

- **Ein Reisetag hat 23 oder 25 Stunden**, und zwei Einträge können in der Anzeige gleichzeitig
  wirken, obwohl Stunden dazwischen lagen. Für einen Kohlenhydrat-Zähler ohne Sync ist das
  belanglos; die absolute Reihenfolge über Zeitzonen hinweg wird nirgends gebraucht.
- **Sortiert wird nach dem Ortszeit-Anteil**, nicht nach dem absoluten Moment. Innerhalb eines
  Tages ist das dasselbe; am Reisetag entspricht es dem, was der Nutzer erlebt hat.
- **Traubenzucker gegen eine Unterzuckerung um 3 Uhr zählt zum neuen Tag** und hebt ihn an,
  bevor er begonnen hat. Bewusst hingenommen: Blutzucker und Insulin liegen außerhalb dieser
  Karte, die App kann diesen Fall gar nicht von einem Nachtsnack unterscheiden.
- **`eatenAt` ist der Zeitpunkt des Essens, nicht der des Erfassens.** Der Name hält die Tür für
  ein späteres `recordedAt` offen, falls das Nachtragen und Umdatieren vergessener Mahlzeiten
  eine zweite Zeitangabe braucht.
- **Die Einstellungen haben keine Tagesgrenze.** Der frühere Glossareintrag, der eine vorsah,
  ist entsprechend berichtigt.
