const contenitore = document.querySelector('.event-grid');

async function caricaProgramma() {
  // Stato 1: Caricamento
  contenitore.innerHTML = '<p>Caricamento del programma...</p>';

  try {
    const { data: eventi, error: erroreEventi } = await database
      .from('eventi')
      .select('*')
      .order('id');

    const { data: sedi, error: erroreSedi } = await database
      .from('sedi')
      .select('*')
      .order('id');

    if (erroreEventi || erroreSedi) {
      throw new Error('Errore nel caricamento dei dati da Supabase');
    }

    // Stato 2: Vuoto
    if (!eventi || eventi.length === 0) {
      contenitore.innerHTML = '<p>Nessun evento in programma.</p>';
      return;
    }

    // Stato 3: Successo
    contenitore.innerHTML = '';

    eventi.forEach(evento => {
      // Confronto diretto tra numeri (int8)
      const sede = sedi.find(s => s.id === evento.sede_id);
      const nomeSede = sede ? `${sede.nome} — ${sede.luogo}` : 'Sede da definire';
      const dataTesto = evento.data === '2026-06-12' ? 'Venerdì 12 giugno' : 'Sabato 13 giugno';

      const card = `
        <article class="event-card">
          <img src="${evento.immagine}" alt="${evento.immagine_alt}" width="900" height="600">
          <div class="event-body">
            <p class="event-meta">${dataTesto} · ${evento.orario} · ${evento.categoria}</p>
            <h3>${evento.titolo}</h3>
            <p>${evento.descrizione}</p>
            <p class="event-place"><strong>Sede:</strong> ${nomeSede}</p>
          </div>
        </article>
      `;
      contenitore.innerHTML += card;
    });

  } catch (errore) {
    // Stato 4: Errore
    contenitore.innerHTML = '<p>Il programma non è disponibile. Riprova più tardi.</p>';
    console.error(errore);
  }
}

caricaProgramma();