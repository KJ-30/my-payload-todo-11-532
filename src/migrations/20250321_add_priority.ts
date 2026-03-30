import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-sqlite'

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  await payload.db.drizzle.run(
    `ALTER TABLE todos ADD COLUMN priority TEXT DEFAULT 'medium'`
  )
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  // SQLite doesn't support dropping columns directly
  // This would require recreating the table
  await payload.db.drizzle.run(
    `CREATE TABLE todos_new AS SELECT id, title, completed, description, media, created_at, updated_at FROM todos`
  )
  await payload.db.drizzle.run(`DROP TABLE todos`)
  await payload.db.drizzle.run(`ALTER TABLE todos_new RENAME TO todos`)
}
