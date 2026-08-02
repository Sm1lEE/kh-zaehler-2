# Die Lebensmittelliste gehört dem Nutzer

_Ersetzt [ADR 0002](0002-nutzerdaten-liegen-neben-der-startliste.md)._

Es gibt **einen** Bestand an Lebensmitteln, und er gehört dem Nutzer. Die ausgelieferte
Startliste wird beim Basisdatenabgleich in diesen Bestand übernommen; von da an ist jeder
Datensatz gleichberechtigt änderbar und wirklich löschbar, gleichgültig ob er einmal
mitgeliefert wurde. Es gibt keine Korrektur-, Ausblendungs- und Eigenbestände mehr, die beim
Lesen zusammengesetzt werden müssten.

Das ausgelieferte JSON bleibt trotzdem im Bundle liegen, aber in anderer Rolle: als
**Referenzkopie**. Sie wird nie angezeigt und nie gelesen, um die Lebensmittelliste
zusammenzubauen — sie beantwortet drei Fragen: Woher stammt dieser Datensatz? Was stand
ursprünglich darin? Und was lässt sich wiederherstellen, wenn der Nutzer etwas gelöscht hat, das
er zurückwill?

Ausschlaggebend ist, dass die Begründung von ADR 0002 eine Annahme über die Bauform war, kein
Naturgesetz. Sie lautete: die Startliste kommt als JSON mit der App und wird beim Deployment
ersetzt, also wäre alles, was auf einem mitgelieferten Datensatz stünde, beim nächsten Update
weg. Das gilt nur, solange die Startliste zur Laufzeit *im Bundle wohnt*. Wird sie einmalig nach
IndexedDB übernommen, schreibt der Nutzer nie auf etwas, das ein Deployment anfasst, und die
Kollision, die ADR 0002 vermeiden wollte, entsteht gar nicht erst. Was bleibt, ist der Preis der
getrennten Bestände: jeder Lesevorgang muss vier Quellen mischen, „Löschen" ist bei
mitgelieferten Lebensmitteln eine Lüge, und ein Export aus Diffs bedeutet auf dem Zielgerät je
nach App-Version etwas anderes.

Damit die Liste nach der Übernahme nicht einfriert, läuft der **Basisdatenabgleich** bei jedem
Start und ist rein additiv. Ein Verzeichnis hält fest, welche IDs je ausgeliefert wurden;
eingefügt wird nur, was dort noch nie stand. Bestehende Datensätze werden nie überschrieben —
Wertänderungen laufen ausschließlich über Reparaturen (ADR 0006). Das Verzeichnis löst zugleich
das Wiedergänger-Problem: Löscht der Nutzer ein Lebensmittel, bleibt seine ID vermerkt, und kein
Update bringt es zurück. Grabstein-Datensätze braucht es dafür nicht.

Der **dauerhafte ID-Vertrag aus ADR 0002 überlebt unverändert** und gilt jetzt für alle
Datensätze statt nur für mitgelieferte: eine einmal vergebene ID wird nie neu vergeben,
recycelt oder beim Umbenennen mitgeändert. Damit sie sich nicht in die Quere kommen, liegen die
IDs in getrennten Namensräumen: **mitgelieferte sind kuratiert und sprechend** (`milch-3-5`),
**eigene sind ULIDs**, zufällig erzeugt. Eine sprechende ID für ein eigenes Lebensmittel würde
früher oder später mit einem nachgelieferten kollidieren, und beide Auswege wären falsch —
überschreiben zerstört Nutzerdaten, überspringen vermerkt eine ID als ausgeliefert, hinter der
etwas anderes steht. Die Zufalls-ID braucht dafür keine Absprache mit irgendwem, was zugleich
die Eigenschaft ist, die ein späterer Sync verlangen würde.

## Consequences

- **Ein Datensatztyp, kein Herkunfts-Feld.** Ein eigenes Lebensmittel ist technisch dasselbe wie
  ein geändertes mitgeliefertes; Felder, die nur mitgelieferte tragen (BLS-Schlüssel), sind
  optional. Die Herkunft wird weiterhin abgeleitet, jetzt aus dem Vergleich gegen die
  Referenzkopie.
- **Löschen ist echtes Löschen, ohne Sperre**, auch bei mitgelieferten Lebensmitteln. Zeigen
  Einträge darauf, benennt der Dialog es („Wird in 47 Einträgen verwendet. Diese bleiben
  unverändert."). „Ausblenden" als eigener Zustand entfällt ersatzlos.
- **Die Referenz im Eintrag darf ins Leere zeigen.** Sie ist eine Herkunftsnotiz, keine
  Fremdschlüsselgarantie; die Anzeige lebt vom Snapshot (ADR 0001) und bleibt vollständig.
  „Nochmal erfassen" bietet an, das Lebensmittel aus dem Snapshot neu anzulegen — mit neuer ID.
- **Favoriten kaskadieren** und verschwinden mit dem Lebensmittel.
- **Der erste Start ist kein Sonderfall.** Leeres Verzeichnis, alles wird eingefügt, derselbe
  Code — es gibt keinen Erstinstallations-Zweig, der separat kaputtgehen kann. Der Abgleich läuft
  in einer Transaktion und ist beliebig oft wiederholbar.
- **Der Export wird selbsttragend**, weil er die vollständige Liste trägt statt Diffs gegen eine
  Bundle-Version, die auf dem Zielgerät eine andere sein kann.
- **Dubletten nach Namen sind möglich**: legt der Nutzer „Vollkornbrot" selbst an und wird später
  eines nachgeliefert, existieren beide. Automatisch zusammengeführt wird nichts — das hieße
  raten. Aufgeräumt wird über Suche und Löschen.
- **Ein Verlust der IndexedDB kostet die Nutzeränderungen**, nicht die Basis: der nächste Start
  übernimmt die Startliste erneut.
