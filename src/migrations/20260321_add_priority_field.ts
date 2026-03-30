import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-sqlite'

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  await payload.db.drizzle.run(`
    ALTER TABLE todos ADD COLUMN priority TEXT DEFAULT 'medium';
  `)
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  await payload.db.drizzle.run(`
    ALTER TABLE todos DROP COLUMN priority;
  `)
}
