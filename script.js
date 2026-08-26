const GLOSSARY = {
  "Dilution": "Quand une entreprise émet de nouvelles actions, chaque action existante représente une part plus petite du capital et des bénéfices futurs.",
  "Relèvement / abaissement de note": "Opinion publiée par un analyste financier (acheter, conserver, vendre), suivie par de nombreux investisseurs institutionnels.",
  "Achat d'initié": "Un dirigeant ou administrateur achète des actions de sa propre entreprise avec son argent personnel — souvent lu comme un signal de confiance.",
  "Risque de l'événement": "Le risque qu'un résultat, même bon, déçoive simplement parce que les attentes du marché étaient trop hautes."
};

async function loadData(){
  const res = await fetch('data.json', { cache: 'no-store' });
  return res.json();
}

function buildTicker(items){
  const track = document.getElementById('ticker-track');
  const seq = [...items, ...items]; // boucle continue
  track.innerHTML = seq.map(t => {
    const cls = t.includes('-') ? 'neg' : (t.includes('+') ? 'pos' : '');
    return `<span class="${cls}">${t}</span>`;
  }).join('<span style="color:#5B6376">·</span>');
}

function buildIndices(indices){
  const row = document.getElementById('indices-row');
  row.innerHTML = indices.map(i => `
    <div class="idx-card">
      <p class="idx-name">${i.name}</p>
      <p class="idx-val ${i.up ? 'up' : 'down'}">${i.change}</p>
    </div>`).join('');
}

function buildMovers(movers){
  const list = document.getElementById('movers-list');
  list.innerHTML = movers.map((m, i) => `
    <article class="mover-card">
      <div class="mover-head" data-idx="${i}" tabindex="0" role="button" aria-expanded="false">
        <div class="mover-chart"><canvas id="spark${i}"></canvas></div>
        <div class="mover-main">
          <div class="mover-top-row">
            <div class="mover-id"><span class="tick">${m.ticker}</span><span class="cname">${m.name}</span></div>
            <span class="chg ${m.up ? 'up' : 'down'}">${m.change}</span>
          </div>
          <h3 class="mover-headline">${m.headline}</h3>
          <span class="tag">${m.tag}</span>
        </div>
        <svg class="chevron" id="chev${i}" width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="mover-body" id="body${i}">
        <div class="mover-body-inner">
          <p class="expl-title">Le mécanisme</p>
          <p>${m.mecanisme}</p>
          <p class="expl-title">Pourquoi ça bouge le cours</p>
          <p>${m.pourquoi}</p>
          <div class="beginner-box"><span class="label">Pour bien comprendre</span>${m.beginner}</div>
          ${m.aSuivre ? `<div class="tosuivre-box"><span class="label">À suivre</span>${m.aSuivre}</div>` : ''}
        </div>
      </div>
    </article>
  `).join('');

  movers.forEach((m, i) => {
    try{
      if (typeof Chart === 'undefined') throw new Error('Chart.js indisponible');
      new Chart(document.getElementById('spark' + i), {
        type: 'line',
        data: {
          labels: m.data.map((_, x) => x),
          datasets: [{ data: m.data, borderColor: m.up ? '#3ECF8E' : '#F0524B', borderWidth: 2.2, pointRadius: 0, tension: .3, fill: false }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          scales: { x: { display: false }, y: { display: false } },
          plugins: { legend: { display: false }, tooltip: { enabled: false } }
        }
      });
    } catch(e){
      // Si Chart.js n'a pas pu se charger (ex: pas de connexion), on masque juste la zone du mini-graphique
      const wrap = document.getElementById('spark' + i)?.closest('.mover-chart');
      if (wrap) wrap.style.display = 'none';
    }
  });

  list.querySelectorAll('.mover-head').forEach(head => {
    const toggle = () => {
      const i = head.dataset.idx;
      const body = document.getElementById('body' + i);
      const chev = document.getElementById('chev' + i);
      const isOpen = body.style.maxHeight && body.style.maxHeight !== '0px';
      body.style.maxHeight = isOpen ? '0px' : body.scrollHeight + 'px';
      chev.classList.toggle('open', !isOpen);
      head.setAttribute('aria-expanded', String(!isOpen));
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
}

function buildCatalysts(catalysts){
  const list = document.getElementById('catalysts-list');
  list.innerHTML = catalysts.map(c => `
    <div class="cat-card ${c.highlight ? 'highlight' : ''}">
      <div class="cat-top">
        <span class="cat-name">${c.name}</span>
        <span class="cat-when">${c.when}</span>
      </div>
      <div class="stat-row">
        ${c.stats.map(s => `<div class="stat"><div class="stat-label">${s.label}</div><div class="stat-val">${s.val}</div></div>`).join('')}
      </div>
      <p>${c.detail}</p>
      <div class="beginner-box"><span class="label">Pour bien comprendre</span>${c.beginner}</div>
    </div>
  `).join('');
}

function buildGlossary(){
  const dl = document.getElementById('glossary');
  dl.innerHTML = Object.entries(GLOSSARY).map(([term, def]) => `
    <dt>${term}</dt><dd>${def}</dd>
  `).join('');
}

(async function init(){
  const data = await loadData();
  document.getElementById('masthead-date').textContent = data.date;
  document.getElementById('updated-at').textContent = `Mis à jour à ${data.updatedAt}`;
  buildTicker(data.ticker);
  buildIndices(data.indices);
  // Chaque bloc est indépendant : si l'un échoue, les autres s'affichent quand même.
  try { buildMovers(data.movers); } catch(e){ console.error('buildMovers', e); }
  try { buildCatalysts(data.catalysts); } catch(e){ console.error('buildCatalysts', e); }
  try { buildGlossary(); } catch(e){ console.error('buildGlossary', e); }
})();
