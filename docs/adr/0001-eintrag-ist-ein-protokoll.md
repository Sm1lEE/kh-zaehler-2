# Ein Eintrag ist ein Protokoll, kein Live-Query

Ein Eintrag hält den Namen und den KH-Wert des Lebensmittels fest, mit dem im Moment der
Erfassung gerechnet wurde (bei Portionseingabe zusätzlich Portionsname, Portionsgewicht und
Anzahl), und berechnet seine Kohlenhydrate daraus — statt den heutigen Stand des Lebensmittels
nachzuschlagen. Die Referenz auf das Lebensmittel bleibt daneben erhalten, aber nur für
Zugehörigkeit: Favoriten, „nochmal", Gruppierung in Statistiken.

Ausschlaggebend ist, dass die Startliste mit der App ausgeliefert wird. Bei reiner Referenz
würde ein Deployment, das einen KH-Wert korrigiert, rückwirkend die Zahlen vergangener Monate
verändern, ohne dass der Nutzer etwas getan hat — für jemanden, der zurückblättert, um einen
entgleisten Tag zu verstehen, ist eine sich still ändernde Historie wertlos. Dazu kommt: ein
eigenes Lebensmittel darf gelöscht werden, ohne die Historie zu zerreißen, ein Export bleibt
für sich lesbar, auch wenn die Liste des Zielgeräts abweicht, und Auswertungen vergangener
Zeiträume bleiben reproduzierbar.

Aus demselben Grund ist der **Zielwert versioniert** (`{ validFrom, grams }`): würde er als
einzelne Zahl geführt, färbte eine Erhöhung rückwirkend vergangene Tage grün und die Statistik
behauptete eine Verbesserung, die es nie gab. In der Oberfläche bleibt es ein einziges Feld —
es zu ändern hängt still einen neuen Stand mit heutigem Datum an.

## Consequences

- Eine Wertkorrektur heilt die Vergangenheit nicht. Ob es zusätzlich ein „auf bestehende
  Einträge anwenden" gibt, ist eine eigene Entscheidung — die Snapshot-Form eröffnet diese
  Wahl, eine reine Referenz würde sie erzwingen. **Entschieden in ADR 0022: es gibt es nicht.**
  Der Snapshot ist unantastbar, weder gesammelt noch je Eintrag auffrischbar; ein falsch
  gerechneter Eintrag wird gelöscht und neu erfasst. Ausschlaggebend war nicht die Ablehnung als
  solche, sondern dass Aufschub hier nichts kostet: Snapshot und Lebensmittel liegen beide vor,
  die Berichtigung bleibt jederzeit nachrüstbar.
- Name und KH-Wert liegen redundant in jedem Eintrag. Bei der erwarteten Größenordnung von
  einigen tausend Einträgen im Jahr ist das ohne Belang.
- Einträge, die vor dem ersten gesetzten Zielwert liegen, haben keinen und werden nicht
  bewertet.
