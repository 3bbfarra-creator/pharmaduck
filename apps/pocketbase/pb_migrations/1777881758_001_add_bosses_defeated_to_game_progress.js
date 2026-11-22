/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("game_progress");

  const existing = collection.fields.getByName("bosses_defeated");
  if (existing) {
    if (existing.type === "json") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("bosses_defeated"); // exists with wrong type, remove first
  }

  collection.fields.add(new JSONField({
    name: "bosses_defeated",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("game_progress");
    collection.fields.removeByName("bosses_defeated");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})