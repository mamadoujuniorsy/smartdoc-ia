// Search.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/Store'

const CAT_C = { Contrat:'b-Contrat', Facture:'b-Facture', Rapport:'b-Rapport', Courrier:'b-Courrier', Dossier:'b-Dossier', Autre:'b-Autre' }

export function Search() {
  const { docs } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')

  const CATS = ['', 'Contrat', 'Facture', 'Rapport', 'Courrier', 'Dossier', 'Autre']

  const results = docs.filter(d => {
    const qLow = q.toLowerCase()
    const matchQ = !q || d.name?.toLowerCase().includes(qLow) ||
      d.analysis?.resume?.toLowerCase().includes(qLow) ||
      d.extractedText?.toLowerCase().includes(qLow) ||
      d.analysis?.mots_cles?.some(t => t.toLowerCase().includes(qLow)) ||
      d.analysis?.entites?.some(e => e.valeur?.toLowerCase().includes(qLow))
    const matchCat = !cat || d.analysis?.categorie === cat
    return matchQ && matchCat
  })

  function snippet(doc) {
    if (!q || !doc.extractedText) return doc.analysis?.resume?.substring(0, 120) + '...' || ''
    const idx = doc.extractedText.toLowerCase().indexOf(q.toLowerCase())
    if (idx < 0) return doc.analysis?.resume?.substring(0, 120) + '...' || ''
    const start = Math.max(0, idx - 60)
    const text = doc.extractedText.substring(start, idx + 120)
    const hl = new RegExp(`(${q})`, 'gi')
    return text.replace(hl, '<mark style="background:#E1F5EE;color:#0F6E56;padding:1px 3px;border-radius:3px">$1</mark>')
  }

  return (
    <div style={{ padding: 24, maxWidth: 860, margin: '0 auto' }} className="fadein">
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 24, marginBottom: 6 }}>Recherche intelligente</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Recherche full-text dans le contenu, les résumés et les mots-clés</p>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="🔍 Rechercher dans tous les documents..."
          autoFocus className="input" style={{ flex: 1, fontSize: 15 }} />
        <select value={cat} onChange={e => setCat(e.target.value)}
          style={{ padding: '9px 14px', border: '1px solid var(--border)', borderRadius: 9, fontSize: 14, background: 'var(--white)' }}>
          {CATS.map(c => <option key={c} value={c}>{c || 'Toutes catégories'}</option>)}
        </select>
      </div>

      <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
        {q || cat ? `${results.length} résultat${results.length !== 1 ? 's' : ''}` : `${docs.length} document${docs.length !== 1 ? 's' : ''} dans la base`}
      </div>

      {results.length === 0 && (q || cat) && (
        <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--muted)' }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>🔎</div>
          <div style={{ fontWeight: 600 }}>Aucun résultat</div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {results.map(doc => (
          <div key={doc.id} onClick={() => navigate('/document/' + doc.id)}
            style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--g)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{doc.name}</div>
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                {doc.analysis?.categorie && <span className={`badge ${CAT_C[doc.analysis.categorie]}`}>{doc.analysis.categorie}</span>}
                {doc.analysis?.confiance && <span style={{ fontSize: 12, color: 'var(--g)', fontWeight: 500 }}>{doc.analysis.confiance}%</span>}
              </div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 10 }}
              dangerouslySetInnerHTML={{ __html: snippet(doc) }} />
            {doc.analysis?.mots_cles?.length > 0 && (
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {doc.analysis.mots_cles.slice(0, 5).map(t => (
                  <span key={t} style={{ padding: '2px 9px', background: '#F3F4F6', borderRadius: 20, fontSize: 12 }}>{t}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
