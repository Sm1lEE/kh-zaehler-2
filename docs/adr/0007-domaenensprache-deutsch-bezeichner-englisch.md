# Domänensprache Deutsch, Bezeichner Englisch

**Alles Code-Bezogene ist englisch.** Bezeichner jeder Art — Typen, Felder, Funktionen,
Enum-Werte, Dateinamen, Testnamen, Export-Schlüssel —, dazu Kommentare, Commit-Nachrichten,
Branch-Namen und **jeder Code-Block in einem Dokument**, auch wenn die Prosa ringsum deutsch ist.

**Deutsch bleibt zweierlei**: die Oberfläche, also alles, was der Nutzer liest, samt den
kuratierten Lebensmittelnamen — und die laufende Sprache der Dokumente: `CONTEXT.md`, ADRs und
Issues.

Die Grenze läuft damit nicht zwischen Dateitypen, sondern zwischen *beschreiben* und
*benennen*. Ein ADR-Absatz beschreibt eine Entscheidung und ist deutsch; das JSON darin benennt
Felder und ist englisch. Eine Commit-Nachricht beschreibt zwar auch, aber sie beschreibt einen
Diff und zitiert dessen Bezeichner — sie steht deshalb auf der englischen Seite.

Jeder Glossareintrag in `CONTEXT.md` trägt neben seinem deutschen Begriff die englische
Entsprechung als `_Code_`-Zeile; diese Tabelle ist die einzige Stelle, an der übersetzt wird.

## Considered Options

**Deutsche Bezeichner** wären die orthodoxe Antwort und sind ernsthaft erwogen worden. Die
Ubiquitous Language verlangt, dass im Code genau das Wort steht, das im Gespräch fällt — jede
Übersetzung ist eine Fuge, an der Bedeutung verloren geht. Und dieses Glossar hat teuer
erarbeitete Begriffe, die im Englischen keine saubere Entsprechung haben: `Portionsbeleg`,
`Basisdatenabgleich`, `Referenzkopie`. `portionEvidence` ist blasser als sein Original.

Dagegen stehen drei Dinge. Erstens **mischt sich Deutsch nicht**: `khWert`, `zurueckgezogen`,
`gültigAb` stehen zwangsläufig neben `map`, `length`, `toFixed` und `IDBTransaction`, und
Umlaute in Bezeichnern erzwingen bei jedem Wort eine Extra-Entscheidung (`gueltigAb`? `gultigAb`?
`gültigAb`?) — genau die Sorte Uneinheitlichkeit, die sich über hundert Felder summiert.
Zweitens **verlangt der Export ohnehin eine Entscheidung** (Issue #11), und ein Format, das ein
anderes Werkzeug einmal lesen soll, ist in Englisch schlicht anschlussfähiger. Drittens ist der
Verlust **einseitig behebbar**: die `_Code_`-Zeile im Glossar hält beide Wörter nebeneinander,
sodass der deutsche Begriff nirgends verschwindet — er steht nur nicht im Bezeichner.

Der Kompromiss „deutsche Domänentypen, englischer Rest" wurde verworfen. Er verlagert die Fuge
nur an eine schlechter definierte Stelle: `Lebensmittel.carbsPer100g` verlangt bei jedem
einzelnen Bezeichner eine Grenzziehung, statt sie einmal zu ziehen.

## Consequences

- **Der Export trägt englische Schlüssel.** Das ist der Teil dieser Entscheidung, der wirklich
  hart ist: sobald ein Export auf dem Gerät eines Nutzers liegt, kostet ein Rename eine
  Migration. Innerhalb des Codes bleibt jeder Name bis dahin frei änderbar.
- **Enum-Werte sind Code, Anzeigetexte sind Übersetzung.** Ein Mahlzeit-Etikett heißt im Modell
  `'breakfast'` und in der Oberfläche „Frühstück". Die Zuordnung liegt in der Anzeigeschicht,
  nicht im Datensatz.
- **`BE` und `KE` bleiben, wie sie sind.** Broteinheit und Kohlenhydrateinheit sind Fachkürzel
  der deutschen Diabetologie ohne englische Entsprechung — sie sind Werte, keine Bezeichner, und
  werden nicht übersetzt. Dasselbe gilt für `bls` (Bundeslebensmittelschlüssel).
- **Kuratierte Daten bleiben deutsch.** „Reis, roh (Trockengewicht)" ist Inhalt, nicht Bezeichner.
  Auch die sprechenden IDs der Startliste bleiben deutsch (`milch-3-5`, `vollkornbrot`) — sie sind
  nach ADR 0002/0005 ein dauerhafter Vertrag und dürfen nie umbenannt werden, also wäre eine
  Übersetzung hier nicht nur unnötig, sondern verboten.
- **Ein englischer Commit verweist auf ein deutsches Issue.** Das ist gewollt und keine
  Inkonsistenz: das Issue trägt die Begründung, der Commit die Änderung. Wer den Titel des Issues
  im Commit braucht, referenziert dessen Nummer, statt ihn zu übersetzen.
- **Kommentare tragen keine zusammenhängenden Begründungen.** Die gehören ins ADR, wo sie deutsch
  sein dürfen und Platz haben. Was im Kommentar bleibt, ist kurz genug, dass Englisch nichts kostet.
- **Die `_Avoid_`-Listen des Glossars binden das Englische nicht automatisch.** Sie verhindern
  deutsche Synonym-Drift im Gespräch. Wo ein Verbot allerdings einen *Denkfehler* markiert, gilt
  es weiter: `seed`, `sync` und `migrate` sind für den Basisdatenabgleich genauso falsch wie
  „Seed", „Sync" und „Migration", weil sie eine einmalige Initialisierung oder eine
  Merge-Maschine unterstellen, die ADR 0005 gerade abgeschafft hat.
