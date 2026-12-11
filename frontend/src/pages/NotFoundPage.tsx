import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui/EmptyState'

export function NotFoundPage() {
  return (
    <EmptyState
      title="404 — сторінку не знайдено"
      description="Перевірте адресу або поверніться на головну."
      action={
        <Link
          to="/"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          На головну
        </Link>
      }
    />
  )
}
