'use server'

import payloadConfig from '@/payload.config'
import { getPayload } from 'payload'
import { revalidatePath } from 'next/cache'

export async function toggleTodoStatus(todoId: string): Promise<void> {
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
    },
  })
  
  revalidatePath('/todos')
  revalidatePath(`/todos/${todoId}`)
}

export async function batchUpdatePriority(
  todoIds: string[],
  priority: 'low' | 'medium' | 'high'
): Promise<void> {
  const payload = await getPayload({ config: payloadConfig })
  
  await Promise.all(
    todoIds.map((id) =>
      payload.update({
        collection: 'todos',
        id,
        data: {
          priority,
        },
      })
    )
  )
  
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
  
  await Promise.all(
    completedTodos.docs.map((todo) =>
      payload.delete({
        collection: 'todos',
        id: todo.id,
      })
    )
  )
  
  revalidatePath('/todos')
}
