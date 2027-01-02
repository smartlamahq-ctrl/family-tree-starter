// Actions for this artifact.
//
// The page is the finished Smart Lama family tree, bundled unchanged in
// the client with the user's exported family in its three blocks. These
// actions are only its storage: window.TreeStore in the page loads and
// saves the whole tree object here, so edits made in the tree are kept
// in this Space. save(null) deletes the saved object, which returns the
// page to the embedded export.

import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

// The saved object carries the pictures as data: addresses, so it is a
// few megabytes of JSON text. The limit leaves generous room to grow.
const MAX_DATA_CHARS = 32_000_000;
const ROW_ID = 1;

export const Actions = {
  loadTreeStore: defineAction({
    description:
      "Returns the saved family tree object as JSON text, or null when no edits have been saved in this Space yet.",
    request: z.object({}),
    response: z.object({ data: z.string().nullable() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.treeStore)
        .where(eq(schema.treeStore.id, ROW_ID))
        .limit(1);
      return { data: rows[0]?.data ?? null };
    },
  }),

  saveTreeStore: defineAction({
    description:
      "Stores the whole saved family tree object as JSON text, replacing the previous one; null deletes it and returns the tree to the embedded export.",
    request: z.object({ data: z.string().max(MAX_DATA_CHARS).nullable() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.data === null) {
        await db.delete(schema.treeStore).where(eq(schema.treeStore.id, ROW_ID));
      } else {
        // Keep the stored value honest JSON; a malformed object must not
        // replace good saved edits.
        JSON.parse(args.data);
        await db
          .insert(schema.treeStore)
          .values({ id: ROW_ID, data: args.data, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: schema.treeStore.id,
            set: { data: args.data, updatedAt: new Date() },
          });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
