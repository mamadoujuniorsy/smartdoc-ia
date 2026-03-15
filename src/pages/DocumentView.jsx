import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '../context/Store'
import { analyzeDocument } from '../utils/claude'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

const CAT_C = { Contrat:'b-Contrat', Facture:'b-Facture', Rapport:'b-Rapport', Courrier:'b-Courrier', Dossier:'b-Dossier', Autre:'b-Autre' }

export default function DocumentView() {
  const { id } = useParams()
  const { docs, folders, updateDoc, deleteDoc, apiKey } = useStore()
  const navigate = useNavigate()
  const doc = docs.find(d => d.id === id)
  const [tab, setTab] = useState('analysis')
  const [reanalyzing, setReanalyzing] = useState(false)
  const [editName, setEditName] = useState(false)
  const [nameVal, setNameVal] = useState(doc?.name || '')

  if (!doc) return (
    <div style={{ padding: 40, textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Document introuvable</div>
      <button className="btn btn-secondary" onClick={() => navigate('/explorer')}>← Retour</button>
    </div>
  )

  const folder = folders.find(f => f.id === doc.folderId)
  const a = doc.analysis

  async function reanalyze() {
    if (!apiKey) { alert('Configure ta clé OpenRouter dans le menu gauche'); return }
    if (!doc.extractedText) { alert('Texte non disponible pour ce document'); return }
    setReanalyzing(true)
    try {
      const analysis = await analyzeDocument(doc.extractedText, apiKey)
      updateDoc(id, { analysis, status: 'analyzed', updatedAt: new Date().toISOString() })
    } catch (e) { alert('Erreur IA: ' + e.message) }
    setReanalyzing(false)
  }

  function saveName() {
    if (nameVal.trim()) updateDoc(id, { name: nameVal.trim() })
    setEditName(false)
  }

  const fmtDate = (d) => { try { return formatDistanceToNow(new Date(d), { addSuffix: true, locale: fr }) } catch { return d } }
  const fmtSize = (b) => b > 1024*1024 ? (b/1024/1024).toFixed(1)+' MB' : Math.round(b/1024)+' KB'

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }} className="fadein">
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
        <button onClick={() => navigate('/explorer')} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 0, fontSize: 13 }}>Explorateur</button>
        {folder && <><span>/</span><button onClick={() => navigate('/explorer/'+folder.id)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', padding: 0, fontSize: 13 }}>{folder.name}</button></>}
        <span>/</span><span style={{ color: 'var(--text)' }}>{doc.name}</span>
      </div>

      {/* Header doc */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flex: 1 }}>
            <div style={{ width: 52, height: 52, background: 'var(--gl)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>
              {doc.extension === 'pdf' ? '📄' : doc.extension?.match(/docx?/) ? '📝' : doc.extension?.match(/png|jpg|jpeg/) ? '🖼️' : '📃'}
            </div>
            <div style={{ flex: 1 }}>
              {editName ? (
                <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                  <input value={nameVal} onChange={e => setNameVal(e.target.value)} onKeyDown={e => e.key==='Enter'&&saveName()}
                    style={{ flex: 1, padding: '6px 10px', border: '1px solid var(--g)', borderRadius: 7, fontSize: 16, fontWeight: 600 }} autoFocus />
                  <button className="btn btn-primary" onClick={saveName} style={{ padding: '6px 12px' }}>✓</button>
                  <button className="btn btn-secondary" onClick={() => setEditName(false)} style={{ padding: '6px 12px' }}>✕</button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700 }}>{doc.name}</h1>
                  <button onClick={() => setEditName(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: 14 }}>✏️</button>
                </div>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {a?.categorie && <span className={`badge ${CAT_C[a.categorie]}`}>{a.categorie}</span>}
                {a?.langue && <span className="badge" style={{ background: '#F3F4F6', color: '#374151' }}>{a.langue}</span>}
                {a?.sentiment && <span className="badge" style={{ background: '#FEF9C3', color: '#854D0E' }}>{a.sentiment}</span>}
                <span className={`badge status-${doc.status}`}>{doc.status}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                {doc.originalName} · {fmtSize(doc.size)} · v{doc.version || 1} · {fmtDate(doc.createdAt)}
                {folder && <> · <span style={{ color: folder.color }}>{folder.icon} {folder.name}</span></>}
              </div>
            </div>
          </div>
          {/* Confiance */}
          {a?.confiance && (
            <div style={{ textAlign: 'center', background: 'var(--gl)', borderRadius: 12, padding: '12px 16px', flexShrink: 0 }}>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Syne,sans-serif', color: 'var(--g)' }}>{a.confiance}%</div>
              <div style={{ fontSize: 11, color: 'var(--gd)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Confiance IA</div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={reanalyze} disabled={reanalyzing} style={{ padding: '8px 16px' }}>
            {reanalyzing ? '⏳ Analyse...' : '🤖 Ré-analyser avec l\'IA'}
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/ai')} style={{ padding: '8px 16px' }}>💬 Discuter avec l'IA</button>
          <button className="btn btn-danger" onClick={() => { if (confirm('Supprimer ce document ?')) { deleteDoc(id); navigate('/explorer') } }} style={{ padding: '8px 14px', marginLeft: 'auto' }}>
            🗑️ Supprimer
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 10, padding: 4, marginBottom: 16, width: 'fit-content' }}>
        {[['analysis', '🤖 Analyse IA'], ['text', '📝 Texte extrait'], ['meta', 'ℹ️ Métadonnées']].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} style={{
            padding: '7px 16px', borderRadius: 7, border: 'none', fontSize: 13,
            background: tab === k ? 'var(--g)' : 'transparent',
            color: tab === k ? '#fff' : 'var(--muted)', cursor: 'pointer', fontWeight: tab === k ? 500 : 400,
          }}>{l}</button>
        ))}
      </div>

      {/* Tab: Analyse IA */}
      {tab === 'analysis' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="fadein">
          {!a ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>🔬</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Pas encore analysé</div>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>Cliquez sur "Ré-analyser avec l'IA" pour lancer l'analyse</div>
            </div>
          ) : (
            <>
              <div className="card">
                <div className="section-label">Résumé intelligent</div>
                <div style={{ background: 'var(--gl)', borderLeft: '4px solid var(--g)', borderRadius: '0 10px 10px 0', padding: '14px 18px', fontSize: 14, lineHeight: 1.75 }}>{a.resume}</div>
                {a.action_requise && (
                  <>
                    <div className="section-label">Action recommandée</div>
                    <div style={{ background: 'var(--blueb)', border: '1px solid #BFDBFE', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#1E40AF' }}>
                      <strong style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>À faire</strong>
                      {a.action_requise}
                    </div>
                  </>
                )}
              </div>

              {a.points_cles?.length > 0 && (
                <div className="card">
                  <div className="section-label">Points clés</div>
                  {a.points_cles.map((p, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                      <span style={{ color: 'var(--g)', fontSize: 18, flexShrink: 0, lineHeight: 1.4 }}>•</span>
                      <span style={{ fontSize: 14, lineHeight: 1.6 }}>{p}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="card">
                  <div className="section-label">Mots-clés extraits</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {a.mots_cles?.map(t => <span key={t} style={{ padding: '4px 12px', background: '#F3F4F6', borderRadius: 20, fontSize: 13 }}>{t}</span>)}
                  </div>
                </div>
                <div className="card">
                  <div className="section-label">Entités identifiées</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {a.entites?.slice(0, 6).map((e, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', background: '#F9FAFB', borderRadius: 7 }}>
                        <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>{e.type}</span>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{e.valeur}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab: Texte extrait */}
      {tab === 'text' && (
        <div className="card fadein">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div className="section-label" style={{ margin: 0 }}>Texte extrait ({doc.extractedText?.length || 0} caractères)</div>
            <button className="btn btn-secondary" onClick={() => navigator.clipboard.writeText(doc.extractedText || '')} style={{ padding: '6px 12px', fontSize: 12 }}>📋 Copier</button>
          </div>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: 13, lineHeight: 1.7, color: 'var(--text)', maxHeight: 500, overflowY: 'auto', background: '#F9FAFB', padding: 16, borderRadius: 8 }}>
            {doc.extractedText || 'Texte non disponible'}
          </pre>
        </div>
      )}

      {/* Tab: Métadonnées */}
      {tab === 'meta' && (
        <div className="card fadein">
          <div className="section-label">Informations fichier</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            {[
              ['Nom original', doc.originalName],
              ['Extension', doc.extension?.toUpperCase()],
              ['Taille', fmtSize(doc.size)],
              ['Version', `v${doc.version || 1}`],
              ['Dossier', folder ? `${folder.icon} ${folder.name}` : 'Non classé'],
              ['Importé le', new Date(doc.createdAt).toLocaleString('fr-FR')],
              ['Statut', doc.status],
            ].map(([k, v]) => (
              <tr key={k} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 0', color: 'var(--muted)', fontWeight: 500, width: '35%' }}>{k}</td>
                <td style={{ padding: '10px 0' }}>{v}</td>
              </tr>
            ))}
          </table>
        </div>
      )}
    </div>
  )
}
