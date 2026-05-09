const express = require("express");
const router = express.Router();
const purchasesController = require("../controllers/purchasesController"); // adjust the path accordingly

router
  .route("/")
  .post(purchasesController.addPurchase)
  .get(purchasesController.getPurchases);

router.delete("/:id", purchasesController.deletePurchase);

module.exports = router;
