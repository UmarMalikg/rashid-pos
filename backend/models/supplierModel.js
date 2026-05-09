const Datastore = require("nedb");
const path = require("path");

// ✅ Save DB outside snapshot
const dbPath = path.join(process.cwd(), "suppliers.db");

const suppliersDB = new Datastore({ filename: dbPath, autoload: true });

module.exports = suppliersDB;
