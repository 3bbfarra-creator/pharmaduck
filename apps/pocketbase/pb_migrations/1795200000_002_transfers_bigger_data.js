/// <reference path="../pb_data/types.d.ts" />
// «نقل تقدمي» (fix 2026-11-20): one code can carry up to 1 000 000 characters (was 60 000), so big saves like the texts of «أن تكون صيدلياً» fit.
// The collection keeps ALL API rules locked; only pb_hooks/pd-transfer.pb.js reads or writes it.
migrate((app) => {
  const collection = app.findCollectionByNameOrId("transfers");
  collection.fields.getByName("data").max = 1000000;
  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("transfers");
  collection.fields.getByName("data").max = 60000;
  return app.save(collection);
});
