# Mitgetragen wird nur, was sich nicht nachrüsten lässt

Die App synchronisiert nicht und wird es auf absehbare Zeit nicht tun. Die Randbedingung lautet
trotzdem: nichts verbauen. Der brauchbare Prüfstein dafür ist **nicht** „was bräuchte Sync?",
sondern **„was lässt sich später nicht mehr rekonstruieren?"** Alles andere darf warten, denn eine
Migration wird es ohnehin geben (ADR 0013).

An diesem Prüfstein sortieren sich die drei üblichen Kandidaten sehr ungleich:

```ts
type Entry = {
  id: string // ULID — not reconstructible, so it exists from day one
  eatenAt: string // frozen local time with offset (ADR 0008) — a domain fact
  updatedAt: string // UTC instant — a machine fact, for ordering revisions
  // …
}

type Food = {
  id: string // speaking id when shipped (ADR 0006), ULID when own
  updatedAt: string
  // …
}

type Settings = {
  updatedAt: string
  // …
}
```

**Keine Tombstones.** Gelöscht ist gelöscht (ADR 0005).

## Considered Options

### Gar nichts vorsehen

Stabile IDs für Lebensmittel gibt es ohnehin (ADR 0005/0006); alles Weitere kommt, wenn Sync kommt.
Verworfen wegen `updatedAt`: fügt man es später per Migration hinzu, tragen **alle**
Bestandsdatensätze das Migrationsdatum, und die echte Änderungsgeschichte ist unwiederbringlich
weg. Kosten heute: ein Feld und eine Zeile in dem einen Schreibpfad, den es nach ADR 0012 ohnehin
nur gibt. Das ist billige Versicherung gegen einen Verlust, der sich nicht heilen lässt.

### Tombstones mitnehmen

Soft-Deletes an Lebensmitteln und Einträgen, damit spätere Löschungen propagieren können.
Verworfen, weil sie **nachrüstbar** sind: ein Löschverzeichnis lässt sich jederzeit einführen. Der
einzige Preis wäre, dass Löschungen aus der Zeit *vor* Sync nicht propagieren — folgenlos, weil es
vor Sync nur ein Gerät gibt und der erste Abgleich ohnehin eine Vollübertragung wäre.

Dagegen stünde ein realer Schaden: Soft-Deletes widersprechen ADR 0005 („wirklich löschbar") und
holen das „Ausblenden" zurück, das dort gerade begraben wurde. Ein Feature, das heute die
Datenlöschung verwässert, um einem Sync zu dienen, den es vielleicht nie gibt, ist der falsche
Handel.

### `updatedAt` als eingefrorene Ortszeit wie `eatenAt`

Verworfen — und die Ablehnung ist der eigentliche Inhalt dieses Punktes. **Die beiden Zeitangaben
sind absichtlich verschiedener Natur.** `eatenAt` ist eine **fachliche Tatsache** und deshalb
eingefrorene Ortszeit, die nie umgerechnet wird (ADR 0008): eine Reise darf die Zeitpunkte der
Historie nicht verschieben. `updatedAt` ist eine **Maschinenangabe** zum Ordnen von Änderungen und
deshalb genau das Gegenteil, ein UTC-Moment: dieselbe Reise muss die Frage „welche Fassung ist die
jüngere?" trotzdem richtig beantworten. Zwei Zeitangaben, zwei Aufgaben.

## Consequences

- **`Entry` bekommt eine ID, die es bisher nirgends hatte.** `CONTEXT.md` nannte beim Eintrag
  keinen Schlüssel. Es ist eine **ULID**: lokal erzeugbar, kollisionsfrei, zeitlich sortierbar.
  Letzteres bleibt ein Nebeneffekt und wird **nicht** zur Sortiergrundlage gemacht — dafür ist
  `eatenAt` zuständig, und ein nachgetragener Eintrag hätte sonst die falsche Ordnung.
- **`updatedAt` liegt an `Food`, `Entry` und `settings`** und wird an der einen Stelle gesetzt, die
  schreibt (ADR 0012) — nicht von Aufrufern.
- **Diese Felder tun heute nichts.** Sie werden geschrieben und nie gelesen. Das ist beabsichtigt
  und der ganze Punkt; wer sie später für eine Anzeige („zuletzt geändert") heranzieht, sollte
  wissen, dass sie bis dahin ungeprüft mitliefen.
- **`recordedAt` bleibt offen** — wann ein Eintrag *erfasst* wurde, im Unterschied dazu, wann
  gegessen wurde. `CONTEXT.md` hält ihm schon den Platz frei. Ob es das braucht, entscheidet sich
  daran, ob Nachtragen und Umdatieren sichtbar sein sollen, und das ist **#17**. Für Sync wird es
  nicht gebraucht. **Entschieden in ADR 0022: es gibt es nicht** — und zwar an diesem Prüfstein
  selbst. Die ersten zehn Zeichen einer ULID sind ein 48-Bit-Millisekunden-Zeitstempel, der
  Erfassungsmoment ist also für jeden Bestandsdatensatz **rekonstruierbar**. Damit ist der
  Nebeneffekt, den dieser ADR nur nicht zur *Sortiergrundlage* machen wollte, hier zur Antwort
  geworden: eine forensische Frage darf er beantworten, eine Ordnung nicht stiften. Sichtbar wird
  ein Nachtrag ohnehin nicht — eine Markierung „nachgetragen" behauptete Vollständigkeit, die
  ADR 0011 als nicht feststellbar verworfen hat.
- **`baseDataState` bekommt kein `updatedAt` und ist kein Nutzerdatum**, sondern die Buchführung
  *dieses einen Geräts* darüber, was es übernommen hat. Beim Export gehört es damit vermutlich
  nicht in die Datei — sonst importierte ein zweites Gerät die Übernahme-Historie des ersten.
  Entschieden wird das in #11.
- **Weiterhin nicht vorgesehen und bewusst offen:** Konfliktauflösung, Vektor-Uhren, Geräte-IDs,
  Änderungsprotokolle. Alle drei sind nachrüstbar, und keiner von ihnen hätte heute einen Leser.
