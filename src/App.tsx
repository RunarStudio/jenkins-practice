import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ProgressProvider } from './context/ProgressContext'
import { CasesPage } from './pages/CasesPage'
import { HomePage } from './pages/HomePage'
import { ModulePage } from './pages/ModulePage'

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="modulo/:slug" element={<ModulePage />} />
            <Route path="rompe-y-arregla/:caseId?" element={<CasesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  )
}
