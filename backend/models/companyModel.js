const path = require("path");
const Datastore = require("nedb");

const dbPath = path.join(process.cwd(), "company.db");

const companyDB = new Datastore({ filename: dbPath, autoload: true });

module.exports = companyDB;
