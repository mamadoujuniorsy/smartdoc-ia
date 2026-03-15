import { createContext, useContext, useState, useCallback } from 'react'

const StoreCtx = createContext(null)

function load(key, def) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def } catch { return def }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
}

export function StoreProvider({ children }) {
  const [docs, setDocs]       = useState(() => load('sdi_docs', []))
  const [folders, setFolders] = useState(() => load('sdi_folders', [
    { id: 'f1', name: 'Contrats',  color: '#1D9E75', icon: '📄', parent: null, createdAt: new Date().toISOString() },
    { id: 'f2', name: 'Factures',  color: '#3B82F6', icon: '🧾', parent: null, createdAt: new Date().toISOString() },
    { id: 'f3', name: 'Rapports',  color: '#D97706', icon: '📊', parent: null, createdAt: new Date().toISOString() },
    { id: 'f4', name: 'RH',        color: '#EC4899', icon: '👥', parent: null, createdAt: new Date().toISOString() },
    { id: 'f5', name: 'Courriers', color: '#8B5CF6', icon: '✉️', parent: null, createdAt: new Date().toISOString() },
  ]))
  const [apiKey, setApiKeyState] = useState(() => load('sdi_apikey', ''))

  const setApiKey = useCallback((k) => {
    setApiKeyState(k); save('sdi_apikey', k)
  }, [])

  const addDoc = useCallback((doc) => {
    setDocs(prev => {
      const next = [doc, ...prev]
      save('sdi_docs', next.map(d => ({ ...d, fileData: undefined }))) // ne pas stocker le binaire
      return next
    })
  }, [])

  const updateDoc = useCallback((id, patch) => {
    setDocs(prev => {
      const next = prev.map(d => d.id === id ? { ...d, ...patch } : d)
      save('sdi_docs', next.map(d => ({ ...d, fileData: undefined })))
      return next
    })
  }, [])

  const deleteDoc = useCallback((id) => {
    setDocs(prev => {
      const next = prev.filter(d => d.id !== id)
      save('sdi_docs', next)
      return next
    })
  }, [])

  const addFolder = useCallback((folder) => {
    setFolders(prev => {
      const next = [...prev, folder]
      save('sdi_folders', next)
      return next
    })
  }, [])

  const deleteFolder = useCallback((id) => {
    setFolders(prev => {
      const next = prev.filter(f => f.id !== id)
      save('sdi_folders', next)
      return next
    })
  }, [])

  return (
    <StoreCtx.Provider value={{ docs, folders, apiKey, setApiKey, addDoc, updateDoc, deleteDoc, addFolder, deleteFolder }}>
      {children}
    </StoreCtx.Provider>
  )
}

export const useStore = () => useContext(StoreCtx)
