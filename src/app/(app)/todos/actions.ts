'use server'

import payloadConfig from '@/payload.config'
import { getPayload } from 'payload'
import { revalidatePath } from 'next/cache'

export async function toggleTodoStatus(todoId: string) {
  const payload = await getPayload({ config: payloadConfig })
  
  const todo = await payload.findByID({
    collection: 'todos',
    id: todoId,
  })

  await payload.update({
    collection: 'todos',
    id: todoId,
    data: {
      completed: !todo.completed,
      updatedAt: new Date(),
    },
  })

  revalidatePath('/todos')
  revalidatePath('/')
}

export async function batchUpdatePriority(todoIds: string[], priority: 'low' | 'medium' | 'high') {
  const payload = await getPayload({ config: payloadConfig })

  for (const todoId of todoIds) {
    await payload.update({
      collection: 'todos',
      id: todoId,
      data: {
        priority,
        updatedAt: new Date(),
      },
    })
  }

  revalidatePath('/todos')
  revalidatePath('/')
}

export async function deleteCompletedTodos() {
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
  revalidatePath('/')
}
