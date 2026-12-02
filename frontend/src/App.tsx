import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import Layout from './components/Layout'
import SymptomChecker from './pages/SymptomChecker'
import Results from './pages/Results'
import SavedResults from './pages/SavedResults'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<SymptomChecker />} />

          <Route
            path="results"
            element={<Results />}
          />

          <Route
            path="saved"
            element={<SavedResults />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
