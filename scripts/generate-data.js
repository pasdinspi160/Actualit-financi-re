// scripts/generate-data.js
//
// Ce script appelle l'API Claude (avec recherche web activée) pour :
//  1. trouver les principaux mouvements du marché du jour
//  2. rédiger les explications pédagogiques (mécanisme, pourquoi, pour débutant)
//  3. identifier les catalyseurs à venir (résultats, salons, annonces)
// et écrit le résultat dans data.json, au format attendu par le site.
//
// Nécessite la variable d'environnement ANTHROPIC_API_KEY
// (à ajouter comme "secret" dans les paramètres du dépôt GitHub).
//
// Exécution locale : ANTHROPIC_API_KEY=sk-ant-... node scripts/generate-data.js

const fs = require("fs");
const path = require("path");

const API_KEY = process.env.ANTHROPIC_API_KEY;
if (!API_KEY) {
  console.error("Erreur : la variable ANTHROPIC_API_KEY n'est pas définie.");
  process.exit(1);
}

const SCHEMA_EXEMPLE = {
  date: "Mardi 25 août 2026",
  updatedAt: "08:12",
  indices: [{ name: "S&P 500", change: "+0,38%", up: true }],
  ticker: ["BABA -8,6%", "NVDA -0,98%"],
  movers: [
    {
      ticker: "BABA",
      name: "Alibaba",
      price: "117,77 $",
      change: "-8,6%",
      up: false,
      tag: "Dilution du capital",
      headline: "Phrase courte façon titre de journal",
      mecanisme: "Ce qui s'est passé concrètement, factuel, 2-4 phrases.",
      pourquoi: "Le mécanisme financier expliqué : pourquoi ce fait précis fait bouger le cours.",
      beginner: "Explication pédagogique pour un débutant complet, avec analogie si utile.",
      aSuivre: "Ce qui pourrait se passer ensuite, ce qu'il faut surveiller.",
      data: [128, 126, 124, 121, 119, 118, 117.8]
    }
  ],
  catalysts: [
    {
      name: "Nvidia — résultats du 2e trimestre",
      when: "Demain, mercredi 26 août, après clôture",
      highlight: true,
      stats: [{ label: "CA attendu", val: "93-95 Mds $" }],
      detail: "Contexte détaillé de l'événement à venir et pourquoi il compte.",
      beginner: "Pourquoi ce type d'événement peut affecter tout un secteur, expliqué simplement."
    }
  ]
};

const SYSTEM_PROMPT = `Tu es un journaliste financier expert qui explique la bourse à des débutants complets.
Tu dois produire UNIQUEMENT un objet JSON valide, sans texte avant ni après, sans balises markdown.
Utilise la recherche web pour trouver les VRAIES informations du jour (indices, actions qui bougent le plus, raisons réelles, événements à venir).
Choisis 4 à 6 actions qui ont le plus bougé aujourd'hui (hausse ou baisse), avec des raisons variées (résultats, notes d'analystes, annonces, levées de fonds, actualité sectorielle...).
Pour chaque action, explique le MÉCANISME financier en profondeur, pas juste "l'actualité" — un lecteur débutant doit comprendre POURQUOI ce fait précis fait varier le prix.
Choisis aussi 2 à 3 événements à venir (résultats d'entreprises, salons professionnels, annonces prévues) qui pourraient faire bouger une ou plusieurs actions dans les jours qui viennent.
Respecte STRICTEMENT ce schéma JSON (mêmes clés, mêmes types) :
${JSON.stringify(SCHEMA_EXEMPLE, null, 2)}
Le tableau "data" de chaque action doit contenir 7 nombres approximatifs représentant la tendance récente du cours (juste pour tracer une mini-courbe, pas besoin d'une précision extrême).
La date du jour est fournie dans le message utilisateur.`;

async function main() {
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: `Nous sommes le ${today}. Génère le briefing du jour.` }
      ],
      tools: [{ type: "web_search_20250305", name: "web_search" }]
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Erreur API Anthropic (${response.status}): ${errText}`);
  }

  const data = await response.json();

  const fullText = data.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .filter(Boolean)
    .join("\n");

  const cleaned = fullText.replace(/```json|```/g, "").trim();

  let json;
  try {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    json = JSON.parse(cleaned.slice(start, end + 1));
  } catch (e) {
    console.error("Impossible de parser la réponse en JSON. Réponse brute :");
    console.error(fullText);
    process.exit(1);
  }

  const outPath = path.join(__dirname, "..", "data.json");
  fs.writeFileSync(outPath, JSON.stringify(json, null, 2), "utf-8");
  console.log(`data.json régénéré avec succès (${json.movers?.length ?? 0} mouvements, ${json.catalysts?.length ?? 0} catalyseurs).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
