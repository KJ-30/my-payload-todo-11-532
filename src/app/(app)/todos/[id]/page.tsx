import config from '@/payload.config'
import { getPayload } from 'payload'
import Image from 'next/image'
import Link from 'next/link'
import { Media } from '@/payload-types'
import { toggleTodoStatus } from '../actions'

type Props = {
  params: Promise<{ id: string }> | { id: string }
}

export default async function TodoDetailPage({ params }: Props) {
  const resolvedParams = await params
  const todoId = resolvedParams.id

  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const todo = await payload.findByID({
    collection: 'todos',
    id: parseInt(todoId),
  })

  const priorityColors: Record<string, string> = {
    low: 'bg-green-500',
    medium: 'bg-yellow-500',
    high: 'bg-red-500',
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/todos" className="text-blue-400 hover:text-blue-300 w-fit">
        &larr; Back to todos
      </Link>

      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-3xl font-bold">{todo.title}</h1>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              priorityColors[todo.priority || 'medium']
            }`}
          >
            {todo.priority || 'medium'}
          </span>
        </div>

        {todo.description && (
          <p className="text-gray-300 mb-4 text-lg">{todo.description}</p>
        )}

        <div className="flex items-center gap-4 mb-4">
          <span
            className={`px-3 py-1 rounded-full text-sm ${
              todo.completed ? 'bg-green-600' : 'bg-gray-600'
            }`}
          >
            {todo.completed ? 'Completed' : 'Not Completed'}
          </span>
        </div>

        <div className="text-gray-400 text-sm mb-4">
          <p>Created: {new Date(todo.createdAt).toLocaleString()}</p>
          <p>Updated: {new Date(todo.updatedAt).toLocaleString()}</p>
        </div>

        {todo.media && (
          <div className="mt-4">
            <p className="text-gray-400 mb-2">Media:</p>
            <div className="relative w-64 h-64">
              <Image
                src={(todo.media as Media).url!}
                alt={(todo.media as Media).alt ?? ''}
                fill
                className="object-cover rounded-lg"
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-4">
          <form
            action={async () => {
              'use server'
              await toggleTodoStatus(todoId)
            }}
          >
            <button
              type="submit"
              className={`px-4 py-2 rounded-lg font-medium ${
                todo.completed
                  ? 'bg-yellow-600 hover:bg-yellow-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {todo.completed ? 'Mark as Incomplete' : 'Mark as Complete'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
