import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field } from '../components/ui/Field'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import type { UserRole } from '../types/api'

export function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('fan')
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('Реєстрація буде підключена до API на наступному етапі.')
  }

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <h1 className="text-2xl font-bold text-slate-900">Реєстрація</h1>
        <p className="mt-2 text-sm text-slate-600">Створіть акаунт, щоб брати участь у турнірах.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <Field label="Email" htmlFor="email">
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="coach@example.com"
            />
          </Field>

          <Field label="Пароль" htmlFor="password">
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Мінімум 6 символів"
            />
          </Field>

          <Field label="Роль" htmlFor="role">
            <Select id="role" value={role} onChange={(event) => setRole(event.target.value as UserRole)}>
              <option value="fan">Уболівальник</option>
              <option value="coach">Тренер</option>
            </Select>
          </Field>

          <Button type="submit" className="w-full">
            Зареєструватися
          </Button>
        </form>

        {message ? (
          <p className="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">{message}</p>
        ) : null}

        <p className="mt-6 text-center text-sm text-slate-600">
          Уже маєте акаунт?{' '}
          <Link className="font-medium text-blue-600 hover:underline" to="/login">
            Увійти
          </Link>
        </p>
      </Card>
    </div>
  )
}
