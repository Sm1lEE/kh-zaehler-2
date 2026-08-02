# Ein Rechenweg: Gramm → Kohlenhydrate

Es gibt genau eine Art, in der die App Kohlenhydrate ermittelt: `grams × carbsPer100g ÷ 100`. Jedes
Lebensmittel trägt seinen KH-Wert je 100 g, jeder Eintrag trägt Gramm, und daraus fällt die Zahl.
Kein zweiter Modus, keine Umrechnung, keine Ausnahme.

Der Grund ist nicht Sparsamkeit, sondern Nachprüfbarkeit. Ein zweiter Rechenweg verdoppelt jede
Stelle, die Kohlenhydrate ermittelt — Anzeige, Tagesverbrauch, Statistik, Export, Import —, und
jede dieser Stellen ist eine Gelegenheit, sich zu widersprechen. Wer wissen will, warum am Dienstag
87 g dastehen, soll einer einzigen Multiplikation folgen können.

Vier Dinge folgen daraus, und alle vier sind bewusste Absagen:

**Kein „KH je Stück".** Ei, Brötchen und Banane bekommen keinen eigenen Modus, sondern eine
**Portion** — „1 Brötchen = 58 g" ist derselbe Sachverhalt, nur ohne zweite Rechenart. Ein
Lebensmittel, das ausschließlich je Stück existierte, wäre eines, dessen Gewicht niemand kennt; dann
könnte man es auch nicht nachwiegen, wenn man es genauer wissen will. Die Festlegung „ein Brötchen
wiegt 58 g" muss ohnehin jemand treffen — als Portion ist sie sichtbar, als „KH je Stück" versteckt
sie sich in einer Zahl, die keiner mehr hinterfragen kann.

**Keine Dichte.** Milch und Saft werden je 100 g geführt wie alles andere. Volumen erscheint
ausschließlich als Portionsetikett mit hinterlegtem Grammgewicht („1 Glas (200 ml)" = 206 g); die
Dichte steckt einmalig in der Kuratierung dieser Portion, nicht als Feld im Datenmodell, wo sie bei
95 % der Lebensmittel leer bliebe. Der Fehler dessen, der 200 ml als 200 g erfasst, liegt bei Milch
(Dichte ≈ 1,03) unter 0,3 g Kohlenhydraten — weit innerhalb der Streuung, die im KH-Wert selbst
steckt.

**Kein Quellfaktor, und deshalb sind roh und gekocht zwei Lebensmittel.** Reis hat roh ~78 g KH je
100 g, gegart ~28 — Faktor 2,8. Das ist die einzige Verwechslung im Mengenmodell, die nicht 5 %
danebenliegt, sondern das Dreifache, und für einen Diabetiker damit die einzige, die die App aktiv
verhindern muss. Sie wird nicht durch Umrechnen verhindert (der Quellgrad hängt an Kochzeit und
Sorte — ein fester Faktor wäre eine erfundene Zahl mit dem Anschein von Genauigkeit), sondern durch
Trennung: **wo sich roh und gekocht wesentlich unterscheiden, ist der Zustand Pflichtbestandteil des
Namens und ein nackter Name verboten.** Es gibt „Reis, roh (Trockengewicht)" und „Reis, gekocht",
aber kein „Reis". Beide werden ausgeliefert, weil beide echte Erfassungswege sind: Nudeln wiegt man
vernünftigerweise roh ab, den Rest vom Vortag gekocht. Wo der Zustand nicht trennt, bleibt der Name
schlicht — rohe Kartoffeln isst niemand, also heißt es „Kartoffeln, gegart" und fertig. Ein Feld
`state` scheidet aus, weil die Lebensmittelliste flach ist und jeder Eintrag allein am Namen
unterscheidbar sein muss (Issue #4).

**Eine Portion trägt ein Gewicht, nie Kohlenhydrate.** „1 Scheibe = 45 g", nicht „1 Scheibe = 21 g
KH". Der KH-Weg wäre eine zweite Wahrheit neben dem KH-Wert des Lebensmittels: korrigiert der Nutzer
den KH-Wert, driftet die Portion still davon weg und liefert weiter den alten Stand. Das Grammgewicht
dagegen ist eine eigenständige, überprüfbare Tatsache über das Lebensmittel, die vom KH-Wert
unabhängig richtig oder falsch ist.

Daraus ergeben sich zwei Invarianten für den Eintrag:

- **Trägt ein Eintrag einen Portions-Snapshot, gilt immer `grams = portion.count × portion.grams`.** Die
  Anzahl anzupassen behält die Portion; die Gramm anzupassen löst sie ab, und der Eintrag wird ein
  reiner Gramm-Eintrag. Ein Snapshot, der „2 × 45 g" behauptet und daneben 105 g führt,
  widerspricht sich selbst, und jeder spätere Leser — Statistik, Export, Import auf einem fremden
  Gerät — müsste raten, welches Feld gewinnt. Die Anzahl stattdessen mitzuziehen ergäbe „2,33
  Scheiben", eine Zahl, die niemand gegessen hat.
- **Kein Eintrag ohne Lebensmittel.** Auch die geschätzte Restaurantmahlzeit läuft über ein eigenes
  Lebensmittel: Teller schätzen, KH-Wert je 100 g festlegen, Gramm erfassen. Das Lebensmittel darf
  hinterher gelöscht werden — der Snapshot nach ADR 0001 überlebt das.

## Consequences

- **Die Anzahl ist eine Dezimalzahl** (`1.5`), nicht ganzzahlig: „1½ Scheiben" und „½ Brötchen" sind
  Alltag. Brüche sind reine Darstellung, im Modell steht eine Zahl.
- **Die Startliste wird länger und die Suche schwerer.** „Nudeln" liefert garantiert zwei fast
  gleiche Treffer. Das ist derselbe Preis, den die flache Liste ohne Varianten schon einmal bezahlt
  hat (Issue #4), hier ein weiteres Mal — und er wird über Suche, Favoriten und Zuletzt-benutzt
  bezahlt, nicht über das Datenmodell.
- **Jedes Stückgewicht ist eine eigene Festlegung.** Für deutsche Portionsgewichte gibt es keine
  freie Quelle (belegtes Negativergebnis, siehe Issue #2); jede Portion braucht deshalb einen
  Portionsbeleg. Der Stück-Modus hätte diese Arbeit nicht erspart, nur unsichtbar gemacht.
- **Einmalige Auswärts-Mahlzeiten kosten eine Kopfrechnung** (60 g KH auf einem 400-g-Teller sind 15
  je 100 g) und hinterlassen ein Lebensmittel, das man löschen muss. Ein „geschätzt"-Kennzeichen am
  Eintrag wurde erwogen und verworfen: es hätte vier Stellen in Anzeige, Eingabe, Export und einer
  weiteren Invariante berührt, ohne je in eine Rechnung einzugehen.
