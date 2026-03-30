import Link from 'next/link'
import Image from 'next/image'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { toggleTodoStatus } from '../actions'
import type { Media } from '@/payload-types'

interface TodoPageProps {
  params: Promise<{ id: string }>
}

const priorityColors = {
  low: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-red-100 text-red-800 border-red-200',
}

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export default async function TodoPage({ params }: TodoPageProps) {
  const { id } = await params
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })

  const todo = await payload.findByID({
    collection: 'todos',
    id,
  })

  const priority = (todo.priority as 'low' | 'medium' | 'high') || 'medium'

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/todos"
        className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-6"
      >
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to todos
      </Link>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h1 className={`text-3xl font-bold ${todo.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                  {todo.title}
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium border ${priorityColors[priority]}`}
                >
                  {priorityLabels[priority]} Priority
                </span>
              </div>
              <p className="text-sm text-gray-500">
                Created: {new Date(todo.createdAt).toLocaleString()}
              </p>
              {todo.updatedAt !== todo.createdAt && (
                <p className="text-sm text-gray-500">
                  Updated: {new Date(todo.updatedAt).toLocaleString()}
                </p>
              )}
            </div>

            <form action={toggleTodoStatus.bind(null, id)}>
              <button
                type="submit"
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  todo.completed
                    ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                }`}
              >
                {todo.completed ? 'Mark as Incomplete' : 'Mark as Complete'}
              </button>
            </form>
          </div>

          {todo.description && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
                Description
              </h2>
              <p className="text-gray-600 whitespace-pre-wrap">{todo.description}</p>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">
              Status
            </h2>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  todo.completed
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {todo.completed ? (
                  <>
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Completed
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    In Progress
                  </>
                )}
              </span>
            </div>
          </div>

          {todo.media && (
            <div>
              <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                Attached Image
              </h2>
              <div className="relative w-full max-w-lg h-64 rounded-lg overflow-hidden">
                <Image
                  src={(todo.media as Media).url || ''}
                  alt={(todo.media as Media).alt || todo.title}
                  fill
                  className="object-cover"
                />
              </div>
              {(todo.media as Media).alt && (
                <p className="text-sm text-gray-500 mt-2">
                  Alt text: {(todo.media as Media).alt}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
