# Schema Dati Evento-Sede

**1. Entità**
- SEDE
- EVENTO

**2. Campi, tipi ed esempi**
- SEDE: `id` (numero), `nome` (testo), `indirizzo` (testo)
- EVENTO: `id` (numero), `titolo` (testo), `data` (testo), `orario` (testo), `categoria` (testo), `descrizione` (testo), `immagine` (testo), `immagine_alt` (testo), `sede_id` (numero)

**3. Chiavi**
- Chiave primaria: `id` in entrambe le entità
- Chiave esterna: `sede_id` dentro l'entità EVENTO

**4. Relazione**
Una sede può ospitare zero o più eventi; ogni evento si svolge in una sede.

**5. Quantità**
- 6 eventi
- 3 sedi

**6. Diagramma ER Mermaid**
```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita
    SEDE {
        number id
        string nome
        string indirizzo
    }
    EVENTO {
        number id
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        number sede_id
    }

    ## 7. Origine dei dati (Esercitazione 9)
I dati di `EVENTO` e `SEDE` sono stati migrati dai file JSON locali a un foglio Google pubblicato in formato CSV e letti tramite la libreria **Papa Parse**.
È stata inoltre aggiunta una terza scheda `notizie` alimentata tramite `IMPORTFEED` dal feed RSS di ANSA Piemonte (campi: `titolo`, `url`, `data`).

## 8. Migrazione su Supabase (Esercitazione 10)
I dati di `sedi` ed `eventi` sono stati migrati da Google Sheets a un database PostgreSQL su **Supabase**, letti dal sito tramite la libreria `supabase-js` e il file `database.js`.

* **Tabella `sedi`:** chiave primaria `id` (`int8`). Aggiunti 5 nuovi campi per la pagina *Info e luoghi*: `luogo` (`text`), `immagine` (`text`), `immagine_alt` (`text`), `latitudine` (`float8`) e `longitudine` (`float8`).
* **Tabella `eventi`:** chiave primaria `id` (`int8`), chiave esterna `sede_id` (`int8`) collegata a `sedi.id` (rifiuta valori inesistenti).
* **Sicurezza e lettura:** Row Level Security (RLS) attiva su entrambe le tabelle con policy `SELECT` pubblica (`using (true)`) e permessi `grant select` assegnati al ruolo `anon`.
* **Utilizzo:** le stesse due tabelle alimentano sia `programma.html` sia `info.html` (galleria Swiper e schede delle sedi con eventi ospitati).