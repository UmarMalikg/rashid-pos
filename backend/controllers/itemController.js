const itemsDB = require("../models/itemModel");

//Add new item
exports.addItem = (req, res) => {
  const { itemCode, name, price, quantity } = req.body;

  if (!itemCode) {
    return res
      .status(400)
      .json({ error: "Cannot add the item without the item code" });
  }

  if (typeof price !== "number" || price <= 0) {
    return res
      .status(400)
      .json({ error: "Price must be a number greater than 0" });
  }

  // Check if item already exists
  itemsDB.findOne({ itemCode }, (err, existingItem) => {
    if (err) {
      return res.status(500).json({ error: "Failed to check existing item." });
    }

    const totalQuantity =
      typeof quantity === "number" && quantity >= 0 ? quantity : 0;

    if (existingItem) {
      return res.status(409).json({
        error: "Already have an item with that code",
        item: existingItem,
        totalQuantity: totalQuantity + existingItem.quantity,
      });
    }

    const item = {
      itemCode,
      name: name || "",
      price,
      quantity: totalQuantity,
      createdAt: new Date(),
    };

    itemsDB.insert(item, (err, newDoc) => {
      if (err) {
        return res.status(500).json({ error: "Failed to add item." });
      }
      res.status(201).json(newDoc);
    });
  });
};

exports.getItems = (req, res) => {
  itemsDB
    .find({})
    .sort({ createdAt: -1 }) // Sort descending (latest first)
    .exec((err, docs) => {
      if (err)
        return res.status(500).json({ error: "Failed to retrieve items." });
      res.json(docs);
    });
};

exports.getItem = (req, res) => {
  const { itemCode, name } = req.query;

  let query = null;

  // 🔥 PRIORITY: itemCode
  if (itemCode && typeof itemCode === "string" && itemCode.trim() !== "") {
    query = { itemCode: itemCode.trim() };
  }
  // Fallback: name
  else if (name && typeof name === "string" && name.trim() !== "") {
    query = { name: name.trim() };
  }
  // Dono hi nahi hain
  else {
    return res.status(400).json({
      error: "itemCode or name query parameter is required",
    });
  }

  itemsDB.findOne(query, (err, doc) => {
    if (err) {
      return res.status(500).json({
        error: "Failed to retrieve item",
      });
    }

    if (!doc) {
      return res.status(404).json({
        error: "Item not found",
      });
    }

    res.status(200).json(doc);
  });
};

exports.updateItem = (req, res) => {
  const { itemCode } = req.params;
  const updateData = req.body;

  itemsDB.update({ itemCode }, { $set: updateData }, {}, (err, numReplaced) => {
    if (err) return res.status(500).json({ error: "Failed to update item." });
    if (numReplaced === 0)
      return res.status(404).json({ error: "Item not found." });
    res.json({ message: "Item updated successfully." });
  });
};

exports.deleteItem = (req, res) => {
  const { itemCode } = req.params;
  itemsDB.remove({ itemCode }, {}, (err, numRemoved) => {
    if (err) return res.status(500).json({ error: "Failed to delete item." });
    if (numRemoved === 0)
      return res.status(404).json({ error: "Item not found." });
    res.json({ message: "Item deleted successfully." });
  });
};
