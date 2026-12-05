let wszystkieGry = [];

function generujOkladkeSvg(tytul, kolor) {
  const skrot = tytul.slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220">
    <rect width="400" height="220" fill="${kolor}"/>
    <circle cx="350" cy="40" r="65" fill="rgba(255,255,255,0.12)"/>
    <text x="24" y="120" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="bold">${skrot}</text>
    <text x="24" y="150" fill="rgba(255,255,255,0.85)" font-family="sans-serif" font-size="14">EBE Klub Planszówkowy</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function wypelnijSelectyGier() {
  ['rez-gra', 'zglos-gra'].forEach(selectId => {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = '';
    wszystkieGry.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = `${g.tytul} (dostępne: ${g.egzemplarzeDostepne})`;
      sel.appendChild(opt);
    });
  });
}

function renderujListe() {
  const fraza = document.getElementById('filtr-szukaj').value.trim().toLowerCase();
  const gracze = Number(document.getElementById('filtr-gracze').value);
  const czas = Number(document.getElementById('filtr-czas').value);
  const tylkoDostepne = document.getElementById('filtr-dostepne').checked;

  const wynik = wszystkieGry.filter(g => {
    const okNazwa = g.tytul.toLowerCase().includes(fraza);
    const okGracze = gracze === 0 || (g.minGraczy <= gracze && g.maxGraczy >= gracze);
    const okCzas = czas === 0 || g.czasMin <= czas;
    const okDostepne = !tylkoDostepne || g.egzemplarzeDostepne > 0;
    return okNazwa && okGracze && okCzas && okDostepne;
  });

  document.getElementById('licznik-gier').textContent = `Pokazano: ${wynik.length} z ${wszystkieGry.length} gier`;
  const kontener = document.getElementById('lista-gier');
  kontener.innerHTML = '';

  wynik.forEach(gra => {
    const dostepna = gra.egzemplarzeDostepne > 0;
    const statusHtml = dostepna
      ? `<span class="status status-ok">&#10003; Dostępne egzemplarze: ${gra.egzemplarzeDostepne}</span>`
      : `<span class="status status-busy">&#9888; Dostępne egzemplarze: 0 (zwrot do ${gra.zwrotDo || '22:00'})</span>`;

    const obrazekHtml = gra.obrazek
      ? `<img src="${generujOkladkeSvg(gra.tytul, gra.obrazek)}" alt="Okładka gry ${gra.tytul}">`
      : `<div class="no-image-box">Brak zdjęcia pudełka</div>`;

    const karta = document.createElement('article');
    karta.className = 'game-card';
    karta.innerHTML = `
      <div>
        <div class="card-cover">${obrazekHtml}</div>
        <div class="game-cat">${gra.kategoria}</div>
        <h2 class="game-title">${gra.tytul}</h2>
        <div class="meta-tags">
          <span class="tag">${gra.minGraczy}–${gra.maxGraczy} graczy</span>
          <span class="tag">${gra.czasMin} min</span>
          <span class="tag">Trudność: ${gra.trudnosc}</span>
          <span class="tag">Kaucja: ${gra.kaucja} zł</span>
        </div>
        ${statusHtml}
      </div>
      <div class="actions-row">
        <a href="#szczegoly?id=${gra.id}" class="btn btn-primary">Szczegóły gry</a>
        <a href="#rezerwacja?id=${gra.id}" class="btn btn-secondary">Rezerwuj</a>
      </div>
    `;
    kontener.appendChild(karta);
  });
}

function renderujSzczegoly(idGry) {
  const gra = wszystkieGry.find(g => g.id === idGry) || wszystkieGry[0];
  if (!gra) return;

  document.getElementById('okruszek-gra').textContent = gra.tytul;
  document.getElementById('szczegoly-kategoria').textContent = `${gra.kategoria} • ID: ${gra.id}`;
  document.getElementById('tytul-szczegoly').textContent = gra.tytul;
  document.getElementById('szczegoly-opis').textContent = gra.opis;

  const obrazekKontener = document.getElementById('szczegoly-obrazek');
  obrazekKontener.innerHTML = gra.obrazek
    ? `<img src="${generujOkladkeSvg(gra.tytul, gra.obrazek)}" alt="Okładka gry ${gra.tytul}">`
    : `<div class="no-image-box">Brak zdjęcia pudełka</div>`;

  document.getElementById('szczegoly-status').innerHTML = gra.egzemplarzeDostepne > 0
    ? `<span class="status status-ok">&#10003; Dostępne egzemplarze: ${gra.egzemplarzeDostepne}</span>`
    : `<span class="status status-busy">&#9888; Dostępne egzemplarze: 0 (wypożyczona do ${gra.zwrotDo || '22:00'})</span>`;

  document.getElementById('szczegoly-meta').innerHTML = `
    <span class="tag">Liczba graczy: ${gra.minGraczy}–${gra.maxGraczy}</span>
    <span class="tag">Czas partii: ${gra.czasMin} min</span>
    <span class="tag">Wiek: ${gra.wiek}+</span>
    <span class="tag">Trudność: ${gra.trudnosc}</span>
    <span class="tag">Kaucja: ${gra.kaucja} zł</span>
  `;

  const listaOpinii = document.getElementById('szczegoly-opinie');
  listaOpinii.innerHTML = (gra.opinie || []).map(op => `<li>${op}</li>`).join('');

  document.getElementById('btn-do-rezerwacji').href = `#rezerwacja?id=${gra.id}`;
  document.getElementById('btn-do-zglos').href = `#zglos?id=${gra.id}`;
}

function obsluzRouting() {
  const rawHash = window.location.hash.replace(/^#/, '') || 'start';
  const [sciezka, queryString] = rawHash.split('?');
  const params = new URLSearchParams(queryString || '');

  const mapaEkranow = {
    start: 'ekran-start',
    lista: 'ekran-lista',
    szczegoly: 'ekran-szczegoly',
    rezerwacja: 'ekran-rezerwacja',
    zglos: 'ekran-zglos'
  };

  const aktywnaTrasa = mapaEkranow[sciezka] ? sciezka : 'start';

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(mapaEkranow[aktywnaTrasa]).classList.add('active');

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.route === aktywnaTrasa);
  });

  if (aktywnaTrasa === 'lista') {
    const filtr = params.get('filtr');
    document.getElementById('filtr-szukaj').value = '';
    document.getElementById('filtr-gracze').value = filtr === 'duza-ekipa' ? '5' : '0';
    document.getElementById('filtr-czas').value = filtr === 'szybkie' ? '30' : '0';
    document.getElementById('filtr-dostepne').checked = filtr === 'dostepne';
    renderujListe();
  }

  if (aktywnaTrasa === 'szczegoly') {
    renderujSzczegoly(params.get('id'));
  }

  if (aktywnaTrasa === 'rezerwacja' && params.get('id')) {
    document.getElementById('rez-gra').value = params.get('id');
  }

  if (aktywnaTrasa === 'zglos' && params.get('id')) {
    document.getElementById('zglos-gra').value = params.get('id');
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

document.addEventListener('DOMContentLoaded', async () => {
  window.addEventListener('hashchange', obsluzRouting);
  obsluzRouting();

  try {
    const res = await fetch(`data/gry.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Nie znaleziono pliku data/gry.json (status ${res.status})`);
    wszystkieGry = await res.json();
    wypelnijSelectyGier();
    obsluzRouting();
  } catch (err) {
    document.getElementById('licznik-gier').textContent = 'Błąd wczytywania danych';
    document.getElementById('lista-gier').innerHTML = `<div class="card"><strong>Błąd pliku JSON:</strong> ${err.message}. Sprawdź, czy plik nazywa się dokładnie <code>data/gry.json</code> i ma poprawny format.</div>`;
  }

  ['filtr-szukaj', 'filtr-gracze', 'filtr-czas', 'filtr-dostepne'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderujListe);
    document.getElementById(id).addEventListener('change', renderujListe);
  });

  document.getElementById('form-rezerwacja').addEventListener('submit', e => {
    e.preventDefault();
    alert('Zapisano rezerwację (walidacja szczegółowa w kolejnym etapie).');
    window.location.hash = 'start';
  });

  document.getElementById('form-zglos').addEventListener('submit', e => {
    e.preventDefault();
    alert('Zapisano zgłoszenie braku (walidacja szczegółowa w kolejnym etapie).');
    window.location.hash = 'start';
  });
});
