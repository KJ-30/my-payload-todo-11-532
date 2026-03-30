'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { toggleTodoStatus, batchUpdatePriority, deleteCompletedTodos } from './actions'
import type { Todo, Media } from '@/payload-types'

interface TodoListClientProps {
  todos: Todo[]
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

export function TodoListClient({ todos }: TodoListClientProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedIds.length === todos.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(todos.map((t) => String(t.id)))
    }
  }

  const handleBatchUpdatePriority = async (priority: 'low' | 'medium' | 'high') => {
    if (selectedIds.length === 0) return
    setIsLoading(true)
    await batchUpdatePriority(selectedIds, priority)
    setSelectedIds([])
    setIsLoading(false)
    window.location.reload()
  }

  const handleDeleteCompleted = async () => {
    setIsLoading(true)
    await deleteCompletedTodos()
    setIsLoading(false)
    window.location.reload()
  }

  const handleToggleStatus = async (id: string) => {
    setIsLoading(true)
    await toggleTodoStatus(id)
    setIsLoading(false)
    window.location.reload()
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-lg shadow p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSelectAll}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            {selectedIds.length === todos.length ? 'Deselect All' : 'Select All'}
          </button>
          <span className="text-sm text-gray-600">
            {selectedIds.length} selected
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {selectedIds.length > 0 && (
            <>
              <span className="text-sm text-gray-600 mr-2">Set Priority:</span>
              <button
                onClick={() => handleBatchUpdatePriority('low')}
                disabled={isLoading}
                className="px-3 py-1.5 text-sm font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200 disabled:opacity-50 transition-colors"
              >
                Low
              </button>
              <button
                onClick={() => handleBatchUpdatePriority('medium')}
                disabled={isLoading}
                className="px-3 py-1.5 text-sm font-medium text-yellow-700 bg-yellow-100 rounded-md hover:bg-yellow-200 disabled:opacity-50 transition-colors"
              >
                Medium
              </button>
              <button
                onClick={() => handleBatchUpdatePriority('high')}
                disabled={isLoading}
                className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 disabled:opacity-50 transition-colors"
              >
                High
              </button>
            </>
          )}
          <div className="w-px h-6 bg-gray-300 mx-2" />
          <button
            onClick={handleDeleteCompleted}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            Delete Completed
          </button>
          <Link
            href="/todo-create"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create Todo
          </Link>
        </div>
      </div>

      {/* Todo List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {todos.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No todos yet. Create your first todo!
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className={`p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors ${
                  todo.completed ? 'opacity-60' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(String(todo.id))}
                  onChange={() => handleToggleSelect(String(todo.id))}
                  className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />

                <button
                  onClick={() => handleToggleStatus(String(todo.id))}
                  disabled={isLoading}
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    todo.completed
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300 hover:border-green-400'
                  }`}
                >
                  {todo.completed && (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>

                {todo.media ? (
                  <div className="flex-shrink-0 w-16 h-16 relative rounded-lg overflow-hidden">
                    <Image
                      src={(todo.media as Media).url || ''}
                      alt={(todo.media as Media).alt || todo.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-xs">
                    No Image
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/todos/${todo.id}`}
                    className="block group"
                  >
                    <h3
                      className={`text-lg font-medium truncate group-hover:text-blue-600 transition-colors ${
                        todo.completed ? 'line-through text-gray-400' : 'text-gray-900'
                      }`}
                    >
                      {todo.title}
                    </h3>
                    {todo.description && (
                      <p className="text-sm text-gray-500 truncate mt-0.5">
                        {todo.description}
                      </p>
                    )}
                  </Link>
                </div>

                <span
                  className={`flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    priorityColors[(todo.priority as 'low' | 'medium' | 'high') || 'medium']
                  }`}
                >
                  {priorityLabels[(todo.priority as 'low' | 'medium' | 'high') || 'medium']}
                </span>

                <Link
                  href={`/todos/${todo.id}`}
                  className="flex-shrink-0 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
