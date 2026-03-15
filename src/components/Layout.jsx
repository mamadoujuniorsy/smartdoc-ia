import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../context/Store'
import { useState } from 'react'

const NAV = [
  { to: '/explorer',  icon: '🗂️',  label: 'Explorateur' },
  { to: '/upload',    icon: '⬆️',  label: 'Importer' },
  { to: '/search',    icon: '🔍',  label: 'Recherche' },
  { to: '/ai',        icon: '🤖',  label: 'Assistant IA' },
  { to: '/stats',     icon: '📊',  label: 'Statistiques' },
]

export default function Layout() {
  const { docs, apiKey, setApiKey } = useStore()
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [keyInput, setKeyInput] = useState(apiKey)
  const navigate = useNavigate()

  const analyzed = docs.filter(d => d.status === 'analyzed').length

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* SIDEBAR */}
      <aside style={{
        width: 'var(--sidebar)', flexShrink: 0,
        background: 'var(--white)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', height: '100vh'
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{ width: 36, height: 36, background: 'var(--g)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📁</div>
            <div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 17, color: 'var(--text)' }}>SmartDoc IA</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>ECM · WSIS 2025 🇸🇳</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '8px 10px 4px' }}>Navigation</div>
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8, margin: '2px 0',
              fontSize: 14, textDecoration: 'none', transition: 'all 0.15s',
              background: isActive ? 'var(--gl)' : 'transparent',
              color: isActive ? 'var(--gd)' : 'var(--muted)',
              fontWeight: isActive ? 500 : 400,
              borderLeft: isActive ? '3px solid var(--g)' : '3px solid transparent',
            })}>
              <span style={{ fontSize: 16 }}>{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Stats mini */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--muted)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span>Documents</span><strong style={{ color: 'var(--text)' }}>{docs.length}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span>Analysés</span><strong style={{ color: 'var(--g)' }}>{analyzed}</strong>
          </div>

          {/* API Key */}
          {!showKeyInput ? (
            <button onClick={() => setShowKeyInput(true)} style={{
              width: '100%', padding: '7px 10px', border: '1px dashed var(--border)',
              borderRadius: 8, background: 'transparent', fontSize: 12,
              color: apiKey ? 'var(--g)' : 'var(--amber)', cursor: 'pointer',
            }}>
              {apiKey ? '✅ Clé OpenRouter active' : '⚠️ Clé OpenRouter manquante'}
            </button>
          ) : (
            <div>
              <input
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                placeholder="sk-or-..."
                style={{ width: '100%', padding: '6px 8px', fontSize: 11, border: '1px solid var(--border)', borderRadius: 6, marginBottom: 4 }}
              />
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => { setApiKey(keyInput); setShowKeyInput(false) }} style={{ flex: 1, padding: '5px', background: 'var(--g)', color: '#fff', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Sauver</button>
                <button onClick={() => setShowKeyInput(false)} style={{ flex: 1, padding: '5px', background: '#F3F4F6', border: 'none', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}>Annuler</button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </main>
    </div>
  )
}
