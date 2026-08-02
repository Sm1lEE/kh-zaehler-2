# Nutzerdaten liegen neben der Startliste, nicht darin

> **Ersetzt durch [ADR 0005](0005-die-lebensmittelliste-gehoert-dem-nutzer.md).** Die Begründung
> unten setzt voraus, dass die Startliste zur Laufzeit im Bundle wohnt und beim Deployment ersetzt
> wird. Wird sie stattdessen einmalig nach IndexedDB übernommen, entsteht die Kollision nicht, die
> die getrennten Bestände vermeiden sollten. Der **dauerhafte ID-Vertrag** aus diesem ADR gilt
> unverändert weiter — ADR 0005 dehnt ihn auf alle Datensätze aus.

Die mitgelieferte Startliste und alles, was der Nutzer beisteuert, sind getrennte Bestände.
Favoriten, Korrekturen, Ausblendungen und eigene Lebensmittel sind eigene Datensätze, die per
ID in die Startliste zeigen; auf einen mitgelieferten Datensatz wird nie geschrieben. Die
Herkunft eines Lebensmittels — mitgeliefert, mitgeliefert und korrigiert, oder eigen — wird
daraus abgeleitet und nicht als Feld geführt.

Der Grund ist die Auslieferung: die Startliste kommt als JSON mit der App und wird beim Update
ersetzt. Alles, was auf einem mitgelieferten Datensatz stünde, wäre beim nächsten Deployment
weg. Die naheliegende Alternative — ein einziger Bestand mit einem `herkunft`-Feld, in den die
Auslieferung hineingemischt wird — verlangt bei jedem Update ein Zusammenführen von
Nutzeränderung und neuem Lieferwert; getrennte Bestände lassen diese Arbeit gar nicht erst
entstehen.

Daraus folgt: **Die ID eines mitgelieferten Lebensmittels ist ein dauerhafter Vertrag.**
Einträge, Favoriten, Korrekturen und Exporte zeigen darauf. Sie darf zwischen Releases nie neu
vergeben, recycelt oder umnummeriert werden — auch dann nicht, wenn das Lebensmittel umbenannt
oder sein Wert korrigiert wird. Die IDs sind eigene, sprechende Kennungen (`milch-3-5`), nicht
die Schlüsselnummer des Bundeslebensmittelschlüssels: die Kuratierung legt BLS-Zeilen zusammen,
benennt um und setzt gelegentlich Werte, die so nicht im BLS stehen, sodass eine BLS-Nummer als
Identität eine Lüge wäre. Die BLS-Nummer kommt stattdessen als Herkunftsangabe an den
Datensatz, wo sie zugleich die von CC BY 4.0 geforderte Nachvollziehbarkeit zum Max
Rubner-Institut herstellt.

## Consequences

- „Löschen" bedeutet je nach Herkunft etwas anderes: eigene Lebensmittel verschwinden wirklich,
  mitgelieferte lassen sich nur ausblenden — und das Ausblenden ist wieder ein Nutzer-Datensatz.
- Beim Lesen muss die Lebensmittelliste aus Startliste, Korrekturen, Ausblendungen und eigenen
  Lebensmitteln zusammengesetzt werden.
- Verschwindet ein Lebensmittel aus einer künftigen Startliste, zeigen Favoriten und
  Korrekturen ins Leere. Der Snapshot in den Einträgen (ADR 0001) ist davon nicht betroffen.
