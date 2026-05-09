const purchasesDB = require("../models/purchaceModel");
const itemsDB = require("../models/itemModel");
const suppliersDb = require("../models/supplierModel");

exports.addPurchase = (req, res) => {
  const { supplierName, supplierPhone, items } = req.body;

  if (!items || items.length <= 0) {
    return res.status(400).json({ error: "Items cannot be empty" });
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const newPurchase = {
    supplierName,
    supplierPhone,
    items,
    totalAmount,
    createdAt: new Date(),
  };

  purchasesDB.insert(newPurchase, (err, insertedPurchase) => {
    if (err) {
      return res.status(500).json({ error: "Failed to add purchase." });
    }

    items.forEach((item) => {
      const { itemCode } = item;

      itemsDB.findOne({ itemCode }, (err, existingItem) => {
        if (err) {
          console.error(`Error finding item with code ${itemCode}:`, err);
          return;
        }

        if (!existingItem) {
          const newItem = {
            ...item,
            price: parseFloat((item.price * 1.1).toFixed(2)),
          };

          itemsDB.insert(newItem, (err) => {
            if (err) {
              console.error(
                `Error inserting new item with code ${itemCode}:`,
                err
              );
            } else {
              console.log(`Inserted new item: ${itemCode}`);
            }
          });
        } else {
          const newQuantity = existingItem.quantity + item.quantity;

          itemsDB.update(
            { itemCode },
            { $set: { quantity: newQuantity } },
            {},
            (err) => {
              if (err) {
                console.error(
                  `Error updating item with code ${itemCode}:`,
                  err
                );
              } else {
                console.log(`Updated item quantity: ${itemCode}`);
              }
            }
          );
        }
      });
    });

    res.status(201).json(insertedPurchase);
  });

  // Only add Supplier if name is valid
  if (supplierName && supplierName.trim() !== "") {
    // Check if Supplier already exists
    suppliersDb.findOne({ supplierName: supplierName.trim() }, (err, doc) => {
      if (err) {
        console.error("Error checking existing Supplier:", err);
        return;
      }

      if (!doc) {
        // Supplier does not exist, insert new
        const newSupplier = {
          supplierName: supplierName.trim(),
          supplierPhone: supplierPhone?.trim() || "",
        };

        suppliersDb.insert(newSupplier, (err, insertedDoc) => {
          if (err) {
            console.error("Error inserting new Supplier:", err);
          } else {
            console.log("New Supplier added:", insertedDoc);
          }
        });
      } else {
        console.log("Supplier already exists:", doc.SupplierName);
      }
    });
  } else {
    console.log("Invalid Supplier name, cannot add.");
  }
};

exports.getPurchases = (req, res) => {
  purchasesDB
    .find({})
    .sort({ createdAt: -1 })
    .exec((err, docs) => {
      if (err)
        return res.status(500).json({ error: "Failed to retrieve purchases." });
      res.json(docs);
    });
};

exports.deletePurchase = (req, res) => {
  const { id } = req.params;

  purchasesDB.findOne({ _id: id }, (err, purchase) => {
    if (err) {
      return res.status(500).json({ error: "Failed to retrieve purchase." });
    }

    if (!purchase) {
      return res.status(404).json({ error: "Purchase not found." });
    }

    // Track how many items need to be processed
    let itemsToUpdate = purchase.items.length;
    let errorOccurred = false;

    if (itemsToUpdate === 0) {
      // No items to update, proceed with deletion
      return deletePurchaseRecord();
    }

    purchase.items.forEach((item) => {
      const { itemCode, quantity } = item;

      itemsDB.findOne({ itemCode }, (err, existingItem) => {
        if (err || !existingItem) {
          errorOccurred = true;
          console.error(
            `Error finding item ${itemCode}:`,
            err || "Item not found"
          );
          return checkAndMaybeDelete(); // Continue processing others
        }

        const newQuantity = existingItem.quantity - quantity;
        const safeQuantity = newQuantity < 0 ? 0 : newQuantity;

        itemsDB.update(
          { itemCode },
          { $set: { quantity: safeQuantity } },
          {},
          (err) => {
            if (err) {
              errorOccurred = true;
              console.error(`Error updating item ${itemCode}:`, err);
            }
            checkAndMaybeDelete();
          }
        );
      });
    });

    function checkAndMaybeDelete() {
      itemsToUpdate--;
      if (itemsToUpdate === 0) {
        if (errorOccurred) {
          return res.status(500).json({
            error: "Some items failed to update. Purchase not deleted.",
          });
        } else {
          deletePurchaseRecord();
        }
      }
    }

    function deletePurchaseRecord() {
      purchasesDB.remove({ _id: id }, {}, (err, numRemoved) => {
        if (err) {
          return res.status(500).json({ error: "Failed to delete purchase." });
        }

        if (numRemoved === 0) {
          return res
            .status(404)
            .json({ error: "Purchase not found during deletion." });
        }

        return res.json({
          message: "Purchase deleted successfully and inventory updated.",
        });
      });
    }
  });
};
