import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import Layout from './components/Layout'
import { ProgressProvider } from './store/progress'
import HomePage from './pages/Home'
import JourneyPage from './pages/Journey'
import StepPage from './pages/StepPage'
import LabPage from './pages/Lab'
import TeamPage from './pages/Team'
import ProgressPage from './pages/Progress'
import RubricPage from './pages/Rubric'
import HelpPage from './pages/Help'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="journey" element={<JourneyPage />} />
            <Route path="journey/:id" element={<StepPage />} />
            <Route path="lab" element={<LabPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="rubric" element={<RubricPage />} />
            <Route path="help" element={<HelpPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  </StrictMode>,
)
