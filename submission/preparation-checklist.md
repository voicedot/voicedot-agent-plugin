# Przygotowanie zgłoszenia Voicedot 0.5.0 — 8.12.2026

## Decyzje

- Wydawca: Good Sheet Sp z o.o.; wszystkie dostępne kraje; bez zakupów i płatności w narzędziach.
- Źródło kandydata, kontrakt, wersja wiedzy i trzy skille wynikają z `contract/source.json`. Wdrożenie źródła sprawdza się osobno.
- Dane demo są fikcyjne: Harbor Notes i Fieldwork Notes. Zachowaj istniejące rozmowy, decyzje i nagrania; nie resetuj ich na potrzeby kolejnej kontroli.
- Piotr zatwierdza dane prywatne i oświadczenia. Codex nie odczytuje ani nie przechowuje hasła recenzenta.
- Film v3 z 1.11 pozostaje materiałem historycznym. Nowy film tylko po późniejszej decyzji Piotra albo zaobserwowanym wymaganiu portalu.
- Zgłoszenie dopiero po osobnej zgodzie Piotra. Gotowy ZIP ani jego walidacja nie są zgodą na wysłanie.

## Kolejność

1. Odbierz dokładny wspólny SHA aplikacji oraz działający serwer. Piotr zlecił próbę prawdziwego klienta MCP na produkcji po sprawdzeniach wydania.
2. Przelicz wtyczkę z tego źródła: kontrakt, wiedzę, przewodnik, skille, metadane i obie paczki. Zachowaj archiwa 0.4.0 oraz historię Git.
3. Potwierdź rzeczywiste połączenie klienta i właściwe przypadki 0.5.0; wcześniejsze próby OAuth, telefonu i 5+3 z 0.4.0 pozostają historyczne. Sprawdź bieżące wymagania formularza, nie dopisuj wykonania niewykonanych prób.
4. Sprawdź dokładne publiczne adresy listingu, treść polityki o danych połączonego konta, wsparcie i dostęp recenzenta. Kod HTTP 200 sam nie dowodzi poprawnej treści.
5. Po osobnej zgodzie zastąp paczkę w istniejącym szkicu, zachowując jego tożsamość i połączenie. Odczytaj świeży skan. Zachowaj URL filmu v3, chyba że podjęto osobną decyzję o nowym.
6. Piotr wypełnia lub zatwierdza dane prywatne i oświadczenia, a następnie osobno zleca wysłanie. Publikacja repo zachowuje historię, bez force push.

## Adresy

- Witryna: https://voicedot.ai/en/docs/mcp
- Wsparcie: https://voicedot.ai/en/support
- Prywatność: https://voicedot.ai/en/privacy
- Regulamin: https://voicedot.ai/en/terms
- MCP: https://mcp.voicedot.ai/mcp (OAuth)
- Logowanie recenzenta: https://app.voicedot.ai/reviewer/login/

Sam build nie dowodzi działania produkcji. Widok przeglądarki 390×844 nie dowodzi próby natywnej aplikacji na telefonie. Wyniki i niewykonane kroki zapisuj dla dokładnego SHA.
