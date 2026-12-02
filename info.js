const meteoContainer = document.getElementById('meteo-box');
const galleriaContainer = document.querySelector('.venue-gallery');
const swiperWrapper = document.querySelector('.swiper-wrapper');
const galleryCount = document.querySelector('.gallery-count');
const sediContainer = document.querySelector('.venue-addresses');

// --- 1. METEO (Indipendente da Supabase) ---
async function caricaMeteo() {
  try {
    const risposta = await fetch('https://api.open-meteo.com/v1/forecast?latitude=45.0703&longitude=7.6869&current=temperature_2m,wind_speed_10m&timezone=Europe%2FRome');
    
    if (!risposta.ok) {
      throw new Error('Errore nella risposta della rete');
    }

    const dati = await risposta.json();
    const temperatura = dati.current.temperature_2m;
    const vento = dati.current.wind_speed_10m;

    meteoContainer.innerHTML = `
      <p><strong>Meteo a Torino adesso:</strong> ${temperatura}°C, vento a ${vento} km/h.</p>
      <p class="event-meta" style="margin-top: 0.5rem; font-size: 0.85em;">
        Fonte dati: <a href="https://open-meteo.com/" target="_blank">Open-Meteo</a>, CC BY 4.0
      </p>
    `;
  } catch (errore) {
    meteoContainer.innerHTML = '<p>Dati meteo temporaneamente non disponibili.</p>';
    console.error('Impossibile caricare il meteo:', errore);
  }
}

// --- 2. SEDI E GALLERIA DA SUPABASE ---
async function caricaSedi() {
  // Stato 1: Caricamento
  sediContainer.innerHTML = '<p>Caricamento delle sedi...</p>';

  try {
    const { data: sedi, error: erroreSedi } = await database
      .from('sedi')
      .select('*')
      .order('id');

    const { data: eventi, error: erroreEventi } = await database
      .from('eventi')
      .select('*')
      .order('id');

    if (erroreSedi || erroreEventi) {
      throw new Error('Errore nel caricamento dei dati da Supabase');
    }

    // Stato 2: Nessuna sede
    if (!sedi || sedi.length === 0) {
      galleriaContainer.innerHTML = '<p>Nessuna sede disponibile.</p>';
      sediContainer.innerHTML = '<p>Nessuna sede disponibile.</p>';
      return;
    }

    // Stato 3: Successo — Popolamento Galleria
    swiperWrapper.innerHTML = '';
    sedi.forEach(sede => {
      const slide = `
        <div class="swiper-slide">
          <figure class="venue-slide">
            <img src="${sede.immagine}" alt="${sede.immagine_alt}" width="1200" height="675">
            <figcaption>
              <h3>${sede.luogo}</h3>
              <p>${sede.indirizzo} · ${sede.nome} nel festival immaginario.</p>
            </figcaption>
          </figure>
        </div>
      `;
      swiperWrapper.innerHTML += slide;
    });

    // Avvio di Swiper DOPO aver inserito le slide
    const aggiornaContatore = (swiper) => {
      if (galleryCount) {
        galleryCount.textContent = `${swiper.realIndex + 1} / ${sedi.length}`;
      }
    };

    new Swiper('.venue-swiper', {
      loop: false,
      navigation: {
        nextEl: '.gallery-next',
        prevEl: '.gallery-prev',
      },
      on: {
        init: aggiornaContatore,
        slideChange: aggiornaContatore,
      }
    });

    // Popolamento Schede delle Sedi + Eventi ospitati
    sediContainer.innerHTML = '';
    sedi.forEach(sede => {
      const eventiSede = eventi.filter(e => e.sede_id === sede.id);

      let htmlEventi = '<p class="event-meta">Nessun evento</p>';
      if (eventiSede.length > 0) {
        const lista = eventiSede
          .map(e => `<li>${e.titolo} (${e.orario})</li>`)
          .join('');
        htmlEventi = `<p><strong>Eventi ospitati:</strong></p><ul>${lista}</ul>`;
      }

      const urlMaps = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(sede.indirizzo)}`;

      const scheda = `
        <article class="venue-address">
          <h3>${sede.luogo}</h3>
          <p class="event-meta">${sede.nome} nel progetto</p>
          <p>${sede.indirizzo}</p>
          <p><a href="${urlMaps}" target="_blank">Indicazioni per ${sede.luogo}</a></p>
          ${htmlEventi}
        </article>
      `;
      sediContainer.innerHTML += scheda;
    });

  } catch (errore) {
    // Stato 4: Errore
    galleriaContainer.innerHTML = '<p>La galleria delle sedi non è disponibile. Riprova più tardi.</p>';
    sediContainer.innerHTML = '<p>Le informazioni sulle sedi non sono disponibili. Riprova più tardi.</p>';
    console.error(errore);
  }
}

caricaMeteo();
caricaSedi();