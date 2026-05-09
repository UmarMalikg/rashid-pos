const Datastore = require("nedb");
const path = require("path");

// ✅ Save DB outside snapshot
const dbPath = path.join(process.cwd(), "items.db");

const itemsDB = new Datastore({ filename: dbPath, autoload: true });

module.exports = itemsDB;
