/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("global_views");

  const existing = collection.fields.getByName("folders_opened");
  if (existing) {
    if (existing.type === "number") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("folders_opened"); // exists with wrong type, remove first
  }

  collection.fields.add(new NumberField({
    name: "folders_opened",
    required: true,
    min: 0
  }));

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("global_views");
  collection.fields.removeByName("folders_opened");
  return app.save(collection);
})