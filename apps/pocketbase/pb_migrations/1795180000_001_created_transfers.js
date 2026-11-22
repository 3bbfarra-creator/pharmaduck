/// <reference path="../pb_data/types.d.ts" />
// «نقل تقدمي» (2026-11-20): short codes that carry a student's game progress from one device to another for 30 minutes.
// Nobody can list, read or change it from the site: only the pd-transfer hook (pb_hooks/pd-transfer.pb.js) touches it.
migrate((app) => {
  const collection = new Collection({
    "name": "transfers",
    "type": "base",
    "system": false,
    "listRule": null,
    "viewRule": null,
    "createRule": null,
    "updateRule": null,
    "deleteRule": null,
    "fields": [
      { "name": "code", "type": "text", "required": true, "min": 6, "max": 6, "pattern": "^[A-Z0-9]+$", "presentable": false, "hidden": false, "system": false },
      { "name": "data", "type": "text", "required": true, "min": 0, "max": 60000, "presentable": false, "hidden": false, "system": false },
      { "name": "created", "type": "autodate", "onCreate": true, "onUpdate": false, "presentable": false, "hidden": false, "system": false }
    ],
    "indexes": ["CREATE UNIQUE INDEX `idx_transfers_code` ON `transfers` (`code`)"]
  });
  try {
    return app.save(collection);
  } catch (e) {
    if (String(e.message || e).includes("must be unique")) { console.log("transfers already exists, skipping"); return; }
    throw e;
  }
}, (app) => {
  try { return app.delete(app.findCollectionByNameOrId("transfers")); } catch (e) { console.log("transfers not found, skipping revert"); }
});
