# Die Tastatur bestimmt, wo Eingabe stattfindet

Zwei Flächen dieser App nehmen Text an: die **Suche** und das **Mengen-Blatt**. Beide lagen im Prototyp
zu #13 am unteren Bildschirmrand, und beide waren am iPhone **von der Tastatur verdeckt** — die
Trefferliste schrumpfte hinter sie, der Knopf „Sichern" verschwand darunter. Das war der schwerste
Befund des Gerätetests, und er traf alle vier Fassungen gleichermaßen.

Daraus folgt eine Regel: **wo Text eingegeben wird, richtet sich nach der Tastatur, nicht nach dem
Daumen.**

- Die **Suche ist ein eigener Bildschirm** — Suchfeld oben, Trefferliste über die ganze Höhe zwischen
  Feld und Tastatur.
- Das **Mengen-Blatt sitzt über der Tastatur**, „Sichern" immer erreichbar.
- Nach dem Sichern aus der Suche heraus geht es **zurück in die Tagesansicht**.

## Der Befund, der das erzwingt

```ts
// iOS/WebKit does not support the `interactive-widget` viewport directive (Chrome-only).
// The visual viewport shrinks, the layout viewport does not — so `position: fixed`
// stays put and the keyboard covers it. There is no CSS-only fix.
const keyboardInset = () =>
  window.innerHeight - (window.visualViewport?.height ?? window.innerHeight)
```

Das ist keine Feinheit der Umsetzung, sondern der Grund für die Entscheidung: Hätte CSS es gelöst, wäre
das Band unten geblieben und die Suche hätte dort aufklappen können. Weil es JavaScript braucht, muss
ohnehin jemand entscheiden, **wohin** die Fläche wandert — und dann ist die volle Höhe über der Tastatur
die richtige Antwort für eine Trefferliste, die zwanzig Zeilen lang sein kann.

## Das präzisiert ADR 0018, es widerruft ihn nicht

ADR 0018 hat den **Einstieg in die Erfassung** abgeschafft: kein „+", kein Erfassungsbildschirm. Genau das
gilt weiter, und es gilt für den **häufigen** Weg — Kachel im Band, Overlay, Sichern, kein
Bildschirmwechsel.

Die Suche ist der **seltene** Weg. Sie greift erst, wenn das Lebensmittel nicht unter den ersten Kacheln
steht, und nach ADR 0010 stehen dort Favoriten und das kürzlich Benutzte. Ein Bildschirm für den seltenen
Weg widerspricht der Begründung von ADR 0018 nicht — die lautete, dass eine Abgabe auf *jede* Erfassung
teuer ist —, sondern nur seinem Wortlaut „kein zweiter Bildschirm". Der Wortlaut wird hiermit auf den
häufigen Weg eingeschränkt.

## Warum es nach dem Sichern zurück in die Tagesansicht geht

Weil sonst die einzige Rückmeldung fehlt, die es gibt. Nach ADR 0012 und ADR 0018 ist der **hochzählende
Tagesverbrauch** die ganze Bestätigung — kein Toast, kein Erfolgsband. Der steht im Kopf der
Tagesansicht (ADR 0019). Wer auf dem Suchschirm bliebe, sähe wörtlich **nichts** passieren.

Der Preis ist ehrlich: zwei Einträge über die Suche hintereinander kosten den Weg zweimal. Er trägt sich,
weil der Mehrfachfall aus ADR 0018 — Kartoffeln, dann Soße, dann Brot — über das **Band** läuft, und das
bleibt stehen.

## Considered Options

**Die Suche unten lassen und den ganzen Block über die Tastatur schieben.** Feld und Daumen bleiben
zusammen, der Tag bleibt darüber sichtbar. Verworfen an der Rechnung: über der Tastatur bleiben rund
200 px, also drei bis vier Trefferzeilen — für eine Liste, die die ganze Lebensmittelliste filtert, zu
wenig. Und der sichtbare Tag nützt beim Suchen nichts.

**Ein Suchschirm, der selbst den Tagesverbrauch im Kopf trägt**, sodass man dort bleiben kann. Verworfen,
weil die Leitzahl dann an zwei Orten steht und an zwei Orten gepflegt werden muss. Genau diese Dopplung
hat der Prototyp zu #12 noch gehabt, und sie war der Grund, weshalb dort niemand sagen konnte, welche
Zahl die maßgebliche ist.

**Ein Suchschirm mit Trefferliste *und* Tagesliste.** Die Rückmeldung wäre vollständig und man könnte
bleiben — um den Preis, dass es zwei Tagesansichten mit demselben Inhalt gibt und die Trefferliste genau
die Höhe verliert, für die dieser Bildschirm eingeführt wurde.

**Das Grammfeld nicht mehr fokussieren**, damit die Tastatur im Mengen-Blatt gar nicht aufgeht.
Verworfen: das hätte ADR 0017 an seiner Kernaussage getroffen („immer offen, fokussiert und vorbelegt"),
und zwar für einen Normalfall, den es gibt — zu Hause wird gewogen und eine exakte Zahl getippt. Ein
Stepper erreicht 137 g nicht. Die Tastatur ist im Wiegefall **richtig**; verdeckt sein darf sie nur nicht.

## Consequences

- **Zwei Flächen brauchen `window.visualViewport`.** Das ist eine echte Abhängigkeit, kein Detail: ohne
  sie ist die App auf dem einzigen Gerät, für das sie gebaut wird, an der wichtigsten Stelle unbenutzbar.
  Ein Test dafür kann nicht im Browserfenster laufen.
- **Der Suchschirm ist ein Ort, an dem ein Lebensmittel neu angelegt wird.** „‚Laugenkastanie' neu
  anlegen" steht unter der leeren Trefferliste — nach ADR 0017 muss das unterwegs in einem Durchgang
  gehen. Anschließend öffnet sich dort direkt das Mengen-Blatt.
- **Der Suchschirm ist der zweite Bildschirm der App**, neben dem Verlauf. Beide sind ausdrücklich
  seltene Wege; jeder weitere braucht diese Begründung.
- **Der Bildschirmwechsel ist ein Zustand, kein Verlauf im Browser.** Er hinterlässt keinen
  History-Eintrag, weil die App keinen Zurück-Knopf des Browsers hat, auf den sie sich verlassen könnte
  (installierte PWA).
- **Die Suche verwirft ihren Text beim Verlassen.** Sie ist kein Entwurf, und ADR 0012 speichert keine
  (`keine Entwürfe`). Zurückkommen heißt neu tippen — bei einem Wort, das man ohnehin nur tippt, weil es
  nicht unter den Kacheln stand.
- **Die Trefferqualität wird jetzt wichtiger.** Ein eigener Bildschirm für die Suche erhebt sie zum
  zweiten Hauptweg; Umlaute, Tippfehler und Dubletten entscheidet #18.
