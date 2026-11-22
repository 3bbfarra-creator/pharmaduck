/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("game_progress");

  const existing = collection.fields.getByName("monsters_defeated_total");
  if (existing) {
    if (existing.type === "number") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("monsters_defeated_total"); // exists with wrong type, remove first
  }

  collection.fields.add(new NumberField({
    name: "monsters_defeated_total",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("game_progress");
    collection.fields.removeByName("monsters_defeated_total");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})