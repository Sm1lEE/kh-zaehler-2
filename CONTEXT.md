# KH-Zähler

Eine lokale, installierbare PWA, mit der Diabetiker die Kohlenhydrate ihrer Mahlzeiten
grammgenau und je Lebensmittel einzeln erfassen. Alles, was erfasst wird, bleibt auf dem
Gerät.

## Language

Beschrieben wird auf Deutsch, benannt auf Englisch (ADR 0007). Die
`_Code_`-Zeile eines Eintrags ist die einzige verbindliche Übersetzung: Typen in `PascalCase`,
Felder, Funktionen und Export-Schlüssel in `camelCase`, Dateinamen in `kebab-case`. Wo ein
Begriff kein Feld ist, sondern ein abgeleiteter Zustand, steht das dort.

### Lebensmittel und Mengen

**Lebensmittel**:
Ein Name, den ein Mensch wiedererkennt, zusammen mit seinem KH-Wert je 100 g. Zwei
Lebensmittel dürfen denselben KH-Wert tragen — was sie trennt, ist der Name.
_Avoid_: Produkt, Zutat, Artikel
_Code_: `Food`, Referenz `foodId`

**KH-Wert**:
Die Gramm Kohlenhydrate je 100 g eines Lebensmittels. Gemeint sind stets die verfügbaren
Kohlenhydrate ohne Ballaststoffe.
_Avoid_: Nährwert, Nährwerte, Kohlenhydratgehalt
_Code_: `carbsPer100g` — die Einheit steht im Namen, weil der Wert allein nichtssagend ist

**Portion**:
Ein benanntes Gewicht, das zu einem Lebensmittel gehört („1 Scheibe" = 45 g). Ein
Lebensmittel kann mehrere haben oder keine. Eine Portion ist ein Umrechner, keine
Speichereinheit — festgehalten werden immer Gramm. Sie ist das **Gedächtnis für den Fall ohne
Waage** — unterwegs, beim Bäcker — und deshalb im Erfassungsweg eine **untergeordnete Abkürzung**:
sie füllt das Grammfeld, statt es zu verdrängen, und zeigt Gewicht *und* Kohlenhydrate
(ADR 0017). Zu Hause wird gewogen; dort braucht es sie nicht.
_Avoid_: Standardportion, Stück, Einheit
_Code_: `Portion` mit `name` und `grams`; nicht `Serving`, damit die Übersetzung 1:1 bleibt

**Gramm**:
Das Gewicht eines Lebensmittels in einem Eintrag, und zugleich die einzige Einheit, in der
Kohlenhydrate festgehalten werden.
_Avoid_: Menge, Gewicht
_Code_: `grams`

**Anzahl**:
Wie oft eine Portion genommen wurde („2 Scheiben"). Bruchteile sind normal — eine halbe Scheibe ist
kein Sonderfall. Verstellt wird sie in **halben Schritten**, und erst nachdem eine Portion gewählt
ist. Feiner wird es nicht: „⅓ Laugenstange" ist eine eigene benannte Portion, keine
Nachkommastelle (ADR 0017). Sie teilt sich das ± im Mengen-Blatt mit den Gramm: hängt eine Portion,
gilt die Anzahl; hängt keine, gehen die Gramm in festen 10-g-Schritten (ADR 0020).
_Avoid_: Menge, Stückzahl
_Code_: `count`, eine Dezimalzahl (ADR 0003); nicht `amount`/`quantity`, die „Menge"
zurückbrächten, das hier absichtlich verboten ist

**Portionsbeleg**:
Worauf das Gewicht einer Portion beruht — eine amtliche Schwelle, eine Packungsangabe, eigenes
Wiegen, eine benannte Konvention oder eine Schätzung, jeweils mit Stand. Jede Portion trägt einen,
weil es für deutsche Stückgewichte keine freie Quelle gibt. Der **häufigste Fall ist die
Schätzung ohne Waage**: unterwegs erfragt man die Kohlenhydrate je 100 g und schätzt das
Stückgewicht einmal (ADR 0017).
_Avoid_: Quelle, Herkunft (steht schon für die Herkunft eines Lebensmittels)
_Code_: `PortionEvidence`, am `Portion` als `evidence`; nicht `source`, das zu nah an `origin` liegt

**Anzeigeeinheit**:
BE (12 g) oder KE (10 g), optional zusätzlich zur Grammzahl eingeblendet. Eine reine
Darstellungsform: nichts wird in BE oder KE erfasst oder festgehalten. Sie erscheint **nur im
Mengen-Blatt**, neben den Kohlenhydraten des einzelnen Eintrags — nicht am Tagesverbrauch, weil der
Zielwert in Gramm gesetzt wird und eine zweite Skala dort kein Ziel hätte (ADR 0019).
_Avoid_: Einheit, Broteinheit als Speichergröße
_Code_: `displayUnit: 'BE' | 'KE'` — die Kürzel sind Fachbegriffe und bleiben deutsch

### Erfassung

**Eintrag**:
Das Protokoll eines gegessenen Lebensmittels zu einem Zeitpunkt. Er hält fest, womit
gerechnet wurde — Name, KH-Wert und gegebenenfalls Portion, so wie sie im Moment der
Erfassung galten — und ändert sich nicht mehr, wenn das Lebensmittel später korrigiert wird.
Nachträglich änderbar sind **Menge und Zeitpunkt**, nie der Snapshot: es gibt weder ein „auf
bestehende Einträge anwenden" noch ein Auffrischen einzelner Werte (ADR 0022). Gelöscht wird
restlos, ohne Papierkorb und ohne Grabstein (ADR 0020).
_Avoid_: Mahlzeit, Erfassung, Log, Datensatz
_Code_: `Entry`, Schlüssel `id` — eine ULID, weil Identität sich nicht nachrüsten lässt (ADR 0014);
der Portions-Snapshot darin ist `portion: { name, grams, count }`

**Mahlzeit-Etikett**:
Ein optionales Etikett am Eintrag aus einer festen Menge: Frühstück, Mittag, Abend, Snack.
Kein Etikett zu tragen ist ein normaler Zustand. Gesetzt wird es im Mengen-Blatt über eine
zugeklappte Zeile — beim Anlegen wie beim Korrigieren (ADR 0020). Es wird **nie aus der Uhrzeit
geraten**: die Uhrzeit unterscheidet Snack nicht von Abend, und ein geratener Wert machte aus
„kein Etikett" eine Ausnahme. Es ordnet nichts um; es bildet **Läufe** (ADR 0019).
_Avoid_: Mahlzeit, Kategorie, Tageszeit
_Code_: `mealLabel?: 'breakfast' | 'lunch' | 'dinner' | 'snack'` — die deutschen Anzeigetexte
liegen in der Anzeigeschicht, nicht im Datensatz

**Lauf**:
Mehrere aufeinanderfolgende Einträge eines Tages, die dasselbe Mahlzeit-Etikett tragen. Ein Lauf mit
Etikett trägt in der Tagesansicht eine Überschrift mit Zwischensumme, ein Lauf ohne Etikett steht
schlicht da. Läufe **ordnen nichts um** — die Chronologie bleibt die eine Ordnung (ADR 0008), und
deshalb kann dasselbe Etikett an einem Tag mehrere Läufe bilden.
_Avoid_: Gruppe, Mahlzeit, Block, Abschnitt
_Code_: `labelRuns(entries)` → `LabelRun { label, entries, total }`, abgeleitet — kein Datensatz und
kein Schlüssel im Export

**Zeitpunkt**:
Wann ein Eintrag gegessen wurde, festgehalten als die Uhrzeit, die beim Erfassen dastand. Sie wird
nie umgerechnet — auch nicht, wenn das Gerät später in einer anderen Zeitzone steht. Eine
**fachliche Tatsache**, und deshalb nicht zu verwechseln mit dem **Änderungszeitpunkt**, der das
Gegenteil ist (ADR 0014). Er ist **änderbar**, Datum und Uhrzeit zusammen, und darf **nicht in der
Zukunft** liegen; beliebig weit zurück darf er. Beim Ändern **behält der Eintrag seinen Offset** —
eine korrigierte Uhrzeit ist keine Aussage über die Zeitzone (ADR 0022). Wann ein Eintrag *erfasst*
wurde, ist kein Feld: es steckt in der ULID seiner `id` und wird nirgends angezeigt.
_Avoid_: Datum, Uhrzeit, Zeitstempel, `recordedAt` (gibt es nicht, ADR 0022)
_Code_: `eatenAt`, ein ISO-8601-String mit Offset (`'2026-03-03T19:00+01:00'`, ADR 0008); nicht
`at`, weil der Name aussprechen soll, welche der beiden Zeitangaben gemeint ist

**Nachtrag**:
Ein Eintrag, der für einen vergangenen Zeitpunkt erfasst wird — „das Abendessen von gestern habe ich
vergessen". Der Normalfall, nicht die Ausnahme. Er entsteht, indem man in der Tagesansicht zum Tag
navigiert und dort erfasst; das Datum kommt aus der Ansicht, die Uhrzeit wird gefragt (ADR 0022).
Am Datensatz ist er **nicht erkennbar und soll es nicht sein**: eine Markierung „nachgetragen"
behauptete Vollständigkeit, die die App nicht feststellen kann (ADR 0011).
_Avoid_: Nacherfassung, Backfill, verspäteter Eintrag
_Code_: kein Typ und kein Feld — ein `Entry` wie jeder andere; der Modus des Blatts heißt weiterhin
`'new'`

**Tag**:
Alle Einträge, deren Zeitpunkt auf dasselbe Datum fällt — eine Sicht auf die Einträge, nichts
Eigenständiges. Der Tag beginnt um Mitternacht und ist schlicht der Datumsteil des Zeitpunkts;
es gibt keine verstellbare Tagesgrenze (ADR 0008).
_Avoid_: Tagebuch, Tageseintrag
_Code_: `Day`, abgeleitet — kein gespeicherter Datensatz; `dayOf(entry)` schneidet den Datumsteil
aus `eatenAt`

**Tagesverbrauch**:
Die Summe der gerundeten Kohlenhydrate aller Einträge eines Tages. Gerundet wird beim Eintrag, nicht
bei der Summe — deshalb geht die Tagesliste sichtbar auf. Er ist die **Leitzahl** und steht oben in
der Tagesansicht, mit einem Balken und der Ziellinie darin; eine Überschreitung wird in derselben
neutralen Sprache **benannt** wie eine Unterschreitung, nie eingefärbt (ADR 0019). Dass er
hochzählt, ist zugleich die **einzige** Bestätigung nach dem Sichern (ADR 0012, ADR 0018).
_Avoid_: Aufnahme, Konsum, Bilanz, Tagessumme
_Code_: `dailyTotal` — nennt wie das deutsche Wort die Summe, nicht den Stoff

**Zielwert**:
Die Grammzahl Kohlenhydrate, gegen die ein Tag bewertet wird — eine **weiche Obergrenze**, kein
Tor, das um Mitternacht zuschnappt (ADR 0009). Ein einziger Wert für alle Tage, weder je
Wochentag noch je Mahlzeit. Er ist **optional**: keinen zu haben ist ein normaler Dauerzustand,
und solche Tage werden nicht bewertet. Er gilt ab dem Tag, an dem er gesetzt wurde; frühere Tage
behalten den Zielwert, der damals galt.
_Avoid_: Limit, Budget, Tagesziel, Grenzwert
_Code_: `Target { validFrom: 'YYYY-MM-DD', grams: number | null }`, versioniert als
`settings.targets` (ADR 0001, 0009); `grams: null` ist die Version „ab hier ohne Zielwert", nicht
`goal`, `limit`, `budget`

**Verlauf**:
Das Kalendergitter, in dem jeder vergangene Tag als Balken vor seiner Ziellinie steht — zugleich
die einzige Statistik der App und der einzige Weg in einen vergangenen Tag. Er rechnet **keine
Kennzahlen** aus: kein Durchschnitt, keine Bilanz, keine Serie. Das Bild *ist* die
Zusammenfassung (ADR 0011). Sieben Wochentagsspalten, senkrecht durchlaufend, Älteres oben.
_Avoid_: Statistik, Kalender, Archiv, Historie (steht schon für die Zielwert-Historie)
_Code_: `history` aus `DayCell { day, total, target }`, abgeleitet — kein gespeicherter Datensatz
und kein Schlüssel im Export; die Skala ist `historyScale(cells)`, das Maximum über alle erfassten
Tage

**Lücke**:
Ein Tag innerhalb der Nutzung, an dem nichts erfasst wurde. Sie ist **keine Null**: ein Tag mit
wirklich 0 g Kohlenhydraten ist praktisch unmöglich, „nichts erfasst" heißt fast immer
„vergessen". Im Verlauf trägt eine Lücke ihr Datum ohne Balken.
_Avoid_: Nulltag, leerer Tag, Fehltag
_Code_: `total: null` an der `DayCell`, abgeleitet — kein Feld; `0` ist an dieser Stelle verboten,
weil es eine Behauptung wäre

**Favorit**:
Ein Lebensmittel, das der Nutzer von Hand nach oben gepinnt hat — ausschließlich die manuelle
Markierung. Was die App selbst aus der Nutzung ableitet, ist kein Favorit, sondern eine Klausel
der Vorschlagsreihenfolge. Favoriten stehen untereinander alphabetisch, sind unbegrenzt und
werden nicht mitgeliefert. „Pinnen" ist als eingedeutschtes Verb erlaubt; „die Pins" als Liste
nicht — es gibt keine zweite Liste (ADR 0010).
_Avoid_: Merkliste, Schnellzugriff, Lieblingsessen
_Code_: `isFavorite` — ein Feld am `Food`, amerikanische Schreibung, hier wie überall

**Vorschlagsreihenfolge**:
Die eine Reihenfolge, in der Lebensmittel angeboten werden — in der Liste wie im Suchergebnis,
denn die Suche filtert dieselbe Liste. Vier Klauseln: Favoriten alphabetisch, dann im
Nutzungsfenster Benutztes nach Anzahl der Einträge absteigend (bei Gleichstand die jüngere
Nutzung zuerst), dann früher Benutztes nach letzter Nutzung absteigend, dann nie Benutztes
alphabetisch. Vollständig abgeleitet. „Nutzung" heißt dabei **`eatenAt`, nicht die Eingabezeit**
(ADR 0022) — einen alten Tag nachzutragen verschiebt darum die Reihenfolge, obwohl man gerade
getippt hat.
_Avoid_: Ranking, Relevanz, Sortierung
_Code_: `orderFoods(foods, usageOf)`, abgeleitet — kein gespeicherter Zustand; das Fenster ist die
Konstante `USAGE_WINDOW_DAYS = 30`, die eine Stellschraube, ohne Migration änderbar

**Vorbelegung**:
Gramm und gegebenenfalls Portion, die beim Erfassen schon im Formular stehen — übernommen aus dem
letzten Eintrag zu diesem Lebensmittel, und „letzter" heißt nach **Zeitpunkt**, nicht nach
Eingabezeit: gemeint ist das letzte Mal, dass man es *gegessen* hat (ADR 0022). Sie gilt für jedes Lebensmittel, nicht nur für Favoriten,
und veraltet nie, weil nichts an ihr gespeichert ist. Ohne vorherigen Eintrag gibt es keine. Sie
ist ein **Vorschlag, kein Präfix**: der erste Tastendruck ersetzt sie (ADR 0017) — und weil sie in
Gramm steht, erledigt sie den häufigen Fall „wie letztes Mal" ohne jede Portion.
_Avoid_: Mengenvorschlag, Standardmenge, Schnelleintrag
_Code_: `prefillFor(foodId)` → `{ grams, portion? }`, abgeleitet; nicht `lastAmount` — `amount` ist
unter **Anzahl** gesperrt

**Kachelband**:
Die Lebensmittelliste, wie sie unten in der Tagesansicht liegt — die Erfassung hat keinen anderen
Einstieg (ADR 0018). Im Ruhezustand **eine** waagrechte, seitlich wischbare Reihe in der
Vorschlagsreihenfolge; ein breiter Griffstreifen öffnet sie zum Gitter der ersten sieben plus „Neu".
Aufklappen gibt **Übersicht, nicht Reichweite** — gewischt wird durch alles, und wer weiter sucht,
sucht (ADR 0019, ADR 0021).
_Avoid_: Favoritenleiste (Favoriten sind nur eine Klausel der Reihenfolge), Schnellzugriff, Dock
_Code_: `foodBand`; der aufgeklappte Zustand ist Sitzungszustand und wird nicht gespeichert

**Mengen-Blatt**:
Das Blatt, auf dem eine Menge eingegeben wird — dasselbe für **Anlegen und Korrigieren**, in zwei
Modi, mit dem Löschen darin (ADR 0020). Es trägt Name, KH-Wert, Grammfeld, die
Portions-Abkürzungen, ein ±, die zugeklappte Etikett-Zeile und die **Anzeigeeinheit**. Es sitzt
**über der Tastatur**, sonst liegt „Sichern" darunter (ADR 0021). Dazu je Modus eine zugeklappte
Zeitzeile: beim Anlegen die **Uhrzeit** (nie ein Datum), beim Korrigieren **„Zeitpunkt ändern"** mit
Datum und Uhrzeit, das sich wie „Eintrag löschen" selbst durch sein Interface ersetzt (ADR 0022).
Datum und Uhrzeit werden mit **nativen Feldern** eingegeben.
_Avoid_: Dialog, Modal, Formular, Editor (es gibt keinen zweiten fürs Korrigieren), Verschieben (der
Tag ist kein Ort — es heißt „Zeitpunkt ändern")
_Code_: `AmountSheet` mit `SheetTarget = { kind: 'new' | 'correct', … }`

### Datenbestand

**Startliste**:
Die handkuratierte Liste von Grundnahrungsmitteln, die mit der App ausgeliefert wird. Sie ist
eine Lieferung, kein Bestand: beim Basisdatenabgleich geht sie in die Lebensmittelliste über und
gehört dort dem Nutzer. Ausgelieferte Datensätze sind unveränderlich — Änderungen laufen über
Reparaturen.
_Avoid_: Datenbank, Lebensmitteldatenbank, Stammdaten
_Code_: `shippedFoods`; nicht `seedList`, das eine einmalige Erstbefüllung unterstellt, die es
nach ADR 0005 nicht gibt

**Lebensmittelliste**:
Der eine Bestand an Lebensmitteln, der dem Nutzer gehört. Jeder Datensatz darin ist änderbar und
wirklich löschbar, gleichgültig ob er einmal mitgeliefert wurde.
_Avoid_: Katalog, Auswahl
_Code_: `foods` — es ist schlicht der Bestand an `Food`, kein eigener Typ

**Referenzkopie**:
Die ausgelieferte Startliste, wie sie im Bundle liegen bleibt. Sie wird nie angezeigt und nie
gelesen, um die Lebensmittelliste zusammenzusetzen — sie beantwortet nur, woher ein Datensatz
stammt, was ursprünglich darin stand und was sich wiederherstellen lässt.
_Avoid_: Backup, Original, Default-Liste
_Code_: `referenceCopy`, Zugriff über `referenceFood(id)` — dieselbe Datei wie `shippedFoods`,
aber in anderer Rolle, deshalb ein eigener Name

**Basisdatenabgleich**:
Der Vorgang bei jedem App-Start, der neue Lebensmittel der Startliste übernimmt und offene
Reparaturen anwendet. Rein additiv, idempotent und ohne Sonderfall für den ersten Start; ein
Verzeichnis der je ausgelieferten IDs verhindert, dass Gelöschtes wiederkommt.
_Avoid_: Seed, Migration, Sync, Import
_Code_: `adoptBaseData()` über `baseData` (Startliste + Reparaturen) — „adopt" für das
Übernehmen in den Besitz des Nutzers; `seed`, `sync`, `migrate` und `merge` sind auch im
Englischen verboten, sie unterstellen Erstbefüllung oder eine Merge-Maschine

**Basisdatenstand**:
Zwei Verzeichnisse — welche ausgelieferten IDs und welche Reparaturen schon übernommen wurden. Sie
*sind* der Stand, deshalb braucht der Basisdatenabgleich keine Versionsnummer und keinen Sonderfall
für den ersten Start (ADR 0006). Er ist das **Negativbild der Lebensmittelliste**: zusammen sagen
die beiden „diese Lebensmittel gibt es — und diese hier wurden einmal angeboten und sind fort."
Weil die zweite Hälfte eine Nutzeraussage ist, reist er in der **Sicherung** mit (ADR 0015).
_Avoid_: Seed-Status, Migrationsstand, Version, Gerätebuchführung
_Code_: `baseDataState`, ein einzelnes Objekt im `singletons`-Store (ADR 0012) und ein Schlüssel im
Export; trägt kein `updatedAt`, weil er nichts ordnen muss (ADR 0014)

**Eigenes Lebensmittel**:
Ein Lebensmittel, dessen ID nicht in der Referenzkopie steht — der Nutzer hat es selbst angelegt.
Es trägt eine zufällige ID (ULID), während mitgelieferte sprechende IDs tragen.
_Avoid_: Custom-Eintrag, benutzerdefiniertes Lebensmittel
_Code_: `origin === 'own'`, abgeleitet — kein Feld, kein `isCustom`

**Korrektur**:
Eine Änderung des Nutzers an einem mitgelieferten Lebensmittel. Sie ist kein eigener Datensatz,
sondern ein abgeleiteter Zustand: der Datensatz weicht in einem **ausgelieferten Feld** von der
Referenzkopie ab. Nutzereigene Felder zählen nicht mit — ein Lebensmittel zu pinnen ist keine
Korrektur (ADR 0010).
_Avoid_: Override, Anpassung, Patch
_Code_: `origin === 'shipped-edited'`, Prädikat `isEdited(food)` — abgeleitet

**Reparatur**:
Eine ausgelieferte, gezielte Berichtigung eines bereits ausgelieferten Werts, mit Vorher- und
Nachher-Wert und Begründung. Sie greift nur, solange der Nutzer den Wert nicht selbst geändert
hat, und schreibt keine Einträge um.
_Avoid_: Update, Patch, Hotfix
_Code_: `Repair { id, foodId, field, from, to, reason }` — bewusst ein ungewöhnliches Wort,
damit es sich nicht mit `update` verwechselt

**Herkunft**:
Woher ein Lebensmittel stammt — mitgeliefert, mitgeliefert und korrigiert, oder eigen. Sie ergibt
sich aus dem Vergleich mit der Referenzkopie und wird nicht als Feld geführt. Verglichen werden
die ausgelieferten Felder `name`, `carbsPer100g` und `portions`, nicht der ganze Datensatz
(ADR 0010).
_Avoid_: Quelle, Typ
_Code_: `origin: 'shipped' | 'shipped-edited' | 'own'`, abgeleitet; „mitgeliefert" heißt überall
`shipped`

**Einstellungen**:
Alles, was der Nutzer für sich einstellt — Zielwert und Anzeigeeinheit. Eine Tagesgrenze steht
nicht darunter: sie liegt fest um Mitternacht (ADR 0008). Es gibt keine Accounts und keine
Profile.
_Avoid_: Profil, Konto, Nutzerdaten
_Code_: `settings`, ein einzelnes Objekt im `singletons`-Store (ADR 0012)

### Sicherung

**Sicherung**:
Die eine Datei, die den vollständigen Bestand trägt — Lebensmittelliste, Einträge, Einstellungen und
Basisdatenstand. Sie ist ein echtes Backup, kein Datenauszug: aus ihr allein lässt sich der Zustand
wiederherstellen. Ein Import **ersetzt** damit den vorhandenen Bestand; die Datei *ist* der Zustand
(ADR 0015).
_Avoid_: Backup, Datei, Datenauszug, Rohexport (das ist der Notausgang)
_Code_: `BackupFile` mit den Schlüsseln `app`, `schemaVersion`, `exportedAt`, `foods`, `entries`,
`settings`, `baseDataState` — ab dem ersten ausgelieferten Gerät ein Vertrag (ADR 0012)

**Export**:
Die Handlung, die eine Sicherung erzeugt und aus der App herausgibt — als Download und, wo das
Gerät es zulässt, über das native Teilen-Blatt. Freiwillig und vom Nutzer ausgelöst, nie
automatisch.
_Avoid_: Sichern, Herunterladen, Speichern
_Code_: `exportBackup()`; der Teilen-Weg wird zur Laufzeit mit `navigator.canShare({ files })`
erfragt, nicht angenommen

**Import**:
Die Handlung, die eine Sicherung zurückspielt. Sie prüft die Datei vollständig, bevor sie irgendetwas
schreibt, bricht bei jedem ungültigen Datensatz ganz ab und lädt die App danach neu, damit der
gewöhnliche Startweg den Basisdatenabgleich macht.
_Avoid_: Wiederherstellen, Laden, Einlesen, Zusammenführen (es wird nie zusammengeführt)
_Code_: `importBackup()`; schreibt über `replaceAll(snapshot)` — die einzige Naht-Methode, die den
**Änderungszeitpunkt** nicht setzt, weil ein Import ein Zurückschreiben ist (ADR 0015)

### Speicher

Begriffe der Speicherschicht. Sie beschreiben **keine Domäne** — sie stehen hier, damit die
Übersetzung an einer Stelle bleibt und niemand sie für fachliche Aussagen hält.

**Änderungszeitpunkt**:
Wann ein Datensatz zuletzt geschrieben wurde. Eine reine **Maschinenangabe** zum Ordnen von
Fassungen, kein fachliches Datum: Sie wird nie angezeigt und heute von nichts gelesen. Es gibt sie
nur, weil sie sich nicht nachrüsten lässt — später eingeführt trüge jeder Bestandsdatensatz das
Migrationsdatum (ADR 0014).
_Avoid_: Zeitpunkt (steht für das Essen), Zeitstempel, geändert am
_Code_: `updatedAt` an `Food`, `Entry` und `settings`, ein UTC-Moment
(`'2026-08-02T17:04:11.482Z'`) — bewusst das Gegenteil von `eatenAt`, das eingefrorene Ortszeit ist

**Migrationsleiter**:
Die Kette von Umformungen, mit der Daten einer alten Schema-Version auf die aktuelle klettern — eine
Sprosse je Version, jede eine **reine Funktion** über Datensätze. Sie hat zwei Aufrufer: den
Versionswechsel der eigenen Datenbank und den Import einer alten Sicherung. Nur Inhalt klettert;
Stores und Indizes anzulegen bleibt im Versionswechsel (ADR 0016).
_Avoid_: Migration (steht für den ganzen Vorgang), Upgrade, Konverter
_Code_: `LADDER` und `climb(snapshot, from)`; die Eingangsseite ist bewusst `AnySnapshot`

**Rohexport**:
Der Notausgang aus dem Fehlerbildschirm: alle vorgefundenen Stores mit allen Datensätzen und ihren
Schlüsseln, roh, ohne Deutung. Er kennt weder Lebensmittel noch Eintrag noch Einstellungen — nur
Stores und Datensätze — und rettet deshalb auch eine Struktur, die es beim Schreiben seines Codes
noch nicht gab. Er ist der Notnagel, **keine Sicherung**, und ausdrücklich **keine Importquelle**
(ADR 0013, 0015).
_Avoid_: Export (steht für die freiwillige Handlung), Sicherung, Dump, Backup
_Code_: `rescueDump()`; öffnet IndexedDB **ohne** Versionsnummer, liest je Store `getAll()` **und**
`getAllKeys()` (der `singletons`-Store hat keinen `keyPath`) und darf nichts aus dem Domänenmodell
importieren
