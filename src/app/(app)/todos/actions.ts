'use server'

import payloadConfig from '@/payload.config'
import { getPayload } from 'payload'
import { revalidatePath } from 'next/cache'

export async function toggleTodoStatus(todoId: string): Promise<void> {
  const payload = await getPayload({ config: payloadConfig })

  const todo = await payload.findByID({
    collection: 'todos',
    id: parseInt(todoId),
  })

  await payload.update({
    collection: 'todos',
    id: parseInt(todoId),
    data: {
      completed: !todo.completed,
      updatedAt: new Date().toISOString(),
    },
  })

  revalidatePath('/todos')
  revalidatePath(`/todos/${todoId}`)
}

export async function batchUpdatePriority(
  todoIds: string[],
  priority: 'low' | 'medium' | 'high',
): Promise<void> {
  const payload = await getPayload({ config: payloadConfig })

  for (const todoId of todoIds) {
    await payload.update({
      collection: 'todos',
      id: parseInt(todoId),
      data: {
        priority,
        updatedAt: new Date().toISOString(),
      },
    })
  }

  revalidatePath('/todos')
}

export async function deleteCompletedTodos(): Promise<void> {
  const payload = await getPayload({ config: payloadConfig })

  const completedTodos = await payload.find({
    collection: 'todos',
    where: {
      completed: {
        equals: true,
      },
    },
    limit: 1000,
  })

  for (const todo of completedTodos.docs) {
    await payload.delete({
      collection: 'todos',
      id: todo.id,
    })
  }

  revalidatePath('/todos')
}
