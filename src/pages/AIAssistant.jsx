import { useState, useRef, useEffect } from 'react'
import { useStore } from '../context/Store'
import { chatWithDocs } from '../utils/claude'

export default function AIAssistant() {
  const { docs, apiKey } = useStore()
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Bonjour ! Je suis l\'assistant IA de SmartDoc. Je connais tous vos documents analysés. Posez-moi des questions sur leur contenu, demandez des comparaisons, des analyses de risques, ou tout ce qui concerne votre base documentaire.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const QUICK = [
    'Résume tous mes documents',
    'Quels documents nécessitent une action urgente ?',
    'Analyse les risques dans mes contrats',
    'Quelles sont les dates et échéances importantes ?',
    'Compare les montants mentionnés dans les documents',
  ]

  async function send(text) {
    const msg = text || input.trim()
    if (!msg) return
    if (!apiKey) { alert('Configure ta clé OpenRouter dans le menu gauche'); return }
    setInput('')
    const newMessages = [...messages, { role: 'user', content: msg }]
    setMessages(newMessages)
    setLoading(true)
    try {
      const reply = await chatWithDocs(newMessages, docs, apiKey)
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: `❌ Erreur: ${e.message}` }])
    }
    setLoading(false)
  }

  const analyzed = docs.filter(d => d.analysis).length

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Chat principal */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--white)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, background: 'var(--gl)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🤖</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>SmartDoc Assistant</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Claude 3.5 via OpenRouter · {analyzed} document{analyzed !== 1 ? 's' : ''} en contexte</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--gd)', background: 'var(--gl)', padding: '5px 12px', borderRadius: 20 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--g)', animation: 'pulse 1.5s infinite', display: 'inline-block' }}></span>
            IA active
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '80%', padding: '12px 16px', borderRadius: 14, fontSize: 14, lineHeight: 1.65,
                background: m.role === 'user' ? 'var(--g)' : 'var(--white)',
                color: m.role === 'user' ? '#fff' : 'var(--text)',
                border: m.role === 'user' ? 'none' : '1px solid var(--border)',
                borderBottomRightRadius: m.role === 'user' ? 4 : 14,
                borderBottomLeftRadius: m.role === 'assistant' ? 4 : 14,
                whiteSpace: 'pre-wrap',
              }}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{ background: 'var(--white)', border: '1px solid var(--border)', borderRadius: '14px 14px 14px 4px', padding: '14px 16px' }}>
                <div style={{ display: 'flex', gap: 5 }}>
                  {[0, 1, 2].map(i => <span key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--muted)', display: 'inline-block', animation: `blink 1.2s ${i * 0.2}s infinite` }}></span>)}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', background: 'var(--white)', display: 'flex', gap: 10 }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Posez une question sur vos documents..." disabled={loading}
            style={{ flex: 1, padding: '11px 16px', border: '1px solid var(--border)', borderRadius: 10, fontSize: 14, outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--g)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          <button className="btn btn-primary" onClick={() => send()} disabled={loading || !input.trim()} style={{ padding: '11px 18px' }}>
            ➤
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <div style={{ width: 260, flexShrink: 0, borderLeft: '1px solid var(--border)', background: 'var(--white)', padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)', marginBottom: 10 }}>Questions rapides</div>
          {QUICK.map((q, i) => (
            <button key={i} onClick={() => send(q)} disabled={loading}
              style={{ width: '100%', padding: '9px 12px', background: '#F9FAFB', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, cursor: 'pointer', textAlign: 'left', marginBottom: 6, fontFamily: 'Inter, sans-serif', color: 'var(--text)', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.target.style.background = 'var(--gl)'; e.target.style.borderColor = 'var(--g)'; e.target.style.color = 'var(--gd)' }}
              onMouseLeave={e => { e.target.style.background = '#F9FAFB'; e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text)' }}
            >{q}</button>
          ))}
        </div>

        <div>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--muted)', marginBottom: 10 }}>Documents en contexte ({analyzed})</div>
          {docs.filter(d => d.analysis).slice(0, 8).map(d => (
            <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '7px 8px', background: '#F9FAFB', borderRadius: 7, marginBottom: 5, fontSize: 12 }}>
              <span>{d.extension === 'pdf' ? '📄' : d.extension?.match(/docx?/) ? '📝' : '📃'}</span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{d.analysis?.titre || d.name}</span>
            </div>
          ))}
          {!analyzed && <div style={{ fontSize: 13, color: 'var(--muted)' }}>Importez et analysez des documents pour les utiliser ici.</div>}
        </div>

        <button className="btn btn-secondary" onClick={() => setMessages([{ role: 'assistant', content: 'Conversation réinitialisée. Comment puis-je vous aider ?' }])} style={{ marginTop: 'auto', padding: '8px 12px', fontSize: 13 }}>
          🔄 Nouvelle conversation
        </button>
      </div>
    </div>
  )
}
