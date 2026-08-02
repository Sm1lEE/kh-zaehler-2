# KH-Zähler

Eine lokale, installierbare PWA, mit der Diabetiker die Kohlenhydrate ihrer Mahlzeiten
grammgenau und je Lebensmittel einzeln erfassen. Alles, was erfasst wird, bleibt auf dem
Gerät.

## Language

### Lebensmittel und Mengen

**Lebensmittel**:
Ein Name, den ein Mensch wiedererkennt, zusammen mit seinem KH-Wert je 100 g. Zwei
Lebensmittel dürfen denselben KH-Wert tragen — was sie trennt, ist der Name.
_Avoid_: Produkt, Zutat, Artikel

**KH-Wert**:
Die Gramm Kohlenhydrate je 100 g eines Lebensmittels. Gemeint sind stets die verfügbaren
Kohlenhydrate ohne Ballaststoffe.
_Avoid_: Nährwert, Nährwerte, Kohlenhydratgehalt

**Portion**:
Ein benanntes Gewicht, das zu einem Lebensmittel gehört („1 Scheibe" = 45 g). Ein
Lebensmittel kann mehrere haben oder keine. Eine Portion ist ein Umrechner, keine
Speichereinheit — festgehalten werden immer Gramm.
_Avoid_: Standardportion, Stück, Einheit

**Gramm**:
Das Gewicht eines Lebensmittels in einem Eintrag, und zugleich die einzige Einheit, in der
Kohlenhydrate festgehalten werden.
_Avoid_: Menge, Gewicht

**Anzahl**:
Wie oft eine Portion genommen wurde („2 Scheiben"). Bruchteile sind normal — eine halbe Scheibe ist
kein Sonderfall.
_Avoid_: Menge, Stückzahl

**Portionsbeleg**:
Worauf das Gewicht einer Portion beruht — eine amtliche Schwelle, eine Packungsangabe, eigenes
Wiegen, eine benannte Konvention oder eine Schätzung, jeweils mit Stand. Jede Portion trägt einen,
weil es für deutsche Stückgewichte keine freie Quelle gibt.
_Avoid_: Quelle, Herkunft (steht schon für die Herkunft eines Lebensmittels)

**Anzeigeeinheit**:
BE (12 g) oder KE (10 g), optional zusätzlich zur Grammzahl eingeblendet. Eine reine
Darstellungsform: nichts wird in BE oder KE erfasst oder festgehalten.
_Avoid_: Einheit, Broteinheit als Speichergröße

### Erfassung

**Eintrag**:
Das Protokoll eines gegessenen Lebensmittels zu einem Zeitpunkt. Er hält fest, womit
gerechnet wurde — Name, KH-Wert und gegebenenfalls Portion, so wie sie im Moment der
Erfassung galten — und ändert sich nicht mehr, wenn das Lebensmittel später korrigiert wird.
_Avoid_: Mahlzeit, Erfassung, Log, Datensatz

**Mahlzeit-Etikett**:
Ein optionales Etikett am Eintrag aus einer festen Menge: Frühstück, Mittag, Abend, Snack.
Kein Etikett zu tragen ist ein normaler Zustand.
_Avoid_: Mahlzeit, Kategorie, Tageszeit

**Tag**:
Alle Einträge, deren Zeitpunkt in dasselbe Datum fällt — eine Sicht auf die Einträge, nichts
Eigenständiges.
_Avoid_: Tagebuch, Tageseintrag

**Tagesverbrauch**:
Die Summe der gerundeten Kohlenhydrate aller Einträge eines Tages. Gerundet wird beim Eintrag, nicht
bei der Summe — deshalb geht die Tagesliste sichtbar auf.
_Avoid_: Aufnahme, Konsum, Bilanz, Tagessumme

**Zielwert**:
Die Grammzahl Kohlenhydrate, gegen die ein Tag bewertet wird. Sie gilt ab dem Tag, an dem sie
gesetzt wurde; frühere Tage behalten den Zielwert, der damals galt.
_Avoid_: Limit, Budget, Tagesziel, Grenzwert

**Favorit**:
Ein Lebensmittel, das der Nutzer für den schnellen Zugriff markiert hat.
_Avoid_: Merkliste, Schnellzugriff, Lieblingsessen

### Datenbestand

**Startliste**:
Die handkuratierte Liste von Grundnahrungsmitteln, die mit der App ausgeliefert wird. Für den
Nutzer ist sie unveränderlich; korrigieren und ausblenden kann er sie, überschreiben nicht.
_Avoid_: Datenbank, Lebensmitteldatenbank, Stammdaten

**Lebensmittelliste**:
Alles, was der Nutzer beim Erfassen zur Auswahl hat: die Startliste plus seine eigenen
Lebensmittel, abzüglich der ausgeblendeten.
_Avoid_: Katalog, Auswahl

**Eigenes Lebensmittel**:
Ein Lebensmittel, das der Nutzer selbst angelegt hat. Es existiert nur auf seinem Gerät und
lässt sich wirklich löschen.
_Avoid_: Custom-Eintrag, benutzerdefiniertes Lebensmittel

**Korrektur**:
Eine Änderung des Nutzers an einem Lebensmittel der Startliste. Sie liegt neben der Startliste
und überlebt deshalb App-Updates.
_Avoid_: Override, Anpassung, Patch

**Herkunft**:
Woher ein Lebensmittel stammt — mitgeliefert, mitgeliefert und korrigiert, oder eigen. Sie
ergibt sich daraus, wo das Lebensmittel liegt, und wird nicht eigens vermerkt.
_Avoid_: Quelle, Typ

**Einstellungen**:
Alles, was der Nutzer für sich einstellt — Zielwert, Anzeigeeinheit, Tagesgrenze. Es gibt
keine Accounts und keine Profile.
_Avoid_: Profil, Konto, Nutzerdaten
