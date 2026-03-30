'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Media } from '@/payload-types'
import { toggleTodoStatus, batchUpdatePriority, deleteCompletedTodos } from './actions'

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

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all')
  const [loading, setLoading] = useState(true)

  const fetchTodos = useCallback(async () => {
    try {
      const response = await fetch('/api/todos?limit=100')
      const data = await response.json()
      setTodos(data.docs || [])
    } catch (error) {
      console.error('Failed to fetch todos:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTodos()
  }, [fetchTodos])

  const filteredTodos = todos.filter((todo) => {
    const matchesStatus =
      filter === 'all' ||
      (filter === 'active' && !todo.completed) ||
      (filter === 'completed' && todo.completed)

    const matchesPriority = priorityFilter === 'all' || todo.priority === priorityFilter

    return matchesStatus && matchesPriority
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredTodos.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredTodos.map((t) => t.id))
    }
  }

  const handleToggleStatus = async (id: string) => {
    await toggleTodoStatus(id)
    fetchTodos()
  }

  const handleBatchUpdatePriority = async (priority: 'low' | 'medium' | 'high') => {
    if (selectedIds.length === 0) return
    await batchUpdatePriority(selectedIds, priority)
    setSelectedIds([])
    fetchTodos()
  }

  const handleDeleteCompleted = async () => {
    await deleteCompletedTodos()
    fetchTodos()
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Todos</h1>
        <Link
          href="/todo-create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Create New Todo
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex gap-2">
          {(['all', 'active', 'completed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <span className="text-sm text-gray-600">Priority:</span>
          {(['all', 'low', 'medium', 'high'] as const).map((priority) => (
            <button
              key={priority}
              onClick={() => setPriorityFilter(priority)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                priorityFilter === priority
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {priority.charAt(0).toUpperCase() + priority.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Batch Actions */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-wrap gap-4 items-center">
          <span className="text-sm text-blue-800 font-medium">
            {selectedIds.length} item(s) selected
          </span>
          <div className="flex gap-2">
            <span className="text-sm text-gray-600">Set priority:</span>
            {(['low', 'medium', 'high'] as const).map((priority) => (
              <button
                key={priority}
                onClick={() => handleBatchUpdatePriority(priority)}
                className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(priority)} hover:opacity-80`}
              >
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={() => setSelectedIds([])}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Delete Completed Button */}
      {todos.some((t) => t.completed) && (
        <div className="flex justify-end">
          <button
            onClick={handleDeleteCompleted}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Delete all completed
          </button>
        </div>
      )}

      {/* Todo List */}
      <div className="space-y-4">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No todos found. Create a new todo to get started!
          </div>
        ) : (
          <>
            {/* Select All */}
            <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-lg">
              <input
                type="checkbox"
                checked={selectedIds.length === filteredTodos.length && filteredTodos.length > 0}
                onChange={toggleSelectAll}
                className="h-4 w-4 text-blue-600 rounded"
              />
              <span className="text-sm text-gray-600">Select all</span>
            </div>

            {filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className={`bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow ${
                  selectedIds.includes(todo.id) ? 'ring-2 ring-blue-500' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(todo.id)}
                    onChange={() => toggleSelect(todo.id)}
                    className="h-4 w-4 text-blue-600 rounded mt-1"
                  />

                  <button
                    onClick={() => handleToggleStatus(todo.id)}
                    className={`mt-1 flex-shrink-0 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      todo.completed
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-blue-500'
                    }`}
                  >
                    {todo.completed && (
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </button>

                  {todo.media && (
                    <div className="flex-shrink-0">
                      <Image
                        src={todo.media.url!}
                        alt={todo.media.alt || todo.title}
                        width={80}
                        height={80}
                        className="rounded-lg object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <Link
                        href={`/todos/${todo.id}`}
                        className={`text-lg font-medium hover:underline ${
                          todo.completed ? 'text-gray-400 line-through' : 'text-gray-900'
                        }`}
                      >
                        {todo.title}
                      </Link>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(todo.priority)}`}
                      >
                        {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
                      </span>
                    </div>
                    {todo.description && (
                      <p
                        className={`mt-1 text-sm ${todo.completed ? 'text-gray-400' : 'text-gray-600'}`}
                      >
                        {todo.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-gray-400">
                      Created: {new Date(todo.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
