const Datastore = require("nedb");
const path = require("path");

// ✅ Save DB outside snapshot
const dbPath = path.join(process.cwd(), "customers.db");

const customersDB = new Datastore({ filename: dbPath, autoload: true });

module.exports = customersDB;
