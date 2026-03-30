import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { TodoListClient } from './TodoListClient'

export default async function TodosPage() {
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const { user } = await payload.auth({ headers })

  const todos = await payload.find({
    collection: 'todos',
    limit: 100,
    sort: '-createdAt',
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Todos</h2>
          {user?.email && <p className="text-sm text-gray-500 mt-1">Logged in as {user.email}</p>}
        </div>
      </div>
      <TodoListClient todos={todos.docs} />
    </div>
  )
}
