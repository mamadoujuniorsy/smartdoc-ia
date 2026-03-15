import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { StoreProvider } from './context/Store'
import Layout from './components/Layout'
import { Search } from './pages/Search'
import Explorer from './pages/Explorer'
import DocumentView from './pages/DocumentView'
import Upload from './pages/Upload'
import AIAssistant from './pages/AIAssistant'
import Stats from './pages/Stats'

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/explorer" replace />} />
            <Route path="explorer" element={<Explorer />} />
            <Route path="explorer/:folderId" element={<Explorer />} />
            <Route path="document/:id" element={<DocumentView />} />
            <Route path="upload" element={<Upload />} />
            <Route path="search" element={<Search />} />
            <Route path="ai" element={<AIAssistant />} />
            <Route path="stats" element={<Stats />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}
