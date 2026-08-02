# Gerundet wird einmal, beim Eintrag

Die Kohlenhydrate eines Eintrags werden auf **ganze Gramm kaufmännisch gerundet**, und das ist von da
an sein Wert. Der Tagesverbrauch ist als die **Summe dieser gerundeten Werte definiert** — nicht als
gerundete Summe der exakten. Dasselbe gilt für jede Woche, jeden Monat, jede Statistik und jeden
Export: alle addieren dieselben Zahlen.

Der Grund ist, dass ein Eintrag damit **genau eine** KH-Zahl hat. Die naheliegende Alternative — exakt
rechnen und erst beim Anzeigen runden — gibt jedem Eintrag zwei Zahlen, eine exakte und eine
angezeigte, und zwingt jede Stelle, die summiert, zu einer eigenen Entscheidung darüber, welche gilt.
Tagesansicht und Statistik entstehen unabhängig voneinander und werden diese Entscheidung
verschieden treffen; dann zeigt die Monatsübersicht eine Summe, die nicht herauskommt, wenn man die
dreißig angezeigten Tagesverbräuche addiert. So geht es auf jeder Aggregationsebene auf, und wer
nachrechnet, findet, was dasteht.

Bezahlt wird das mit Genauigkeit, aber sehr wenig davon: der Rundungsfehler je Eintrag liegt
gleichverteilt zwischen −0,5 und +0,5 g und ist unverzerrt, hebt sich also teilweise auf. Bei
fünfzehn Einträgen am Tag beträgt die typische Abweichung rund 1 g, in 95 % der Tage unter 2,5 g —
auf 200 g Tagesverbrauch etwa ein halbes Prozent, deutlich unter der Unsicherheit, die im KH-Wert
selbst steckt, sobald eine Brotscheibe dicker geschnitten ist als hinterlegt.

## Consequences

- **BE und KE werden aus dem gerundeten Grammwert des Eintrags gerechnet**, nicht aus dem exakten,
  und mit einer Dezimale angezeigt. Sonst käme die Inkonsistenz durch die Hintertür wieder herein.
- **Sehr kleine Einträge lesen sich als `0 g KH` und zählen null** — der Schuss Milch im Kaffee mit
  0,4 g. Bewusst hingenommen; für einen KH-Zähler ist das nichts. Wer es feiner will, ändert nicht
  die Regel, sondern ihre Auflösung: dieselbe Rundung auf eine Dezimale.
- **KH-Werte der Startliste werden auf eine Dezimale kuratiert.** Der BLS liefert zwei (`41,96`),
  aber die zweite ist Scheingenauigkeit — hinter dem Wert steht ein Mittel über Sorten, Erntejahre
  und Bäcker.
- **Ausdrücklich verworfen:** Einträge so zu runden, dass sie sich zur Summe fügen (mal 29, mal 30,
  je nach Rest). Dann hinge die angezeigte Zahl eines Eintrags davon ab, was sonst am Tag steht —
  derselbe Eintrag sähe morgen anders aus.
