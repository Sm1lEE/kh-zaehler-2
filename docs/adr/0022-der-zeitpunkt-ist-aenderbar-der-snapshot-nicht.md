# Der Zeitpunkt ist änderbar, der Snapshot nicht

Ein Eintrag lässt zwei Dinge an sich ändern und ein drittes nie. Änderbar sind die **Menge**
(`grams`, `portion`, `mealLabel` — unverändert ADR 0020) und der **Zeitpunkt** (`eatenAt`, Datum
und Uhrzeit). Unantastbar bleibt der **Snapshot**: Name und KH-Wert, mit denen gerechnet wurde
(ADR 0001). Löschen ist restlos, mit einem Schritt Bestätigung (ADR 0020) — die Sync-Sorge, ein
Import könnte ein Löschen rückgängig machen, ist gegenstandslos, weil der Import nach ADR 0015
**ersetzt**.

```ts
type Entry = {
  id: string // ULID (ADR 0014) — also the recording moment, decodable
  foodId: string
  name: string // snapshot, never edited
  carbsPer100g: number // snapshot, never edited
  portion?: { name: string; grams: number; count: number }
  grams: number
  mealLabel?: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  eatenAt: string // editable, date and time; offset preserved on edit (ADR 0008)
  updatedAt: string // machine field (ADR 0014)
}
```

## Zwei Wege, und keiner davon ist ein Datumsfeld beim Anlegen

**Nachtragen** heißt: zum Tag navigieren, Kachel antippen. Der Tag kommt weiter aus der Ansicht,
so wie `SheetTarget = { kind: 'new'; food; day }` es vorsieht. Neu ist nur, dass das Blatt in
diesem Modus eine **zugeklappte, vorbelegte Uhrzeit-Zeile** trägt — aufgeklappt, wenn der
angezeigte Tag nicht heute ist. Ein **Datum** trägt es nie.

Das ist der Grund für diese Aufteilung: läge das Datum im Blatt, entstünde ein dritter Weg, Daten
in einen vergangenen Tag zu schreiben, neben Pfeilen (ADR 0019) und Verlauf (ADR 0011). Und die
Uhrzeit muss gefragt werden, weil `eatenAt` nach ADR 0008 eine **fachliche Tatsache** ist: sie zu
raten ist derselbe Fehler, den ADR 0020 beim Mahlzeit-Etikett schon abgelehnt hat, nur in der
anderen Richtung. Beim Nachtrag ist sie ohnehin bekannt — man weiß, wann man gegessen hat.

**Umdatieren** ist ein eigener, benannter Schritt **im Blatt**: eine Zeile „Zeitpunkt ändern", die
sich beim Antippen selbst durch ihr Interface ersetzt. Genau das Muster, mit dem ADR 0020 schon das
Löschen gelöst hat. Er trägt **Datum und Uhrzeit zusammen**, weil der Tag nach ADR 0008 nur der
Datumsteil des Zeitpunkts ist. Deshalb heißt er auch nicht „verschieben": ein Verschieben *zwischen
Tagen* machte den Tag wieder zu einem Ort, in dem Einträge liegen — und Tag, Herkunft, Verlauf und
Vorschlagsreihenfolge sind in diesem Projekt durchweg abgeleitet, keine Orte. Der Tagwechsel ist
eine **Folge** der Änderung, kein Modus.

Der häufigste Datumsfehler folgt übrigens aus der Bauweise: die Ansicht steht auf heute, man trägt
das Abendessen von gestern ein, ohne den Pfeil zu drücken. Weil der Tag aus der Ansicht kommt und
nicht aus einer Eingabe, ist dieser Fehler leicht zu machen — und deshalb braucht er einen Weg
zurück, der nicht „löschen und neu erfassen" heißt.

**Verlässt der Eintrag den angezeigten Tag, folgt die Ansicht ihm.** Das Blatt schließt, die
Tagesansicht springt auf den neuen Tag, der Eintrag steht dort in der Chronologie. Ohne das wäre
die einzige Rückmeldung der absinkende Tagesverbrauch — und der sieht genauso aus wie ein Löschen.
ADR 0012 hat die sichtbare Rückmeldung zur Bedingung gemacht; eine zweideutige ist keine.

## Grenzen und Ordnung

**Keine Zukunft, unbegrenzte Vergangenheit.** Ein Eintrag ist nach ADR 0001 ein Protokoll von
etwas, das gegessen *wurde*; der Verlauf öffnet auf heute und reicht zurück (ADR 0011) und hat für
Zukünftiges gar keinen Ort. Vor allem aber könnte die App dann die drei leeren Zustände des
Verlaufs nicht mehr unterscheiden, wenn Zukunft Daten tragen kann. Eine Untergrenze in der
Vergangenheit wäre umgekehrt willkürlich — „vor dem ersten Eintrag" ist keine Tatsache, sondern
der bisherige Zufall.

**Der Offset bleibt.** Wird ein Zeitpunkt geändert, behält der Eintrag den Offset, mit dem er
erfasst wurde; ein neuer Eintrag nimmt den des Geräts. ADR 0008 hat den Offset genommen, damit eine
Reise die Historie nicht verschiebt — dieselbe Begründung greift beim Ändern: eine korrigierte
Uhrzeit ist keine Aussage über die Zeitzone. Billig ist es, weil der Offset **nichts steuert**: der
Tag ist der Datumsteil des Strings, nicht ein umgerechneter Moment.

**`eatenAt` ist die eine Sortiergrundlage.** Vor dem Umdatieren fielen Zeitpunkt und
Schreibreihenfolge zusammen, jetzt nicht mehr. Daran hängen zwei abgeleitete Dinge, und beide
folgen `eatenAt`, nicht der ULID: die **Vorbelegung** (`prefillFor` nimmt den jüngsten *gegessenen*
Eintrag — „wie letztes Mal" meint das letzte Mal, dass man es gegessen hat) und das
**Nutzungsfenster** der Vorschlagsreihenfolge (ADR 0010, `USAGE_WINDOW_DAYS`). ADR 0014 hat die
zeitliche Sortierbarkeit der ULID ausdrücklich zum Nebeneffekt erklärt und verboten, sie zur
Sortiergrundlage zu machen; eine Vorbelegung ist eine Sortierung.

**Kein `recordedAt`.** ADR 0014 hat die Frage hierher weitergegeben und an die Sichtbarkeit von
Nachtrag und Umdatierung gebunden — die Antwort ist: nicht sichtbar, und kein Feld. Der
Erfassungsmoment ist ohnehin da: die ersten zehn Zeichen einer ULID sind ein
48-Bit-Millisekunden-Zeitstempel, dekodierbar für jeden Bestandsdatensatz. `recordedAt` fällt damit
durch ADR 0014s eigenen Prüfstein — es ist **rekonstruierbar**, also muss es nicht mitgetragen
werden.

**Native Picker** für Uhrzeit und Datum (`<input type="time">`, `<input type="date">`) — keine
eigenen Räder. Lokalisierung, Format und Monatsnamen sind geschenkt.

## Considered Options

**Ein Feld für Datum und Uhrzeit in beiden Modi.** Die schlankere Regel („für jede Sache genau
einen Weg"), und trotzdem verworfen. Sie hätte das Datum in den `new`-Modus getragen und damit den
dritten Schreibweg in einen vergangenen Tag eröffnet — und sie hätte das Umdatieren zur
**Nebenwirkung eines Feldes** gemacht. Umdatieren ändert zwei Tagesverbräuche und trägt den Eintrag
aus der Ansicht; eine Handlung mit dieser Folge soll sie aussprechen können, statt sie beim
Verstellen einer Ziffer zu haben.

**Nur die Uhrzeit änderbar, das Datum fest.** Ein Eintrag am falschen Tag wäre zu löschen und neu
zu erfassen. Verworfen, weil es Löschen für etwas benutzt, das kein Löschen ist — und weil es genau
den wahrscheinlichsten Datumsfehler am teuersten macht.

**Ein „⋯" an der Zeile der Tagesliste** oder ein Kontextmenü. Verworfen aus demselben Grund, aus
dem ADR 0020 es schon verworfen hat: es kostet einen Tap auf dem häufigsten Griff der App. Die
Zeile hat eine Aufgabe — das Blatt öffnen.

**Ein Meldungsband „Eintrag auf Do, 5. März verschoben".** Verworfen, weil die App nirgends ein
Meldungsband hat; ADR 0020 hat das Rückgängig-Band ausdrücklich begraben. Ein einzelnes Toast für
eine seltene Handlung wäre ein neues Bedienmuster mit einem einzigen Anlass.

**`recordedAt` mit einer Markierung „nachgetragen"** in der Tagesliste. Verworfen, und das ist die
inhaltlich schwerste Ablehnung hier: eine solche Markierung sieht aus wie eine Aussage über
**Vollständigkeit** — und genau die kann diese App nicht treffen. ADR 0011 hat den Durchschnitt
verworfen, *weil* „teilweise erfasst" von „vollständig erfasst" nicht unterscheidbar ist; ein live
erfasster Tag kann genauso lückenhaft sein wie ein nachgetragener. Ein Abzeichen, das die
Unterscheidung andeutet, ohne sie zu leisten, verleitet zu einem falschen Schluss.

**`recordedAt` als Feld ohne Anzeige**, als Vorsorge wie `updatedAt`. Verworfen, weil der
ULID-Fund es zu reiner Redundanz macht: ein zweites Feld, das nichts liest, für eine Angabe, die
schon dasteht.

**„Auf bestehende Einträge anwenden", gesammelt.** Nach einer Wertkorrektur am Lebensmittel fragen,
ob die Historie mitkommt — die Wahl, die ADR 0001 ausdrücklich eröffnet hat. Verworfen: es ist eine
Massenumschreibung der Historie ohne Rückgängig, und sie bräuchte einen wählbaren **Zeitraum**, den
die App nirgends hat (ADR 0011 hat freie Zeiträume verworfen). Entscheidend ist aber die freundliche
Richtung von ADR 0014s Prüfstein: **das ist nachrüstbar.** Snapshot und Lebensmittel liegen beide
vor, die Berichtigung wäre jederzeit später berechenbar — Aufschub kostet nichts.

**„Werte auffrischen" je Eintrag**, eine Zeile im Blatt, die den Snapshot gegen den heutigen Stand
tauscht. Dieselbe Ablehnung im Kleinen, und dazu: eine dritte Zeile im Blatt für einen seltenen
Fall, die eine vergangene Tagessumme still ändert.

**Eigene Bedienelemente für Datum und Uhrzeit**, im Stil des Gramm-Steppers. Verworfen zugunsten
der nativen Felder: Datums- und Zeitformate von Hand sind Arbeit ohne Gewinn, und das systemeigene
Rad ist geübte Bedienung.

## Consequences

- **Das Blatt bekommt zwei neue Zeilen** — eine Uhrzeit-Zeile im `new`-Modus, eine Zeile „Zeitpunkt
  ändern" im `correct`-Modus. Beide zugeklappt. Das verschärft, was ADR 0020 schon als Preis
  genannt hat: bei offener Tastatur ist die Höhe eng.
- **Für die Picker gilt die Platzierungsregel von ADR 0021 mit** — und ob der iOS-Kalender-Popover
  und das Zeit-Rad `window.visualViewport` wie die Tastatur verkleinern, ist **[UNSICHER]** und im
  Browserfenster nicht prüfbar. Der Befund aus #13 („Sichern" lag hinter der Tastatur) kann sich
  hier wiederholen; geprüft wird am Gerät. Die Karte führt das bei der Nebelstelle
  „Umsetzungsreife der Tastaturregel".
- **Ein falsch gerechneter Eintrag ist nur zu Fuß zu heilen:** löschen und neu erfassen — und weil
  das Neuerfassen den Zeitpunkt neu setzt, danach „Zeitpunkt ändern". Wer zwei Wochen mit einem
  falschen KH-Wert erfasst hat, hat Arbeit.
- **Einen alten Tag nachzutragen verschiebt die Kachelreihenfolge.** Ein Lebensmittel, dessen
  Zeitpunkt zwei Monate zurückliegt, fällt aus dem Nutzungsfenster und rutscht nach hinten, obwohl
  man es gerade getippt hat.
- **Ein Eintrag kann einen Urlaubs-Offset mit einer zuhause getippten Uhrzeit tragen.** Eine kleine
  Unwahrheit im Datensatz, folgenlos, weil nichts den Offset liest.
- **Nichts baut darauf, dass Vergangenes stillsteht.** Verlauf, Tagesverbrauch, Läufe,
  Vorschlagsreihenfolge und Herkunft sind alle abgeleitet und werden nach ADR 0012 bei jedem
  Rendern gerechnet; und weil der Zielwert nach ADR 0009 versioniert ist, wird ein umdatierter
  Eintrag gegen den Zielwert bewertet, der an seinem **neuen** Tag galt. Beides war kein Zufall,
  aber es ist hier zum ersten Mal geprüft.
- **`updatedAt` ändert sich beim Umdatieren**, `eatenAt` und `updatedAt` laufen also weiter
  auseinander — genau die Arbeitsteilung aus ADR 0014.
- **Kein Rückgängig**, hier wie überall (ADR 0018, ADR 0020). Ein versehentlich umdatierter Eintrag
  wird ein zweites Mal umdatiert.
