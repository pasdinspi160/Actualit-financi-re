const fs = require("fs");

const CRYPTO_LIST = [
  { id: "bitcoin", name: "Bitcoin", ticker: "BTC", sector: "Actif numérique", analysis: "Baromètre du marché crypto, sensible aux flux institutionnels et aux niveaux techniques clés." },
  { id: "ethereum", name: "Ethereum", ticker: "ETH", sector: "Smart Contracts", analysis: "Pilier de la finance décentralisée et des réseaux Layer 2." },
  { id: "solana", name: "Solana", ticker: "SOL", sector: "Blockchain haute vitesse", analysis: "Réseau rapide à faibles frais, très actif sur les échanges décentralisés." },
  { id: "binancecoin", name: "BNB", ticker: "BNB", sector: "Écosystème échange", analysis: "Jeton lié à l'écosystème Binance et à la BNB Chain." },
  { id: "ripple", name: "XRP", ticker: "XRP", sector: "Paiements transfrontaliers", analysis: "Actif orienté vers les règlements et transferts internationaux." },
  { id: "cardano", name: "Cardano", ticker: "ADA", sector: "Smart Contracts", analysis: "Blockchain développée selon une approche académique et revue par les pairs." },
  { id: "dogecoin", name: "Dogecoin", ticker: "DOGE", sector: "Actif communautaire", analysis: "Crypto emblématique très réactive aux tendances sociales et aux volumes." },
  { id: "chainlink", name: "Chainlink", ticker: "LINK", sector: "Oracles & données", analysis: "Réseau d'oracles reliant les smart contracts aux données du monde réel." },
  { id: "avalanche-2", name: "Avalanche", ticker: "AVAX", sector: "Smart Contracts", analysis: "Architecture multi-sous-réseaux pensée pour la rapidité et la DeFi." },
  { id: "polkadot", name: "Polkadot", ticker: "DOT", sector: "Interopérabilité", analysis: "Protocole visant la communication entre différentes blockchains." },
  { id: "tron", name: "TRON", ticker: "TRX", sector: "Règlements & stablecoins", analysis: "Réseau très utilisé pour les transferts de stablecoins à faible coût." },
  { id: "sui", name: "Sui", ticker: "SUI", sector: "Blockchain haute vitesse", analysis: "Blockchain orientée exécution parallèle et applications grand public." },
  { id: "near", name: "NEAR Protocol", ticker: "NEAR", sector: "Smart Contracts & IA", analysis: "Protocole axé sur la simplicité d'usage et les agents liés à l'IA." },
  { id: "uniswap", name: "Uniswap", ticker: "UNI", sector: "DeFi", analysis: "Gouvernance de l'un des principaux protocoles d'échange décentralisé." },
  { id: "litecoin", name: "Litecoin", ticker: "LTC", sector: "Paiements", analysis: "Alternative historique au Bitcoin avec des confirmations plus rapides." },
  { id: "stellar", name: "Stellar", ticker: "XLM", sector: "Paiements", analysis: "Réseau orienté paiements rapides et inclusion financière." },
  { id: "aave", name: "Aave", ticker: "AAVE", sector: "DeFi / Prêt", analysis: "Protocole majeur de prêt et d'emprunt décentralisé." },
  { id: "pepe", name: "Pepe", ticker: "PEPE", sector: "Actif communautaire", analysis: "Jeton à forte volatilité porté par la liquidité et le sentiment de marché." }
];

const STOCK_LIST = [
  { symbol: "NVDA", name: "NVIDIA", sector: "Semi-conducteurs & IA", analysis: "Référence des infrastructures IA et des centres de données." },
  { symbol: "AAPL", name: "Apple", sector: "Technologie & Services", analysis: "Écosystème matériel et services récurrents à forte génération de trésorerie." },
  { symbol: "MSFT", name: "Microsoft", sector: "Cloud & Logiciels", analysis: "Croissance tirée par le cloud Azure et l'IA d'entreprise." },
  { symbol: "AMZN", name: "Amazon", sector: "Cloud & E-commerce", analysis: "Double moteur AWS et logistique/commerce en ligne." },
  { symbol: "GOOGL", name: "Alphabet", sector: "Recherche, Cloud & Pub", analysis: "Poids lourd de la publicité numérique, YouTube et du cloud." },
  { symbol: "META", name: "Meta Platforms", sector: "Réseaux sociaux & IA", analysis: "Monétisation publicitaire sur Instagram/WhatsApp et investissements IA." },
  { symbol: "TSLA", name: "Tesla", sector: "Véhicules électriques & Énergie", analysis: "Sensible aux volumes de livraison, marges auto, autonomie et stockage énergie." },
  { symbol: "AVGO", name: "Broadcom", sector: "Semi-conducteurs & Réseaux", analysis: "Acteur clé des puces réseaux et solutions d'infrastructure." },
  { symbol: "AMD", name: "AMD", sector: "Semi-conducteurs", analysis: "Concurrent majeur sur les processeurs et accélérateurs graphiques/IA." },
  { symbol: "TSM", name: "Taiwan Semiconductor", sector: "Fonderie semi-conducteurs", analysis: "Plus grand fondeur mondial, maillon essentiel de la chaîne tech." },
  { symbol: "ASML", name: "ASML", sector: "Équipements semi-conducteurs", analysis: "Fournisseur indispensable des machines de lithographie avancée." },
  { symbol: "PLTR", name: "Palantir", sector: "Logiciels & Données", analysis: "Plateformes d'analyse de données pour les entreprises et institutions." },
  { symbol: "NFLX", name: "Netflix", sector: "Streaming", analysis: "Leader du streaming vidéo, suivi sur la croissance des abonnés et la pub." },
  { symbol: "CRM", name: "Salesforce", sector: "Logiciels CRM / Cloud", analysis: "Référence des logiciels de relation client et d'automatisation." },
  { symbol: "ORCL", name: "Oracle", sector: "Cloud & Bases de données", analysis: "Fort développement dans l'infrastructure cloud et les bases d'entreprise." },
  { symbol: "ADBE", name: "Adobe", sector: "Logiciels créatifs & Cloud", analysis: "Suite créative et solutions documentaires avec modèle par abonnement." },
  { symbol: "INTC", name: "Intel", sector: "Semi-conducteurs", analysis: "Valeur suivie sur sa restructuration industrielle et sa fonderie." },
  { symbol: "QCOM", name: "Qualcomm", sector: "Mobilité & Connectivité", analysis: "Puces mobiles, modems et solutions connectées." },
  { symbol: "JPM", name: "JPMorgan Chase", sector: "Banque", analysis: "Baromètre du secteur bancaire américain, taux d'intérêt et crédit." },
  { symbol: "BAC", name: "Bank of America", sector: "Banque", analysis: "Sensible à la courbe des taux et à l'activité de crédit grand public." },
  { symbol: "GS", name: "Goldman Sachs", sector: "Banque d'investissement", analysis: "Exposé aux fusions-acquisitions, marchés de capitaux et gestion d'actifs." },
  { symbol: "V", name: "Visa", sector: "Paiements", analysis: "Modèle de réseau de paiement à fortes marges, lié à la consommation." },
  { symbol: "MA", name: "Mastercard", sector: "Paiements", analysis: "Réseau mondial de paiements, sensible aux volumes transfrontaliers." },
  { symbol: "LLY", name: "Eli Lilly", sector: "Pharmacie & Santé", analysis: "Valeur santé très suivie sur les traitements métaboliques et l'obésité." },
  { symbol: "JNJ", name: "Johnson & Johnson", sector: "Santé & MedTech", analysis: "Profil défensif dans la pharmacie et les dispositifs médicaux." },
  { symbol: "UNH", name: "UnitedHealth", sector: "Assurance santé", analysis: "Acteur majeur de l'assurance et des services de santé aux États-Unis." },
  { symbol: "KO", name: "Coca-Cola", sector: "Boissons & Consommation", analysis: "Valeur défensive de consommation courante avec fort pouvoir de marque." },
  { symbol: "PEP", name: "PepsiCo", sector: "Agroalimentaire & Boissons", analysis: "Diversifié entre boissons et snacks avec dividende régulier." },
  { symbol: "COST", name: "Costco", sector: "Distribution", analysis: "Modèle d'entrepôts à adhésion, suivi sur les ventes comparables." },
  { symbol: "WMT", name: "Walmart", sector: "Distribution", analysis: "Indicateur clé de la consommation des ménages et du commerce omnicanal." },
  { symbol: "DIS", name: "Disney", sector: "Divertissement & Parcs", analysis: "Suivi sur la rentabilité du streaming, les parcs et les studios." },
  { symbol: "BA", name: "Boeing", sector: "Aéronautique", analysis: "Valeur cyclique suivie sur les cadences de livraison et la qualité industrielle." },
  { symbol: "XOM", name: "Exxon Mobil", sector: "Énergie", analysis: "Majeure pétrolière et gazière sensible au cours du brut et aux marges de raffinage." },
  { symbol: "MC.PA", name: "LVMH", sector: "Luxe", analysis: "Référence mondiale du luxe, sensible à la demande asiatique et américaine." },
  { symbol: "RMS.PA", name: "Hermès", sector: "Luxe", analysis: "Maison de luxe suivie pour la rareté de son offre et la résilience de ses marges." },
  { symbol: "TTE.PA", name: "TotalEnergies", sector: "Énergie & Électricité", analysis: "Acteur énergétique intégré combinant hydrocarbures, GNL et électricité." }
];

const INDICES_CONFIG = [
  { symbol: "^GSPC", name: "S&P 500" },
  { symbol: "^NDX", name: "Nasdaq 100" },
  { symbol: "^DJI", name: "Dow Jones" },
  { symbol: "^FCHI", name: "CAC 40" }
];

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; LeBriefingBot/1.0)"
    }
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} pour ${url}`);
  }
  return res.json();
}

function formatNumber(val, decimals = 2) {
  if (typeof val !== "number" || Number.isNaN(val)) return "—";
  return val.toLocaleString("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function formatSignedPct(val) {
  if (typeof val !== "number" || Number.isNaN(val)) return "0,00%";
  const sign = val >= 0 ? "+" : "-";
  return `${sign}${Math.abs(val).toFixed(2).replace(".", ",")}%`;
}

function formatCompactUsd(val) {
  if (typeof val !== "number" || Number.isNaN(val)) return "—";
  if (val >= 1e12) return `$${(val / 1e12).toFixed(2).replace(".", ",")}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(1).replace(".", ",")}Md $`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(1).replace(".", ",")}M $`;
  return `$${formatNumber(val, 2)}`;
}

async function getYahooChart(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=7d&interval=1d`;
  const data = await fetchJson(url);
  const result = data?.chart?.result?.[0];
  if (!result) return null;

  const meta = result.meta || {};
  const closes = (result.indicators?.quote?.[0]?.close || []).filter((n) => typeof n === "number");
  const current = typeof meta.regularMarketPrice === "number" ? meta.regularMarketPrice : closes[closes.length - 1];
  const prevClose = typeof meta.chartPreviousClose === "number" ? meta.chartPreviousClose : (closes[closes.length - 2] || current);

  if (typeof current !== "number" || typeof prevClose !== "number" || prevClose === 0) {
    return null;
  }

  const changePct = ((current - prevClose) / prevClose) * 100;
  const history = closes.length >= 2 ? closes.slice(-7) : [prevClose, current];
  const labels = history.map((_, idx) => (idx === history.length - 1 ? "Aujourd'hui" : `J-${history.length - 1 - idx}`));

  return {
    price: current,
    changePct,
    currency: meta.currency || "USD",
    history,
    labels
  };
}

async function run() {
  const now = new Date();
  const weekday = now.toLocaleDateString("fr-FR", { weekday: "long", timeZone: "Europe/Paris" });
  const day = now.toLocaleDateString("fr-FR", { day: "numeric", timeZone: "Europe/Paris" });
  const month = now.toLocaleDateString("fr-FR", { month: "long", timeZone: "Europe/Paris" });
  const year = now.toLocaleDateString("fr-FR", { year: "numeric", timeZone: "Europe/Paris" });
  const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

  const dateLabel = `${weekday.charAt(0).toUpperCase() + weekday.slice(1)} ${day} ${month} ${year}`;
  const updatedLabel = `${timeStr} (Europe/Paris)`;

  const ids = CRYPTO_LIST.map((c) => c.id).join(",");
  const cgMarkets = await fetchJson(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${encodeURIComponent(ids)}&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h`
  );
  const cgMap = new Map(cgMarkets.map((item) => [item.id, item]));

  const cryptoAssets = CRYPTO_LIST.map((c) => {
    const m = cgMap.get(c.id);
    const priceNum = m?.current_price ?? 0;
    const chgNum = m?.price_change_percentage_24h ?? 0;
    const spark = Array.isArray(m?.sparkline_in_7d?.price) && m.sparkline_in_7d.price.length > 0
      ? m.sparkline_in_7d.price.filter((_, i, arr) => i % Math.max(1, Math.floor(arr.length / 7)) === 0).slice(-7)
      : [priceNum];

    return {
      id: c.id,
      name: c.name,
      ticker: c.ticker,
      type: "Crypto",
      sector: c.sector,
      priceNum,
      price: priceNum < 1 ? `$${priceNum.toFixed(4)}` : `$${formatNumber(priceNum, 2)}`,
      change24h: formatSignedPct(chgNum),
      changeNum: chgNum,
      positive: chgNum >= 0,
      metrics: [
        { label: "Capitalisation", value: formatCompactUsd(m?.market_cap) },
        { label: "Volume 24h", value: formatCompactUsd(m?.total_volume) },
        { label: "Plus haut 24h", value: m?.high_24h ? `$${formatNumber(m.high_24h, m.high_24h < 1 ? 4 : 2)}` : "—" },
        { label: "Rang marché", value: m?.market_cap_rank ? `#${m.market_cap_rank}` : "—" }
      ],
      historyLabels: spark.map((_, idx) => (idx === spark.length - 1 ? "Actuel" : `Point ${idx + 1}`)),
      historyValues: spark,
      analysis: c.analysis
    };
  });

  const indices = [];
  for (const idxCfg of INDICES_CONFIG) {
    try {
      const q = await getYahooChart(idxCfg.symbol);
      if (q) {
        indices.push({
          name: idxCfg.name,
          value: formatNumber(q.price, 2),
          change: formatSignedPct(q.changePct),
          up: q.changePct >= 0,
          positive: q.changePct >= 0
        });
      }
    } catch (e) {
      console.warn(`Indice ignoré (${idxCfg.symbol}):`, e.message);
    }
  }

  const stockAssets = [];
  for (const s of STOCK_LIST) {
    try {
      const q = await getYahooChart(s.symbol);
      if (q) {
        const unit = q.currency === "EUR" ? "€" : "$";
        stockAssets.push({
          id: s.symbol.toLowerCase().replace(/[^a-z0-9]/g, "-"),
          name: s.name,
          ticker: s.symbol,
          type: "Entreprise",
          sector: s.sector,
          priceNum: q.price,
          price: unit === "€" ? `${formatNumber(q.price, 2)} €` : `$${formatNumber(q.price, 2)}`,
          change24h: formatSignedPct(q.changePct),
          changeNum: q.changePct,
          positive: q.changePct >= 0,
          metrics: [
            { label: "Cours", value: unit === "€" ? `${formatNumber(q.price, 2)} €` : `$${formatNumber(q.price, 2)}` },
            { label: "Variation jour", value: formatSignedPct(q.changePct) },
            { label: "Devise", value: q.currency },
            { label: "Secteur", value: s.sector }
          ],
          historyLabels: q.labels,
          historyValues: q.history,
          analysis: s.analysis
        });
      }
    } catch (e) {
      console.warn(`Action ignorée (${s.symbol}):`, e.message);
    }
  }

  const allAssets = [...stockAssets, ...cryptoAssets];

  const existingData = fs.existsSync("data.json")
    ? JSON.parse(fs.readFileSync("data.json", "utf8"))
    : {};

  const existingMovers = Array.isArray(existingData.movers) ? existingData.movers : [];
  const topMovers = [...allAssets]
    .sort((a, b) => Math.abs(b.changeNum) - Math.abs(a.changeNum))
    .slice(0, 6);

  const movers = topMovers.map((item, idx) => {
    const prev = existingMovers[idx] || {};
    return {
      ticker: item.ticker,
      name: item.name,
      price: item.price,
      change: item.change24h,
      up: item.positive,
      positive: item.positive,
      tag: item.sector,
      headline: `${item.name} (${item.ticker}) évolue de ${item.change24h} sur la période suivie`,
      mecanisme: prev.mecanisme || `Le titre ou l'actif ${item.name} (${item.ticker}) affiche une variation de ${item.change24h} à ${item.price}.`,
      pourquoi: prev.pourquoi || item.analysis,
      beginner: prev.beginner || `Une variation de ${item.change24h} reflète l'équilibre récent entre acheteurs et vendeurs sur ${item.name}.`,
      aSuivre: prev.aSuivre || `Surveille la confirmation du mouvement sur les prochaines séances et le volume d'échanges.`,
      data: item.historyValues.map((v) => Number(v.toFixed(2)))
    };
  });

  const ticker = [
    ...movers.map((m) => `${m.ticker} ${m.change}`),
    ...indices.map((i) => `${i.name} ${i.change}`)
  ];

  const nextData = {
    date: dateLabel,
    updatedAt: updatedLabel,
    indices,
    ticker,
    movers,
    catalysts: Array.isArray(existingData.catalysts) ? existingData.catalysts : []
  };

  fs.writeFileSync("data.json", JSON.stringify(nextData, null, 2), "utf8");
  fs.writeFileSync("assets.json", JSON.stringify(allAssets, null, 2), "utf8");
  console.log(`Mise à jour terminée : ${allAssets.length} actifs enregistrés dans assets.json.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
