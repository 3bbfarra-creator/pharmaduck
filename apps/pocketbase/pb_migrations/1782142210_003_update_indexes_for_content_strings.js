/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("content_strings");
  collection.indexes.push("CREATE UNIQUE INDEX idx_content_strings_key ON content_strings (key)");
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("content_strings");
  collection.indexes = collection.indexes.filter(idx => !idx.includes("idx_content_strings_key"));
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})