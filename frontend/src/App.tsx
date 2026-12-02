import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import Layout from './components/Layout'
import SymptomChecker from './pages/SymptomChecker'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<SymptomChecker />} />

          <Route
            path="results"
            element={
              <h1 className="text-2xl font-semibold">
                Prediction results
              </h1>
            }
          />

          <Route
            path="saved"
            element={
              <h1 className="text-2xl font-semibold">
                Saved results
              </h1>
            }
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
