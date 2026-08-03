# Die Erfassung hat keinen Einstieg

Es gibt **keinen Erfassungs-Bildschirm** und keinen Knopf, der ihn öffnet. Die Lebensmittelliste liegt
als Kachelband **unten in der Tagesansicht**, immer sichtbar und daumennah; das Suchfeld darüber
klappt dasselbe Band zu einer Trefferliste auf. Ein Tipp auf ein Lebensmittel öffnet ein **Overlay,
auf dem nur die Menge steht**. Nach dem Sichern schließt es, und es erscheint **nichts**.

> **Präzisiert durch ADR 0021 (aus #13):** „kein zweiter Bildschirm" gilt für den **häufigen** Weg —
> Kachel, Overlay, Sichern. Die **Suche** hat am Gerät hinter der iPhone-Tastatur gelegen und ist
> deshalb ein eigener Bildschirm geworden; sie ist der seltene Weg. Die Begründung dieses ADRs bleibt
> davon unberührt, weil sie sich gegen eine Abgabe auf *jede* Erfassung richtet.

Verworfen wurde die naheliegende Fassung: ein „+"-Knopf, der einen eigenen Erfassungsbildschirm
öffnet, dort die Liste zeigt und die Menge in der Zeile aufklappt. Sie ist gebaut und am Gerät gegen
diese hier verloren.

## Warum kein Einstieg besser ist als ein kurzer

Erfassen ist die **häufigste Handlung der App** — bei etwa acht Einträgen am Tag die einzige, die
sich wiederholt. Ein Einstieg ist eine Abgabe auf jede einzelne davon. Man kann sie senken, indem
man den Weg dahinter verkürzt; billiger ist, sie **abzuschaffen**. Wenn die Liste schon da ist, gibt
es keinen Weg zur Erfassung mehr, den man verkürzen müsste.

Das passt zu einer Zusage, die ohnehin gilt: Die App startet immer auf der Tagesansicht von heute,
und es gibt genau **einen Ladeaugenblick**, der vor allem Fachlichen liegt (ADR 0012). Es lädt also
nichts nach, wenn das Band gleich mit da ist — die Vorschlagsreihenfolge, die Suche und die
Vorbelegung rechnen synchron aus dem Speicher (ADR 0010, ADR 0012).

## Warum die Menge in ein Overlay gehört

Das Band macht die Liste dauerhaft sichtbar, und genau das ist beim **Eingeben** ein Nachteil: neben
der einen Zahl, die zählt, stehen zwanzig andere Lebensmittel. Das Overlay dunkelt sie ab und trägt
nur Name, Grammfeld, KH-Wert und die Portions-Abkürzungen (ADR 0017) — dazu, seit #13, eine
**zugeklappte Zeile „+ Etikett"**, die erst auf einen Tipp vier Chips zeigt (ADR 0020).

Die in der Zeile aufklappende Fassung hat beides vermischt — Auswahl und Eingabe im selben
Sichtfeld — und sich am Gerät schlechter bedient. Das Overlay ist damit kein Zierat, sondern die
Trennung zweier Aufgaben, die sich gegenseitig im Weg stehen.

## Nach dem Sichern passiert nichts

Kein Erfolgsband, kein Toast, **kein Rückgängig** und **kein „Menge korrigieren"**. Die einzige
Rückmeldung ist der **Tagesverbrauch, der hochzählt** und dabei kurz hervorgehoben wird.

Das ist die sichtbare Seite von ADR 0012: der Bildschirm ändert sich erst nach bestätigter
Niederschrift. Genau diese Änderung *ist* die Bestätigung, und sie braucht kein Bedienelement, das
hinterher weggeklickt werden muss. Für das Gegenteil gilt dasselbe in Ernst: **scheitert** das
Schreiben — im Lockdown Mode ist IndexedDB abgeschaltet —, steht der Fehler im Overlay, der Knopf
heißt „Nochmal sichern", und nichts verschwindet still.

Dass hier nichts angeboten wird, ist eine Entscheidung über **Wege, nicht über Platz**: für jede
Sache genau einen. Korrigieren und Löschen liegen vollständig in der Tagesansicht, weil sie dort
ohnehin gebraucht werden — die Mengenkorrektur ist der **häufigste Griff überhaupt**, seit klar ist,
dass die *angebotene* Menge erfasst und auf die *gegessene* korrigiert wird (100 g Porridge
aufgetischt, 20 g übrig, auf 80 g korrigieren). Ein zweiter, kürzerer Weg direkt nach dem Sichern
würde diesen Griff verdoppeln, nicht ersparen. Die Ausgestaltung liegt bei #13 und #17.

## Mehrere Einträge je Mahlzeit

Das Band bleibt nach dem Sichern stehen, der nächste Eintrag kostet **einen Tipp**. Kartoffeln, dann
Soße, dann Brot sind drei Einträge, und die Begründung ist eine Asymmetrie: Bleibt die Fläche offen
und es kommt nur ein Eintrag, kostet das nichts; springt sie zu und es kommen drei, kostet es zweimal
den ganzen Weg.

Damit hält die Zusage aus ADR 0012, **keine Entwürfe** zu speichern. Jeder Eintrag ist eine eigene
Transaktion und für sich fertig; ein Abbruch mitten in der Mahlzeit verliert die Ziffern des einen
offenen Overlays, nie eine gesammelte Mahlzeit. Eine Fassung, die fünf Lebensmittel erst am Ende
gemeinsam sichert, hätte diese Zusage gebrochen — sie ist nicht gebaut worden.

## Der ehrliche Preis

Das Band und der Tag teilen sich **eine Bildschirmhöhe**. Der gesparte Einstieg wird mit Fläche
bezahlt, die dem Tag gehört, und zwar dauerhaft, nicht nur während des Erfassens. Getestet ist es mit
vier Kacheln je Reihe; darin bricht „Kartoffeln, gekocht" auf zwei Zeilen, und lesbarere Kacheln
zeigen weniger Lebensmittel. Diese Abwägung ist mit dieser Entscheidung **nicht** getroffen, sie
gehört zu #13.

> **Entschieden in ADR 0019:** zugunsten des Tages. Das Band liegt im Ruhezustand als **eine**
> waagrechte, seitlich wischbare Reihe da und öffnet sich auf einen breiten Griffstreifen zum
> 4 × 2-Gitter. Es kostet damit eine Kachelhöhe statt zwei.

Und: es gibt in der Erfassung **kein Rückgängig**. Ein versehentlich gesicherter Eintrag wird in der
Tagesansicht gelöscht — mit allem, was ADR 0014 dazu sagt: keine Grabsteine, kein Papierkorb.
