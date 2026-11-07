import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          index
          element={
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Football Matches</h1>
              <p className="mt-2 text-slate-600">
                Базовий каркас застосунку готовий. Сторінки додаються наступним кроком.
              </p>
            </div>
          }
        />
      </Route>
    </Routes>
  )
}

export default App
