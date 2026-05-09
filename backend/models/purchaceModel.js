const Datastore = require("nedb");
const path = require("path");

// ✅ Save DB file to the real (writable) file system
const dbPath = path.join(process.cwd(), "purchases.db");

const purchasesDB = new Datastore({ filename: dbPath, autoload: true });

module.exports = purchasesDB;
