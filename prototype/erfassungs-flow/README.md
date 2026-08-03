# Prototyp — Erfassungs-Flow (Ticket #12)

Wegwerf-Code. Lebt nur auf dem Branch `prototype/erfassungs-flow` und beantwortet **eine** Frage:

> Wie fühlt sich der Weg von „ich esse gerade etwas" bis „der Eintrag steht" an?

Drei Varianten auf einer Route, umschaltbar über `?variant=A|B|C` und die schwebende Leiste unten
(Pfeiltasten ← → gehen auch).

| Variante | Kern                                                                                            |
| -------- | ----------------------------------------------------------------------------------------------- |
| **A**    | Eine Liste, Mengeneingabe **inline in der Zeile**, bleibt für den nächsten Eintrag offen         |
| **B**    | **Ein Textfeld zuerst**; häufiger Fall = ein Tipp auf die Mengen-Pille, sonst Vollbild-Zahlenblatt |
| **C**    | **Blatt über dem Tag**, Kachelraster, Stepper — und die **Tagesfolge** live daneben              |

## Starten

```sh
npm install
npm run dev     # --host ist gesetzt: die Netzwerk-URL läuft auf dem iPhone
```

## Was hier absichtlich nicht stimmt

- **Die Tagesansicht ist ein Platzhalter.** Sie ist Ticket #13 und darf hier nicht entschieden
  werden — sie existiert nur, damit der Flow seinen Einstieg und seine Folge hat.
- **Kein IndexedDB, alles im Arbeitsspeicher.** Persistenz ist das, was der Prototyp *prüft*,
  nicht das, worauf er sich stützt. Neu laden = alles zurück auf den Startbestand.
- **Speicher-Latenz ist gefälscht.** Der Schalter in der Leiste stellt _schnell_ (120 ms),
  _träge_ (900 ms) und _kaputt_ ein. Echt sind einstellige Millisekunden (ADR 0012) — die Stufen
  gibt es nur, damit Wartezustand und **Fehlerfall** überhaupt zu sehen sind.
- **Lebensmitteldaten sind erfunden**, nicht die kuratierte Startliste (das ist #15).
- Kein Test, keine Fehlerbehandlung über das Nötigste hinaus, keine Abstraktionen.

## Was schon entschieden ist und hier gilt

Gramm sind die Wahrheit, Portion ist ein Umrechner, Gramm tippen löst die Portion ab (ADR 0003);
gerundet wird einmal, beim Eintrag (ADR 0004); eine Liste, eine abgeleitete Vorschlagsreihenfolge,
Suche filtert dieselbe Liste (ADR 0010); Vorbelegung kommt aus dem letzten Eintrag;
gesichert wird **vor** der Anzeige, eine Handlung = eine Transaktion (ADR 0012); **keine Entwürfe**.
