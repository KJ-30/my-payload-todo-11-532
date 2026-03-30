import config from '@/payload.config'
import { getPayload } from 'payload'
import TodoList from './TodoList'

export const metadata = {
  title: 'All Todos',
  description: 'Manage your todos with priority and batch operations',
}

export default async function TodosPage() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const todos = await payload.find({
    collection: 'todos',
    limit: 100,
    sort: '-createdAt',
  })

  const todosData = todos.docs.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    completed: t.completed,
    priority: t.priority,
    media: t.media,
    createdAt: t.createdAt,
  }))

  return <TodoList todos={todosData} />
}
