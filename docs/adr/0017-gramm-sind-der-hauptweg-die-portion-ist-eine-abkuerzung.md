# Gramm sind der Hauptweg, die Portion ist eine Abkürzung

Beim Erfassen ist das **Grammfeld immer offen, fokussiert und vorbelegt** — und die Portion ist ein
untergeordnetes Angebot, das nur erscheint, wo es eines gibt. Sie **füllt das Grammfeld**, statt es
zu verdrängen; tippt der Nutzer danach Gramm, löst sie sich wieder ab (ADR 0003).

Das dreht die Betonung von ADR 0003 und `CONTEXT.md` um, ohne eine ihrer Regeln zu brechen. Dort
liest sich die Portion als *der* Weg für Stückware, weil „KH je Stück" verboten ist. Der Prototyp zu
#12 hat sie in allen drei ersten Fassungen entsprechend hervorgehoben — und genau das ist am
Wirklichkeitstest gescheitert.

## Warum die Gramm gewinnen

Die Erfassung dieser App ist eine **Wiegehandlung**, kein Abzählen. Aus der Zuarbeit eines echten
Anwenders:

> „Das zuverlässigste ist immer das Abwiegen und Umrechnen anhand des Portionsgewichts."

Zu Hause steht eine Küchenwaage, und jedes Lebensmittel wird einzeln gewogen. Eine hervorgehobene
Portion kostet in diesem Normalfall zwei Handlungen: sie erst abwählen, dann Gramm eingeben. Wo eine
Voreinstellung im häufigen Fall weggeklickt werden muss, ist sie keine Hilfe, sondern eine Maut.

Dazu kommt die **Vorbelegung**: das Grammfeld steht beim Öffnen schon auf der Grammzahl des letzten
Eintrags zu diesem Lebensmittel (ADR 0010). Beim ersten Tastendruck wird sie ersetzt, nicht
ergänzt — sie ist ein Vorschlag, kein Präfix. Damit ist der häufige Fall „wie letztes Mal" schon ohne
jede Portion erledigt.

## Warum die Portion trotzdem bleibt

Geprüft wurde die stärkere Möglichkeit: das Portionskonzept **ganz** zu streichen. Das hätte
`Portion`, `Portionsbeleg` und `Anzahl` aus dem Glossar genommen, den Snapshot am `Entry` verkleinert,
die Sicherung verkleinert und dem belegten Negativergebnis aus #2 — es gibt keine freie deutsche
Quelle für Stückgewichte — seine Bedeutung genommen. Die Vereinfachung ist an einem einzigen Satz
desselben Anwenders gescheitert:

> „Gut zu wissen wenn man sich abgespeichert hat was eine Laugenkastanie, 1/3 Laugenstange oder sowas
> für KH hat."

Damit ändert sich, **wofür** die Portion da ist. Nicht für Stückware, wie ADR 0003 sie begründet hat,
sondern für den Fall **ohne Waage**: unterwegs, beim Bäcker, im Restaurant. Sie ist das Gedächtnis
für eine Schätzung, die man nicht jeden Tag neu anstellen will. Beides gilt gleichzeitig und
widerspruchsfrei — gewogen wird zu Hause, und das ist der Normalfall; die Portion ist der Notbehelf
für draußen, und der ist selten, aber unverzichtbar.

## Gewusst wird das Gewicht, angezeigt werden die Kohlenhydrate

Der Anwender sagt „was … für KH hat" — Kohlenhydrate, nicht Gramm. Das ist wörtlich das, was ADR
0003 als „KH je Stück" verboten hat. Der Widerspruch löst sich auf, weil beim Bäcker **zwei** Dinge
zusammenkommen:

1. Die **offiziellen KH je 100 g** werden erfragt, wo es sie gibt.
2. Das **Stückgewicht wird einmal geschätzt**.

Daraus ergeben sich die Kohlenhydrate der Portion von selbst. Gespeichert wird also das geschätzte
Gewicht, `Portion { name, grams }` bleibt unverändert, und ADR 0003 hält. Der Wunsch „ich will wissen,
was eine Laugenkastanie kostet" ist eine **Anzeigefrage**: jede Portions-Abkürzung zeigt Gewicht
*und* Kohlenhydrate — `1 Stück · 85 g · 43 g KH`.

Das ist nicht nur die verträglichere, sondern die richtigere Speicherung. Wird der KH-Wert des
Lebensmittels später über eine **Reparatur** berichtigt (ADR 0006), ziehen die Kohlenhydrate aller
Portionen automatisch mit. Ein gespeicherter KH-Wert je Stück täte das nicht und wäre ab der
Berichtigung still falsch.

## Was daraus folgt

- **Der `Portionsbeleg` hat seinen häufigsten Fall gefunden:** *geschätzt, mit Stand*, ohne Waage
  entstanden. #2 hat das vorhergesagt; hier ist der Alltag, der es einlöst.
- **Ein Lebensmittel muss unterwegs in einem Durchgang anlegbar sein** — Name, KH je 100 g aus der
  Auskunft, dazu die Portion mit geschätztem Gewicht. Der Bäcker wird einmal gefragt, nicht jedes Mal.
- **Drittel brauchen keine feinere Anzahl.** „1/3 Laugenstange" ist eine **eigene benannte Portion**
  mit eigenem geschätzten Gewicht — so, wie #5 Schwankung generell über mehrere benannte Portionen
  abbildet und nicht über Nachkommastellen. Der Stepper an der Anzahl bleibt bei halben Schritten und
  erscheint erst, wenn eine Portion gewählt ist.
- **Der KH-Wert ist während der Eingabe sichtbar**, nicht erst nach dem Bestätigen. Er rechnet
  synchron aus dem Speicher (ADR 0012), es gibt also keinen Grund, ihn zurückzuhalten.

## Nachtrag aus #13: auch die Gramm bekommen einen Stepper

Der Gerätetest zu #13 hat ein zweites ± hervorgebracht, und damit die Frage, welches wann gilt. Die
Antwort steht in ADR 0020: **ein** Bedienelement, dessen Bedeutung an der Portion hängt. Hängt eine
Portion, verstellt es die **Anzahl** in halben Schritten — die Fassung von oben, unverändert. Hängt
keine, verstellt es die **Gramm** in festen 10-g-Schritten, angeschrieben und **ohne Einrasten** auf
Vielfache: eine gewogene 137 muss auf 147 gehen, nicht auf 140, sonst frisst der Stepper genau die
Zahl, für die dieses ADR die Gramm zum Hauptweg gemacht hat.

Das Grammfeld bleibt dabei **offen, fokussiert und vorbelegt**. Geprüft und verworfen wurde, den Fokus
fallen zu lassen, damit die Tastatur nicht aufgeht — das hätte den Wiegefall verteuert, um einen
Verdeckungsfehler zu umgehen, der an der Positionierung liegt (ADR 0021).

## Der ehrliche Preis

Das Gewicht einer Bäckerportion ist eine **Schätzung**, und die App zeigt daraus eine glatte
Grammzahl Kohlenhydrate. Die Genauigkeit der Anzeige übersteigt damit die Genauigkeit der Grundlage,
und nichts an der Zahl verrät das. Der `Portionsbeleg` hält es fest, aber er steht nicht im
Erfassungsweg. Wer diese Portion benutzt, muss wissen, dass er eine Schätzung benutzt — die App kann
es ihm sagen, aber sie kann es nicht ausrechnen.
