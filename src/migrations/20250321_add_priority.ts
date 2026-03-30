import { Migration } from 'payload'

export const migration: Migration = {
  up: async ({ payload }) => {
    const todos = await payload.find({
      collection: 'todos',
      limit: 1000,
    })

    for (const todo of todos.docs) {
      if (!todo.priority) {
        await payload.update({
          collection: 'todos',
          id: todo.id,
          data: {
            priority: 'medium',
          },
        })
      }
    }
  },
  down: async ({ payload }) => {
    const todos = await payload.find({
      collection: 'todos',
      limit: 1000,
    })

    for (const todo of todos.docs) {
      await payload.update({
        collection: 'todos',
        id: todo.id,
        data: {
          priority: undefined,
        },
      })
    }
  },
}
