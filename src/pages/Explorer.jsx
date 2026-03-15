import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/Store'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

const CAT_COLORS = { Contrat:'b-Contrat', Facture:'b-Facture', Rapport:'b-Rapport', Courrier:'b-Courrier', Dossier:'b-Dossier', Autre:'b-Autre' }
const EXT_ICON = { pdf:'📄', docx:'📝', doc:'📝', txt:'📃', csv:'📊', png:'🖼️', jpg:'🖼️', jpeg:'🖼️', xlsx:'📊' }

function FolderItem({ folder, active, count, onClick, onDelete }) {
  return (
    <div onClick={onClick} style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '9px 12px', borderRadius: 8, cursor: 'pointer', marginBottom: 2,
      background: active ? 'var(--gl)' : 'transparent',
      borderLeft: active ? `3px solid ${folder.color || 'var(--g)'}` : '3px solid transparent',
      transition: 'all 0.15s',
    }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#F9FAFB' }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 16 }}>{folder.icon || '📁'}</span>
        <span style={{ fontSize: 14, fontWeight: active ? 500 : 400, color: active ? 'var(--gd)' : 'var(--text)' }}>{folder.name}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--muted)', background: '#F3F4F6', padding: '1px 7px', borderRadius: 10 }}>{count}</span>
      </div>
    </div>
  )
}

export default function Explorer() {
  const { folderId } = useParams()
  const { docs, folders, deleteDoc, addFolder, deleteFolder } = useStore()
  const navigate = useNavigate()
  const [view, setView] = useState('grid')
  const [sort, setSort] = useState('date')
  const [newFolderName, setNewFolderName] = useState('')
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [search, setSearch] = useState('')

  const currentFolder = folders.find(f => f.id === folderId) || null

  // Filtrer les docs selon le dossier sélectionné
  let filteredDocs = folderId
    ? docs.filter(d => d.folderId === folderId)
    : docs.filter(d => !d.folderId)

  if (search) filteredDocs = filteredDocs.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.analysis?.resume?.toLowerCase().includes(search.toLowerCase()) ||
    d.analysis?.mots_cles?.some(t => t.toLowerCase().includes(search.toLowerCase()))
  )

  // Sort
  if (sort === 'date') filteredDocs = [...filteredDocs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  if (sort === 'name') filteredDocs = [...filteredDocs].sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'cat') filteredDocs = [...filteredDocs].sort((a, b) => (a.analysis?.categorie || '').localeCompare(b.analysis?.categorie || ''))

  function createFolder() {
    if (!newFolderName.trim()) return
    addFolder({ id: 'f_' + Date.now(), name: newFolderName.trim(), color: 'var(--g)', icon: '📁', parent: null, createdAt: new Date().toISOString() })
    setNewFolderName(''); setShowNewFolder(false)
  }

  const fmtDate = (d) => { try { return formatDistanceToNow(new Date(d), { addSuffix: true, locale: fr }) } catch { return d } }
  const fmtSize = (b) => b > 1024*1024 ? (b/1024/1024).toFixed(1)+' MB' : Math.round(b/1024)+' KB'

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* PANEL DOSSIERS */}
      <div style={{ width: 220, flexShrink: 0, borderRight: '1px solid var(--border)', background: 'var(--white)', padding: '16px 10px', display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 6px 8px' }}>Dossiers</div>

        <FolderItem
          folder={{ id: null, name: 'Tous les documents', icon: '🗂️', color: 'var(--g)' }}
          active={!folderId}
          count={docs.length}
          onClick={() => navigate('/explorer')}
        />
        <FolderItem
          folder={{ id: 'unfiled', name: 'Non classés', icon: '📋', color: '#9CA3AF' }}
          active={folderId === 'unfiled'}
          count={docs.filter(d => !d.folderId).length}
          onClick={() => navigate('/explorer/unfiled')}
        />

        <div style={{ height: 1, background: 'var(--border)', margin: '8px 6px' }}></div>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 6px 6px' }}>Mes dossiers</div>

        {folders.map(f => (
          <FolderItem key={f.id} folder={f} active={folderId === f.id}
            count={docs.filter(d => d.folderId === f.id).length}
            onClick={() => navigate('/explorer/' + f.id)}
          />
        ))}

        <div style={{ marginTop: 8 }}>
          {showNewFolder ? (
            <div style={{ padding: '0 4px' }}>
              <input value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && createFolder()}
                placeholder="Nom du dossier" autoFocus
                style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--g)', borderRadius: 7, fontSize: 13, marginBottom: 6 }} />
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={createFolder} style={{ flex: 1, padding: '5px', background: 'var(--g)', color: '#fff', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Créer</button>
                <button onClick={() => setShowNewFolder(false)} style={{ flex: 1, padding: '5px', background: '#F3F4F6', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Annuler</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowNewFolder(true)} style={{ width: '100%', padding: '8px 10px', background: 'none', border: '1px dashed var(--border)', borderRadius: 8, fontSize: 13, color: 'var(--muted)', cursor: 'pointer' }}>
              + Nouveau dossier
            </button>
          )}
        </div>
      </div>

      {/* PANEL DOCUMENTS */}
      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Topbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20 }}>
              {currentFolder?.icon} {currentFolder?.name || (folderId === 'unfiled' ? '📋 Non classés' : '🗂️ Tous les documents')}
            </h2>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{filteredDocs.length} document{filteredDocs.length !== 1 ? 's' : ''}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Filtrer..."
              style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, width: 180 }} />
            <select value={sort} onChange={e => setSort(e.target.value)}
              style={{ padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}>
              <option value="date">Date ↓</option>
              <option value="name">Nom</option>
              <option value="cat">Catégorie</option>
            </select>
            <button onClick={() => setView(v => v === 'grid' ? 'list' : 'grid')}
              style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, background: 'var(--white)', cursor: 'pointer' }}>
              {view === 'grid' ? '☰ Liste' : '⊞ Grille'}
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/upload')} style={{ padding: '8px 16px' }}>
              ⬆️ Importer
            </button>
          </div>
        </div>

        {/* Docs vide */}
        {filteredDocs.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Aucun document ici</div>
            <div style={{ fontSize: 14, marginBottom: 20 }}>Importez votre premier document pour commencer</div>
            <button className="btn btn-primary" onClick={() => navigate('/upload')}>⬆️ Importer un document</button>
          </div>
        )}

        {/* GRID VIEW */}
        {view === 'grid' && filteredDocs.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 14 }}>
            {filteredDocs.map(doc => (
              <div key={doc.id} onClick={() => navigate('/document/' + doc.id)}
                style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 13, padding: 18, cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--g)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--gl)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                    {EXT_ICON[doc.extension] || '📎'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{fmtDate(doc.createdAt)}</div>
                  </div>
                </div>
                {doc.analysis?.resume && (
                  <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {doc.analysis.resume}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {doc.analysis?.categorie
                    ? <span className={`badge ${CAT_COLORS[doc.analysis.categorie]}`}>{doc.analysis.categorie}</span>
                    : <span className={`badge status-${doc.status}`}>{doc.status}</span>
                  }
                  {doc.analysis?.confiance && <span style={{ fontSize: 12, color: 'var(--g)', fontWeight: 500 }}>{doc.analysis.confiance}%</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LIST VIEW */}
        {view === 'list' && filteredDocs.length > 0 && (
          <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F9FAFB', borderBottom: '1px solid var(--border)' }}>
                  {['Nom', 'Catégorie', 'Taille', 'Confiance', 'Date', ''].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredDocs.map((doc, i) => (
                  <tr key={doc.id} onClick={() => navigate('/document/' + doc.id)}
                    style={{ borderBottom: i < filteredDocs.length-1 ? '1px solid var(--border)' : 'none', cursor: 'pointer', transition: 'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#F9FAFB'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 18 }}>{EXT_ICON[doc.extension] || '📎'}</span>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 14 }}>{doc.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{doc.originalName}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      {doc.analysis?.categorie && <span className={`badge ${CAT_COLORS[doc.analysis.categorie]}`}>{doc.analysis.categorie}</span>}
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--muted)' }}>{fmtSize(doc.size)}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: doc.analysis?.confiance >= 80 ? 'var(--g)' : 'var(--amber)', fontWeight: 500 }}>
                      {doc.analysis?.confiance ? doc.analysis.confiance + '%' : '—'}
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--muted)' }}>{fmtDate(doc.createdAt)}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <button onClick={e => { e.stopPropagation(); if (confirm('Supprimer ?')) deleteDoc(doc.id) }}
                        style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 16 }}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
