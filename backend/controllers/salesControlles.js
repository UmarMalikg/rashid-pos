const salesDB = require("../models/saleModel");
const itemsDB = require("../models/itemModel");
const customersDB = require("../models/customerModel");

exports.addSale = (req, res) => {
  const { customerName, customerPhone, items } = req.body;

  if (!items || items.length <= 0) {
    return res.status(400).json({ error: "Items cannot be empty" });
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const newSale = {
    customerName,
    customerPhone,
    items,
    totalAmount,
    createdAt: new Date(),
  };

  let validationErrors = [];
  let completedChecks = 0;

  items.forEach((item) => {
    const { itemCode, quantity } = item;

    itemsDB.findOne({ itemCode }, (err, existingItem) => {
      completedChecks++;

      if (err) {
        validationErrors.push({
          itemCode,
          error: `Error finding item: ${err.message}`,
        });
      } else if (!existingItem) {
        validationErrors.push({
          itemCode,
          error: "Item with specified code not found",
        });
      } else if (existingItem.quantity < quantity) {
        validationErrors.push({
          itemCode,
          error: `Insufficient stock. Available: ${existingItem.quantity}, ${quantity}`,
        });
      }

      if (completedChecks === items.length) {
        if (validationErrors.length > 0) {
          return res.status(400).json({
            error: "Validation failed for one or more items",
            details: validationErrors,
          });
        }

        salesDB.insert(newSale, (err, insertedSale) => {
          if (err) {
            return res
              .status(500)
              .json({ error: "Failed to add sale to database." });
          }

          let updateErrors = [];
          let updatesDone = 0;

          items.forEach((item) => {
            const { itemCode, quantity } = item;

            itemsDB.update(
              { itemCode },
              { $inc: { quantity: -quantity } },
              {},
              (err) => {
                updatesDone++;
                if (err) {
                  updateErrors.push({
                    itemCode,
                    error: `Failed to update quantity: ${err.message}`,
                  });
                }

                if (updatesDone === items.length) {
                  if (updateErrors.length > 0) {
                    return res.status(207).json({
                      warning: "Sale recorded, but some stock updates failed",
                      sale: insertedSale,
                      errors: updateErrors,
                    });
                  }

                  return res.status(201).json(insertedSale);
                }
              }
            );
          });
        });
      }
    });
  });

  // Only add customer if name is valid
  if (customerName && customerName.trim() !== "") {
    // Check if customer already exists
    customersDB.findOne({ customerName: customerName.trim() }, (err, doc) => {
      if (err) {
        console.error("Error checking existing customer:", err);
        return;
      }

      if (!doc) {
        // Customer does not exist, insert new
        const newCustomer = {
          customerName: customerName.trim(),
          customerPhone: customerPhone?.trim() || "",
        };

        customersDB.insert(newCustomer, (err, insertedDoc) => {
          if (err) {
            console.error("Error inserting new customer:", err);
          } else {
            console.log("New customer added:", insertedDoc);
          }
        });
      } else {
        console.log("Customer already exists:", doc.customerName);
      }
    });
  } else {
    console.log("Invalid customer name, cannot add.");
  }
};

exports.getSales = (req, res) => {
  salesDB
    .find({})
    .sort({ createdAt: -1 })
    .exec((err, docs) => {
      if (err)
        return res.status(500).json({ error: "Failed to retrieve sales." });
      res.json(docs);
    });
};

exports.deleteSale = (req, res) => {
  const { id } = req.params;

  salesDB.findOne({ _id: id }, (err, sale) => {
    if (err) {
      return res.status(500).json({ error: "Failed to retrieve sale." });
    }

    if (!sale) {
      return res.status(404).json({ error: "Sale not found." });
    }

    // If there are no items, just delete the sale
    if (!sale.items || sale.items.length === 0) {
      return deleteSaleRecord();
    }

    let itemsToUpdate = sale.items.length;
    let errorOccurred = false;

    sale.items.forEach((item) => {
      const { itemCode, quantity } = item;

      itemsDB.findOne({ itemCode }, (err, existingItem) => {
        if (err || !existingItem) {
          errorOccurred = true;
          console.error(
            `Error finding item ${itemCode}:`,
            err || "Item not found"
          );
          return checkAndMaybeDelete();
        }

        const newQuantity = existingItem.quantity + quantity;

        itemsDB.update(
          { itemCode },
          { $set: { quantity: newQuantity } },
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
          return res
            .status(500)
            .json({ error: "Some items failed to update. Sale not deleted." });
        } else {
          deleteSaleRecord();
        }
      }
    }

    function deleteSaleRecord() {
      salesDB.remove({ _id: id }, {}, (err, numRemoved) => {
        if (err) {
          return res.status(500).json({ error: "Failed to delete sale." });
        }

        if (numRemoved === 0) {
          return res
            .status(404)
            .json({ error: "Sale not found during deletion." });
        }

        return res.json({
          message: "Sale deleted successfully and inventory updated.",
        });
      });
    }
  });
};
