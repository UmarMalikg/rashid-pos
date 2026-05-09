const fs = require("fs");
const path = require("path");
const customersDB = require("../models/customerModel");

// Add or update company
exports.getCustomers = (req, res) => {
  customersDB
    .find({})
    .sort({ customerName: 1 }) // Sort descending (latest first)
    .exec((err, docs) => {
      if (err)
        return res.status(500).json({ error: "Failed to retrive customers." });
      res.json(docs);
    });
};
