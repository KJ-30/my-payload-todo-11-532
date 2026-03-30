import React from 'react'
import Link from 'next/link'

export const metadata = {
  title: 'Todo App',
  description: 'Manage your todos with priority and batch operations',
}

export default function TodosLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <nav className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/todos" className="text-xl font-bold text-white hover:text-blue-400">
            Todo App
          </Link>
          <div className="flex gap-4">
            <Link href="/todos" className="text-gray-300 hover:text-white">
              All Todos
            </Link>
            <Link href="/todo-create" className="text-gray-300 hover:text-white">
              Create Todo
            </Link>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  )
}
