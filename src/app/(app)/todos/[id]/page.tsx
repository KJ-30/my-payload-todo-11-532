'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Media } from '@/payload-types'
import { toggleTodoStatus } from '../actions'

type Todo = {
  id: string
  title: string
  description: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  media?: Media
  createdAt: string
  updatedAt: string
}

export default function TodoDetailPage() {
  const params = useParams()
  const todoId = params.id as string
  const [todo, setTodo] = useState<Todo | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchTodo = useCallback(async () => {
    try {
      const response = await fetch(`/api/todos/${todoId}`)
      const data = await response.json()
      setTodo(data)
    } catch (error) {
      console.error('Failed to fetch todo:', error)
    } finally {
      setLoading(false)
    }
  }, [todoId])

  useEffect(() => {
    fetchTodo()
  }, [fetchTodo])

  const handleToggleStatus = async () => {
    if (!todo) return
    await toggleTodoStatus(todo.id)
    fetchTodo()
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'low':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!todo) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Todo not found</p>
        <Link href="/todos" className="text-blue-600 hover:underline">
          Back to todos
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/todos"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to todos
      </Link>

      <div className="bg-white rounded-lg shadow-lg border p-8">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex-1">
            <h1
              className={`text-3xl font-bold ${todo.completed ? 'text-gray-400 line-through' : 'text-gray-900'}`}
            >
              {todo.title}
            </h1>
            <div className="flex items-center gap-3 mt-3">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(todo.priority)}`}
              >
                {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)} Priority
              </span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  todo.completed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}
              >
                {todo.completed ? 'Completed' : 'Active'}
              </span>
            </div>
          </div>

          <button
            onClick={handleToggleStatus}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              todo.completed
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            Mark as {todo.completed ? 'incomplete' : 'complete'}
          </button>
        </div>

        {todo.description && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
            <p className="text-gray-600 whitespace-pre-wrap">{todo.description}</p>
          </div>
        )}

        {todo.media && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Attachment</h2>
            <div className="relative rounded-lg overflow-hidden">
              <Image
                src={todo.media.url!}
                alt={todo.media.alt || todo.title}
                width={todo.media.width || 800}
                height={todo.media.height || 600}
                className="object-contain max-h-96 w-full"
              />
            </div>
          </div>
        )}

        <div className="border-t pt-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Created:</span>
              <p className="text-gray-900">{new Date(todo.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-500">Last updated:</span>
              <p className="text-gray-900">{new Date(todo.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
