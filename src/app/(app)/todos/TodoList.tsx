'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { toggleTodoStatus, batchUpdatePriority, deleteCompletedTodos } from './actions'

type Media = {
  url?: string | null
}

type Todo = {
  id: number
  title: string
  description?: string | null
  completed?: boolean | null
  priority?: string | null
  media?: number | Media | null
  createdAt: string
}

type Props = {
  todos: Todo[]
}

const priorityColors: Record<string, string> = {
  low: 'bg-green-500',
  medium: 'bg-yellow-500',
  high: 'bg-red-500',
}

export default function TodoList({ todos }: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [isPending, startTransition] = useTransition()

  const completedTodos = todos.filter((t) => t.completed)
  const allSelected = selectedIds.size === todos.length && todos.length > 0

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(todos.map((t) => t.id)))
    }
  }

  const toggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const handleBatchPriority = () => {
    if (selectedIds.size > 0) {
      startTransition(async () => {
        await batchUpdatePriority(
          Array.from(selectedIds).map(String),
          priority,
        )
        setSelectedIds(new Set())
      })
    }
  }

  const handleDeleteCompleted = () => {
    startTransition(async () => {
      await deleteCompletedTodos()
    })
  }

  const handleToggleStatus = (todoId: string) => {
    startTransition(async () => {
      await toggleTodoStatus(todoId)
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Todo List</h1>
        <Link
          href="/todo-create"
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-medium"
        >
          Create Todo
        </Link>
      </div>

      {todos.length > 0 && (
        <div className="flex flex-wrap gap-4 items-center bg-gray-800 p-4 rounded-lg border border-gray-700">
          <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded border-gray-600 bg-gray-700"
            />
            Select All
          </label>

          <div className="flex gap-2 items-center">
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="bg-gray-700 border border-gray-600 rounded px-3 py-1.5 text-sm"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button
              onClick={handleBatchPriority}
              disabled={isPending || selectedIds.size === 0}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 rounded text-sm font-medium"
            >
              Set Priority ({selectedIds.size})
            </button>
          </div>

          {completedTodos.length > 0 && (
            <button
              onClick={handleDeleteCompleted}
              disabled={isPending}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 px-3 py-1.5 rounded text-sm font-medium"
            >
              Delete Completed ({completedTodos.length})
            </button>
          )}
        </div>
      )}

      {todos.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-xl">No todos yet</p>
          <p className="mt-2">Create your first todo to get started!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {todos.map((todo) => (
            <div
              key={todo.id}
              className={`bg-gray-800 rounded-lg border overflow-hidden hover:border-gray-600 transition-colors ${
                selectedIds.has(todo.id) ? 'border-blue-500' : 'border-gray-700'
              }`}
            >
              <div className="flex">
                <label className="flex items-center px-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(todo.id)}
                    onChange={() => toggleSelect(todo.id)}
                    className="w-4 h-4 rounded border-gray-600 bg-gray-700"
                  />
                </label>

                {todo.media ? (
                  <div className="w-24 h-24 flex-shrink-0 relative">
                    <Image
                      src={(todo.media as Media)?.url || ''}
                      alt={todo.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-24 h-24 flex-shrink-0 bg-gray-700 flex items-center justify-center">
                    <span className="text-gray-500 text-sm">No image</span>
                  </div>
                )}

                <Link href={`/todos/${todo.id}`} className="flex-1 p-4 block">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2
                        className={`text-xl font-semibold ${
                          todo.completed ? 'line-through text-gray-500' : ''
                        }`}
                      >
                        {todo.title}
                      </h2>
                      {todo.description && (
                        <p className="text-gray-400 mt-1 line-clamp-2">
                          {todo.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          priorityColors[todo.priority || 'medium']
                        }`}
                      >
                        {todo.priority || 'medium'}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          todo.completed ? 'bg-green-600' : 'bg-gray-600'
                        }`}
                      >
                        {todo.completed ? 'Done' : 'Pending'}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-500 text-sm mt-2">
                    {new Date(todo.createdAt).toLocaleDateString()}
                  </p>
                </Link>

                <div className="flex items-center pr-4">
                  <button
                    onClick={() => handleToggleStatus(String(todo.id))}
                    disabled={isPending}
                    className={`p-2 rounded-lg disabled:opacity-50 ${
                      todo.completed
                        ? 'bg-yellow-600 hover:bg-yellow-700'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                    title={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
                  >
                    {todo.completed ? '↩️' : '✓'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
