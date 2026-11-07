import { Route, Routes } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route
        index
        element={
          <main className="mx-auto max-w-3xl p-8">
            <h1 className="text-3xl font-bold text-slate-900">Football Matches</h1>
            <p className="mt-2 text-slate-600">
              Базовий каркас застосунку готовий. Сторінки додаються наступним кроком.
            </p>
          </main>
        }
      />
    </Routes>
  )
}

export default App
