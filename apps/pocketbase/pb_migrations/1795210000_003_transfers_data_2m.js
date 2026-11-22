/// <reference path="../pb_data/types.d.ts" />
// «نقل تقدمي» (fix 2, 2026-11-20): one code can carry up to 2 000 000 characters, so very big saves (1000+ texts) fit.
// The collection keeps ALL API rules locked; only pb_hooks/pd-transfer.pb.js reads or writes it.
migrate((app) => {
  const collection = app.findCollectionByNameOrId("transfers");
  collection.fields.getByName("data").max = 2000000;
  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("transfers");
  collection.fields.getByName("data").max = 1000000;
  return app.save(collection);
});
