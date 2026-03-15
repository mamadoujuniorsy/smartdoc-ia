const API_URL = 'https://openrouter.ai/api/v1/chat/completions'

const FREE_MODELS = [
  'openrouter/free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'mistralai/mistral-small-3.1-24b-instruct:free',
  'google/gemini-2.0-flash-exp:free',
]

async function callOpenRouter(apiKey, messages, retryIndex = 0) {
  if (!apiKey || apiKey.trim().length < 10) {
    throw new Error('Clé OpenRouter manquante — configure-la dans le menu gauche')
  }

  const model = FREE_MODELS[retryIndex] || FREE_MODELS[0]

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey.trim()}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'SmartDoc IA',
    },
    body: JSON.stringify({ model, max_tokens: 1500, temperature: 0.1, messages })
  })

  if (!res.ok) {
    let msg = `Erreur ${res.status}`
    try { const e = await res.json(); msg = e.error?.message || msg } catch {}
    if (retryIndex < FREE_MODELS.length - 1) {
      console.warn(`${model} indisponible, essai suivant...`)
      return callOpenRouter(apiKey, messages, retryIndex + 1)
    }
    throw new Error(msg)
  }

  const data = await res.json()
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('Réponse vide')
  return content
}

function parseJSON(raw) {
  const cleaned = raw
    .replace(/^```json\s*/im, '')
    .replace(/^```\s*/im, '')
    .replace(/```\s*$/im, '')
    .trim()
  try {
    return JSON.parse(cleaned)
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) try { return JSON.parse(match[0]) } catch {}
    throw new Error('JSON invalide : ' + cleaned.substring(0, 200))
  }
}

export async function analyzeDocument(text, apiKey) {
  const raw = await callOpenRouter(apiKey, [
    {
      role: 'system',
      content: "Tu es un moteur d'analyse documentaire expert. Réponds TOUJOURS avec UNIQUEMENT un objet JSON valide. Aucun texte avant ou après. Aucun markdown."
    },
    {
      role: 'user',
      content: `Analyse ce document et retourne UNIQUEMENT ce JSON :
{
  "titre": "titre court",
  "categorie": "Contrat|Facture|Rapport|Courrier|Dossier|Autre",
  "langue": "FR|EN|AR",
  "confiance": 87,
  "resume": "résumé en 3 phrases",
  "mots_cles": ["mot1","mot2","mot3","mot4","mot5"],
  "entites": [{"type":"Organisation|Personne|Date|Montant|Lieu","valeur":"..."}],
  "points_cles": ["point1","point2","point3"],
  "sentiment": "Formel|Urgent|Neutre|Confidentiel",
  "action_requise": "action ou null"
}

Document :
---
${text.substring(0, 3000)}`
    }
  ])
  return parseJSON(raw)
}

export async function chatWithDocs(messages, docs, apiKey) {
  const docCtx = docs.filter(d => d.analysis).length
    ? docs.filter(d => d.analysis)
        .map(d => `• ${d.analysis.titre || d.name} [${d.analysis.categorie}] : ${d.analysis.resume}`)
        .join('\n')
    : 'Aucun document analysé.'

  return callOpenRouter(apiKey, [
    {
      role: 'system',
      content: `Tu es l'assistant IA de SmartDoc IA, ECM africain finaliste WSIS 2025 🇸🇳. Réponds en français.
Documents : \n${docCtx}`
    },
    ...messages.map(m => ({ role: m.role, content: m.content }))
  ])
}