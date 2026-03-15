import { useStore } from '../context/Store'

const CAT_COLORS = { Contrat:'#1D9E75', Facture:'#3B82F6', Rapport:'#D97706', Courrier:'#EC4899', Dossier:'#10B981', Autre:'#9CA3AF' }

export default function Stats() {
  const { docs, folders } = useStore()
  const analyzed = docs.filter(d => d.status === 'analyzed')
  const totalSize = docs.reduce((a, d) => a + (d.size || 0), 0)
  const avgConf = analyzed.length ? Math.round(analyzed.reduce((a, d) => a + (d.analysis?.confiance || 0), 0) / analyzed.length) : 0
  const cats = {}
  analyzed.forEach(d => { const c = d.analysis?.categorie || 'Autre'; cats[c] = (cats[c] || 0) + 1 })
  const maxCat = Math.max(...Object.values(cats), 1)
  const totalKw = analyzed.reduce((a, d) => a + (d.analysis?.mots_cles?.length || 0), 0)
  const totalEnt = analyzed.reduce((a, d) => a + (d.analysis?.entites?.length || 0), 0)

  const fmtSize = (b) => b > 1024*1024*1024 ? (b/1024/1024/1024).toFixed(1)+' GB' : b > 1024*1024 ? (b/1024/1024).toFixed(1)+' MB' : Math.round(b/1024)+' KB'

  const STAT_CARDS = [
    { val: docs.length,     label: 'Documents importés',  color: 'var(--g)' },
    { val: analyzed.length, label: 'Analysés par l\'IA',   color: 'var(--blue)' },
    { val: folders.length,  label: 'Dossiers',             color: '#8B5CF6' },
    { val: avgConf+'%',     label: 'Confiance IA moy.',    color: '#D97706' },
    { val: totalKw,         label: 'Mots-clés extraits',   color: '#EC4899' },
    { val: totalEnt,        label: 'Entités identifiées',  color: '#10B981' },
    { val: fmtSize(totalSize), label: 'Taille totale',     color: '#6366F1' },
    { val: docs.length > 0 ? Math.round(analyzed.length/docs.length*100)+'%' : '—', label: 'Taux analyse', color: 'var(--g)' },
  ]

  return (
    <div style={{ padding: 24, maxWidth: 1000, margin: '0 auto' }} className="fadein">
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 24, marginBottom: 4 }}>Tableau de bord analytique</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 24 }}>Vue d'ensemble de votre base documentaire SmartDoc IA</p>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
        {STAT_CARDS.map((s, i) => (
          <div key={i} className="card" style={{ textAlign: 'center', padding: '20px 16px' }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 32, color: s.color, marginBottom: 4 }}>{s.val}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Catégories */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 18 }}>Répartition par catégorie</div>
        {Object.keys(cats).length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: 14 }}>Analysez des documents pour voir les statistiques.</div>
        ) : Object.entries(cats).sort((a,b) => b[1]-a[1]).map(([cat, count]) => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ minWidth: 80, fontSize: 13, color: 'var(--muted)' }}>{cat}</span>
            <div style={{ flex: 1, height: 26, background: '#F3F4F6', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ height: '100%', background: CAT_COLORS[cat] || '#9CA3AF', borderRadius: 5, width: Math.round(count/maxCat*100)+'%', display: 'flex', alignItems: 'center', paddingLeft: 10, fontSize: 12, fontWeight: 600, color: '#fff', transition: 'width 1s ease' }}>
                {count} doc{count > 1 ? 's' : ''}
              </div>
            </div>
            <span style={{ fontSize: 13, color: 'var(--muted)', minWidth: 36, textAlign: 'right' }}>
              {analyzed.length ? Math.round(count/analyzed.length*100) : 0}%
            </span>
          </div>
        ))}
      </div>

      {/* Documents récents */}
      <div className="card">
        <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 14 }}>Documents récents</div>
        {docs.slice(0, 6).map(d => (
          <div key={d.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>{d.extension === 'pdf' ? '📄' : d.extension?.match(/docx?/) ? '📝' : d.extension?.match(/png|jpg/) ? '🖼️' : '📃'}</span>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{d.name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{new Date(d.createdAt).toLocaleDateString('fr-FR')}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {d.analysis?.categorie && <span className={`badge b-${d.analysis.categorie}`}>{d.analysis.categorie}</span>}
              <span className={`badge status-${d.status}`}>{d.status}</span>
            </div>
          </div>
        ))}
        {docs.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 14 }}>Aucun document importé.</div>}
      </div>
    </div>
  )
}
