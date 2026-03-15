# SmartDoc IA — Guide de déploiement Vercel

## Ce que tu as
- Application React complète (style Alfresco)
- OCR réel (Tesseract.js) pour images
- Extraction PDF réelle (PDF.js)
- Extraction Word réelle (Mammoth.js)
- Analyse IA réelle (Claude API)
- Assistant chatbot IA contextuel
- Arborescence de dossiers
- Recherche full-text
- Statistiques / dashboard

---

## ÉTAPE 1 — Installer Node.js (si pas encore fait)
Télécharge et installe depuis : https://nodejs.org (version LTS)
Vérifie : ouvre un terminal et tape `node --version`

---

## ÉTAPE 2 — Récupérer ta clé API Anthropic
1. Va sur https://console.anthropic.com
2. Crée un compte → "API Keys" → "Create Key"
3. Copie la clé (sk-ant-...)

---

## ÉTAPE 3 — Tester en local (optionnel mais recommandé)
```bash
cd smartdoc-final
npm install
npm run dev
```
Ouvre http://localhost:5173
Dans le menu gauche → "⚠️ Configurer clé API" → colle ta clé → Sauver

---

## ÉTAPE 4 — Déployer sur Vercel (URL publique en 3 minutes)

### Option A : Sans terminal (le plus simple)
1. Va sur https://vercel.com → crée un compte gratuit
2. Dashboard → "Add New Project" → "Browse" → sélectionne le dossier `smartdoc-final`
3. Framework : **Vite**
4. Build command : `npm run build`
5. Output directory : `dist`
6. Clique **Deploy**
7. ✅ Tu as une URL type `https://smartdoc-ia.vercel.app`

### Option B : Via GitHub (recommandé pour le jury)
```bash
# Dans le dossier smartdoc-final
git init
git add .
git commit -m "SmartDoc IA MVP - WSIS 2025"
```
1. Crée un repo sur https://github.com (New repository → smartdoc-ia)
2. Push le code :
```bash
git remote add origin https://github.com/TON_USERNAME/smartdoc-ia.git
git push -u origin main
```
3. Va sur https://vercel.com → "New Project" → connecte GitHub → sélectionne `smartdoc-ia`
4. Deploy → URL publique en 1 minute !

---

## ÉTAPE 5 — Sur l'application en ligne
1. Ouvre ton URL Vercel
2. Menu gauche → "⚠️ Configurer clé API" → colle ta clé sk-ant-...
3. Va dans "Importer" → dépose un PDF, Word ou image
4. Attends l'extraction + analyse IA
5. Explore dans "Explorateur"

---

## Démo au jury — scénario suggéré (5 min)

1. **Montrer l'arborescence** : dossiers Contrats, Factures, Rapports, RH, Courriers
2. **Importer un PDF** → montrer l'extraction texte en temps réel → attendre l'analyse IA
3. **Ouvrir la fiche document** → résumé, mots-clés, entités, score de confiance
4. **Rechercher** "contrat" → résultats full-text avec surbrillance
5. **Assistant IA** → poser "Quels documents nécessitent une action urgente ?"
6. **Statistiques** → montrer le dashboard

---

## Architecture technique (pour le jury)
| Composant | Technologie |
|---|---|
| Frontend | React 18 + Vite |
| Extraction PDF | PDF.js (Mozilla) |
| Extraction Word | Mammoth.js |
| OCR Images | Tesseract.js (LSTM) |
| Intelligence Artificielle | Claude claude-sonnet-4-20250514 (Anthropic) |
| Stockage | localStorage (navigateur) |
| Déploiement | Vercel (CDN mondial, HTTPS) |
| Langues | FR / EN |

Auteur : Mamadou — Finaliste WSIS 2025 🇸🇳
