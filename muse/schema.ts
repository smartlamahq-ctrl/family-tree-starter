// Drizzle schema for this space.
//
// One row holds the whole saved tree object that the Smart Lama page
// hands to window.TreeStore.save(object). No row means no saved edits:
// the page then shows the tree embedded in it from the user's export.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const treeStore = sqliteTable("tree_store", {
  id: integer("id").primaryKey(),
  data: text("data").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
