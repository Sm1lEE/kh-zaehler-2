# Prototyp — Tagesansicht (Ticket #13)

Wegwerf-Code. Lebt nur auf dem Branch `prototype/tagesansicht` und beantwortet **eine** Frage:

> Wie sieht die Startseite aus, auf der der Tagesverbrauch steht — und wer gewinnt, wenn Tag und
> Kachelband sich eine Bildschirmhöhe teilen müssen?

Vier Varianten auf einer Route, umschaltbar über `?variant=A|B|C|D` und die Leiste unten
(Pfeiltasten ← → gehen auch).

## Starten

```sh
npm install
npm run dev     # --host ist gesetzt: die Netzwerk-URL läuft auf dem iPhone
```

**Am Handy ansehen, nicht am Schreibtisch.** Die ganze Frage ist eine Höhenfrage; ein 900 px hohes
Browserfenster beantwortet sie falsch. Der Rahmen am Desktop ist 844 px hoch (iPhone-Format), aber
die Tastatur fehlt darin — und die schiebt die untere Hälfte hoch, sobald gesucht wird.

## Die vier Varianten

| Variante | Leitzahl                          | Liste                        | Korrigieren / Löschen             | Band                           |
| -------- | --------------------------------- | ---------------------------- | --------------------------------- | ------------------------------ |
| **A**    | oben groß, Balken mit Ziellinie   | flach, chronologisch         | Tipp → **dasselbe Blatt** wie das Erfassen, Löschen darin | fest unten, 4 × 2 Kacheln |
| **B**    | **unten, direkt über dem Band**   | flach, Kopf nur eine Zeile   | Tipp korrigiert, **Wischen löscht** mit Rückgängig | **Schublade**: 1 Reihe, ausfahrbar auf 3 |
| **C**    | **Ring** + 14-Tage-Streifen       | **nach Mahlzeit gruppiert**  | Tipp klappt die Zeile auf, **± 10 g darin** | **eine waagrechte Reihe** |
| **D**    | **Summe am Fuß der Liste**, Ziel nur als Text | Kassenzettel, Spalten | **„⋯" je Zeile** → Aktionsblatt | fest unten, **3 große Kacheln** |

Sie widersprechen sich absichtlich in jedem dieser fünf Punkte, damit die Wahl nicht zwischen vier
Tapeten läuft. Erwartbar ist am Ende eine Mischung — „A's Kopf mit D's Summe" ist ein gutes Ergebnis.

## Die Schalter in der Leiste

- **Tag: leer / 4 Einträge / 11 Einträge** — der eigentliche Härtetest. Bei 11 Einträgen streiten
  Tag und Band wirklich um Höhe; der leere Tag ist der zweite harte Fall.
- **Ziel: 180 g / keins** — kein Zielwert ist nach ADR 0009 ein normaler **Dauerzustand**. C zeigt,
  was das mit einem Ring macht.
- **Einheit: g / BE / KE** — die optionale Anzeigeeinheit, und die Frage, wo sie hingehört.
- **Speicher: schnell / träge / kaputt** — echt sind einstellige Millisekunden (ADR 0012); die
  Stufen gibt es nur, damit Wartezustand und **Fehlerfall** überhaupt zu sehen sind.

## Der Verlauf ist für alle vier derselbe

Er ist #9s Entscheidung (ADR 0011), nicht #13s — deshalb ein gemeinsamer Bildschirm, damit die
geerbte Frage **eine** Antwort bekommt: **reichen ~51 px Spaltenbreite für Datum + Balken?**
Zwei Schalter in seinem Kopf machen die zwei offenen Punkte prüfbar:

- **Gitter ⇄ Liste** — die Notausfahrt, falls 51 px zu schmal sind. Sie ist *nicht* ein breiteres
  Gitter (sieben Wochentagsspalten legen die Breite fest), sondern volle Zeilen: sieben Tage je
  Bildschirm statt fünf Wochen.
- **Max ⇄ 95 %** — ADR 0011 nennt das Ausreißer-Mittel, übernimmt es aber nicht. Im Bestand liegt
  eine Feier mit ~600 g, damit der Unterschied zu sehen ist.

## Was hier absichtlich nicht stimmt

- **Kein IndexedDB, alles im Arbeitsspeicher.** Persistenz ist das, was der Prototyp *prüft*, nicht
  das, worauf er sich stützt. Neu laden = alles zurück auf den Startbestand.
- **Lebensmitteldaten sind erfunden**, nicht die kuratierte Startliste (das ist #15).
- **Die Vergangenheit ist zum Teil generiert** — deterministisch, mit Lücken und einem Ausreißer,
  damit der Verlauf etwas zu zeigen hat. Die letzten sieben Tage sind handverlesen.
- **Ein Nachtrag landet auf dem angesehenen Tag** mit der aktuellen Uhrzeit. Wie man umdatiert, ist
  #17 und wird hier nicht beantwortet.
- Kein Test, keine Fehlerbehandlung über das Nötigste hinaus, keine Abstraktionen.

## Was schon entschieden ist und hier nicht mehr zur Wahl steht

- **Die Erfassung hat keinen Einstieg** (ADR 0018): kein „+", kein zweiter Bildschirm. Das Band
  liegt in der Tagesansicht, das Suchfeld klappt es zur Trefferliste auf, ein Tipp öffnet ein
  Overlay mit nur der Menge. Alle vier Varianten halten das — sie streiten nur über die Aufteilung.
- **Gramm sind der Hauptweg, die Portion eine Abkürzung** (ADR 0017). Das Blatt in `capture.tsx` ist
  für alle vier dasselbe.
- **Nach dem Sichern passiert nichts** außer dem hochzählenden Tagesverbrauch (ADR 0012/0018).
  Deshalb muss jede Variante diese Bewegung sichtbar machen — daran ist B's Umzug der Zahl nach
  unten und D's kleine Zahl im Kopf zu messen.
- **Korrigieren und Löschen liegen vollständig hier** (Zuarbeit aus #12). Die Mengenkorrektur ist
  der häufigste Griff überhaupt: aufgetischt 100 g, übrig 20 g, korrigiert auf 80 g.
- **Der Verlauf ist der einzige Weg in einen beliebigen vergangenen Tag** (ADR 0011) — keine
  Datumsauswahl. Offen ist nur der Nahfall „gestern", und darin widersprechen sich A/C/D (Pfeile)
  und B (Wischen).
- **Gerundet wird einmal, beim Eintrag** (ADR 0004) — die Summe geht in jeder Variante auf.
