# Ausgelieferte Basisdaten ändern sich nur über Reparaturen

Ein Datensatz der Startliste ist ab dem Moment, in dem er ausgeliefert wurde, **unveränderlich**.
Neue IDs kommen frei dazu, aber ein bestehender Datensatz wird im Bundle nicht mehr editiert,
und seine ID verschwindet nie wieder daraus. Jede Änderung an bereits Ausgeliefertem läuft über
eine **Reparatur** — einen eigenen, versionierten Datensatz neben der Startliste:

```json
{ "id": "r-003", "foodId": "vollkornbrot", "field": "carbsPer100g",
  "from": 41, "to": 4.1, "reason": "Tippfehler, BLS 4.0 nennt 4,1" }
```

Angewandt wird sie beim Basisdatenabgleich **nur, wenn der Wert beim Nutzer noch exakt `from`
ist**. Hat er selbst schon etwas anderes eingetragen, wird übersprungen; vermerkt als erledigt
wird sie in beiden Fällen. Soll ein Lebensmittel gar nicht mehr angeboten werden, wird es nicht
entfernt, sondern trägt `withdrawn: true`: Neuinstallationen übernehmen es nicht,
bestehende behalten es unangetastet.

Zwei Gründe tragen das. Der erste ist, dass **falsche Zahlen sonst genau bei denen bleiben, die
die App benutzen**. Der additive Abgleich (ADR 0005) fasst bestehende Datensätze nie an, also
behielte jede bestehende Installation einen Tippfehler für immer, während Neuinstallationen ihn
richtig bekommen. Bei einer App, aus deren Zahlen eine Insulindosis abgeleitet wird, ist ein
Faktor 10 keine Kosmetik.

Der zweite ist, dass die Unveränderlichkeit die **Herkunftsableitung überhaupt erst wahr macht**.
Die Herkunft entsteht durch Vergleich des Nutzerdatensatzes gegen die Referenzkopie — das stimmt
nur, wenn die Referenzkopie exakt sagt, was ausgeliefert wurde. Würde ein Wert im Bundle
stillschweigend von 41 auf 40 g wandern, zeigte die App bei jedem Nutzer „von dir geändert",
obwohl er nie etwas angefasst hat. Mit der Regel gilt nach jedem Abgleich: weicht ein Datensatz
von der Referenzkopie ab, war es der Nutzer.

> **Präzisiert durch [ADR 0010](0010-eine-liste-eine-abgeleitete-vorschlagsreihenfolge.md).** Der
> Vergleich läuft über die **ausgelieferten Felder** (`name`, `carbsPer100g`, `portions`), nicht
> über den ganzen Datensatz. Nutzereigene Felder wie `isFavorite` liegen zwar am selben
> Datensatz, sind aber kein Kandidat für eine Korrektur.

Die naheliegende Alternative — im Verzeichnis nicht nur die ID, sondern den ausgelieferten
**Wert** zu merken und beim Update pro Feld zu mischen (unberührt → neuer Wert gewinnt, berührt →
Nutzer gewinnt) — ist ausdrücklich verworfen. Sie baut die Merge-Maschine wieder auf, die ADR
0005 gerade abgeschafft hat, trägt ihre Kosten dauerhaft in jedem Datensatz und löst dafür einen
Fall, der ein paar Mal im Jahr eintritt. Die Reparaturliste kostet nichts, solange nichts
schiefgeht: dann ist sie leer.

Der Nutzer wird **informiert, nicht gefragt**. Gefragt wird nicht, weil er die Frage nicht
beantworten kann — ob 41 oder 4,1 richtig war, weiß die Kuratierung und nicht er. Stillschweigend
geschieht es trotzdem nicht: hat der Abgleich etwas getan, erscheint eine wegklickbare
Sammelnotiz („12 neue Lebensmittel hinzugefügt · 1 Wert korrigiert: Vollkornbrot 41 g → 4,1 g").
Ohne sie erführe niemand, dass die Liste gewachsen ist, und das Nachlegen von Lebensmitteln wäre
umsonst. Hat der Abgleich nichts getan, erscheint auch nichts.

## Consequences

- **Die Reparaturliste ist das vollständige Änderungsprotokoll der Basisdaten.** Was je an
  ausgelieferten Werten korrigiert wurde, steht an genau einer Stelle und ist nachlesbar.
- **Die Kuratierung darf bestehende Datensätze nicht mehr frei editieren.** Das ist eine
  Randbedingung für den Zuschnitt der Startliste, nicht bloß eine Konvention: Umbenennen,
  Wertkorrektur und Portionsänderung an einem ausgelieferten Lebensmittel brauchen jeweils eine
  Reparatur.
- **Wer einen Wert selbst geändert hat, bekommt keine Reparatur darauf.** Bewusst: seine Änderung
  ist die jüngere Aussage über sein Brot. Er sieht die Abweichung weiterhin in der Detailansicht
  und kann zurücksetzen.
- **ADR 0001 bleibt unberührt: eine Reparatur schreibt keine Geschichte um.** Der Tagesverbrauch
  vom letzten Dienstag ändert sich nicht rückwirkend, weil der Eintrag seinen Snapshot trägt.
- **Die Startliste wächst monoton.** Zurückgezogene Lebensmittel bleiben als Ballast im Bundle;
  bei der Größenordnung von einigen hundert Datensätzen ist das ohne Belang.
- **Sichtbar wird die Abweichung nur in der Detailansicht** eines Lebensmittels
  (`Von dir geändert · ausgeliefert: 41 g · Zurücksetzen`), nicht in der Lebensmittelliste — dort
  wäre sie Rauschen, und beim Erfassen ist die Herkunft gleichgültig. Zurückgesetzt wird der
  ganze Datensatz, nicht einzelne Felder.
