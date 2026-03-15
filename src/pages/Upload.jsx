import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/Store'
import { extractText } from '../utils/extractor'
import { analyzeDocument } from '../utils/claude'
import { v4 as uuid } from '../utils/uuid'

const STEPS = ['Lecture fichier', 'Extraction texte', 'Analyse IA', 'Sauvegarde']

function StepIndicator({ steps, current }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '16px 0' }}>
      {steps.map((s, i) => {
        const done = i < current
        const running = i === current
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            <div style={{
              width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
              background: done ? 'var(--g)' : running ? 'var(--gl)' : '#F3F4F6',
              border: running ? '2px solid var(--g)' : 'none',
              color: done ? '#fff' : 'var(--muted)',
              animation: running ? 'pulse 1s infinite' : 'none',
            }}>
              {done ? '✓' : i + 1}
            </div>
            <span style={{ color: done ? 'var(--g)' : running ? 'var(--text)' : 'var(--muted)', fontWeight: running ? 500 : 400 }}>{s}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function Upload() {
  const { folders, addDoc, apiKey } = useStore()
  const navigate = useNavigate()
  const [dragging, setDragging] = useState(false)
  const [files, setFiles] = useState([])
  const [selectedFolder, setSelectedFolder] = useState('')
  const [processing, setProcessing] = useState(false)
  const [current, setCurrent] = useState(null) // { fileName, step, log }
  const [done, setDone] = useState([])
  const [errors, setErrors] = useState([])
  const inputRef = useRef()

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false)
    const dropped = Array.from(e.dataTransfer?.files || e.target.files || [])
    setFiles(prev => [...prev, ...dropped])
  }, [])

  async function processAll() {
    if (!files.length) return
    if (!apiKey) { alert('⚠️ Configure ta clé OpenRouter dans le menu gauche avant d\'analyser.'); return }
    setProcessing(true); setDone([]); setErrors([])

    for (const file of files) {
      const id = uuid()
      setCurrent({ fileName: file.name, step: 0, log: 'Lecture...' })

      try {
        // ÉTAPE 1-2 : extraction texte
        let extractedText = ''
        await new Promise((res, rej) => {
          extractText(file, (p) => {
            setCurrent({ fileName: file.name, step: p.status === 'done' ? 1 : 1, log: p.label })
          }).then(t => { extractedText = t; res() }).catch(rej)
        })

        if (!extractedText || extractedText.trim().length < 10) {
          throw new Error('Texte insuffisant extrait — vérifiez que le fichier contient du texte lisible.')
        }

        // ÉTAPE 3 : Analyse IA
        setCurrent({ fileName: file.name, step: 2, log: 'Appel Claude AI...' })
        const analysis = await analyzeDocument(extractedText, apiKey)

        // ÉTAPE 4 : Sauvegarde
        setCurrent({ fileName: file.name, step: 3, log: 'Sauvegarde...' })
        const doc = {
          id,
          name: analysis.titre || file.name,
          originalName: file.name,
          folderId: selectedFolder || null,
          size: file.size,
          type: file.type,
          extension: file.name.split('.').pop().toLowerCase(),
          extractedText: extractedText.substring(0, 5000),
          analysis,
          status: 'analyzed',
          version: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        addDoc(doc)
        setDone(prev => [...prev, { fileName: file.name, docId: id, analysis }])

      } catch (err) {
        setErrors(prev => [...prev, { fileName: file.name, error: err.message }])
      }
    }

    setCurrent(null); setProcessing(false)
    setTimeout(() => {
      if (done.length + 1 > 0) navigate('/explorer')
    }, 2000)
  }

  const fmtSize = (b) => b > 1024*1024 ? (b/1024/1024).toFixed(1)+' MB' : (b/1024).toFixed(0)+' KB'

  return (
    <div style={{ padding: 24, maxWidth: 780, margin: '0 auto' }} className="fadein">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 24, marginBottom: 4 }}>Importer des documents</h1>
        <p style={{ color: 'var(--muted)' }}>Upload · Extraction automatique (PDF, DOCX, OCR images) · Analyse IA</p>
      </div>

      {/* Drop zone */}
      <div
        className="card"
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? 'var(--g)' : 'var(--border)'}`,
          background: dragging ? 'var(--gl)' : '#FAFAFA',
          cursor: 'pointer', textAlign: 'center', padding: '40px 24px',
          transition: 'all 0.2s', marginBottom: 16,
        }}
      >
        <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Glissez vos fichiers ici ou cliquez pour parcourir</div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>Traitement 100% dans votre navigateur — vos fichiers ne quittent pas votre PC</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
          {[['PDF', '#FEE2E2', '#991B1B'], ['Word .docx', '#DBEAFE', '#1E40AF'], ['PNG/JPG OCR', '#FEF9C3', '#854D0E'], ['TXT/CSV', '#D1FAE5', '#065F46']].map(([l, bg, c]) => (
            <span key={l} style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: bg, color: c }}>{l}</span>
          ))}
        </div>
        <input ref={inputRef} type="file" multiple style={{ display: 'none' }}
          accept=".pdf,.docx,.doc,.txt,.csv,.png,.jpg,.jpeg,.gif,.bmp,.webp,.tiff"
          onChange={onDrop} />
      </div>

      {/* Dossier cible */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Classer dans un dossier (optionnel)</div>
        <select value={selectedFolder} onChange={e => setSelectedFolder(e.target.value)}
          style={{ width: '100%', padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 8, fontSize: 14, background: 'var(--white)', color: 'var(--text)' }}>
          <option value="">— Aucun dossier —</option>
          {folders.map(f => <option key={f.id} value={f.id}>{f.icon} {f.name}</option>)}
        </select>
      </div>

      {/* Liste fichiers sélectionnés */}
      {files.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>{files.length} fichier(s) sélectionné(s)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {files.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#F9FAFB', borderRadius: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18 }}>{f.name.endsWith('.pdf') ? '📄' : f.name.match(/docx?/) ? '📝' : f.name.match(/png|jpg|jpeg/) ? '🖼️' : '📃'}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{f.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{fmtSize(f.size)}</div>
                  </div>
                </div>
                <button onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))}
                  style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 16 }}>✕</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Processing */}
      {processing && current && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Traitement en cours : {current.fileName}</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>{current.log}</div>
          <StepIndicator steps={STEPS} current={current.step} />
        </div>
      )}

      {/* Résultats */}
      {done.length > 0 && (
        <div className="card" style={{ marginBottom: 16, borderColor: 'var(--g)' }}>
          {done.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', fontSize: 14 }}>
              <span style={{ color: 'var(--g)' }}>✅</span>
              <span><strong>{d.fileName}</strong> → classifié <span className={`badge b-${d.analysis?.categorie}`}>{d.analysis?.categorie}</span> ({d.analysis?.confiance}% confiance)</span>
            </div>
          ))}
        </div>
      )}

      {errors.map((e, i) => (
        <div key={i} className="card" style={{ marginBottom: 8, borderColor: 'var(--red)', background: 'var(--redb)' }}>
          <strong style={{ color: 'var(--red)' }}>❌ {e.fileName}</strong>
          <div style={{ fontSize: 13, marginTop: 4 }}>{e.error}</div>
        </div>
      ))}

      {/* Bouton lancer */}
      <button
        className="btn btn-primary"
        onClick={processAll}
        disabled={!files.length || processing}
        style={{ fontSize: 15, padding: '12px 28px' }}
      >
        {processing ? <><span className="spin" style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }}></span> Traitement...</> : `🚀 Extraire & Analyser avec l'IA (${files.length} fichier${files.length > 1 ? 's' : ''})`}
      </button>
    </div>
  )
}
