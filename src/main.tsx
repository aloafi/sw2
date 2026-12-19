import { lazy, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import Layout from './components/Layout'
import { ProgressProvider } from './store/progress'
import HomePage from './pages/Home'
const JourneyPage = lazy(() => import('./pages/Journey'))
const StepPage = lazy(() => import('./pages/StepPage'))
const LabPage = lazy(() => import('./pages/Lab'))
const TeamPage = lazy(() => import('./pages/Team'))
const ProgressPage = lazy(() => import('./pages/Progress'))
const RubricPage = lazy(() => import('./pages/Rubric'))
const HelpPage = lazy(() => import('./pages/Help'))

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
