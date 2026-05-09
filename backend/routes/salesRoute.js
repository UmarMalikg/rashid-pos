const express = require("express");
const router = express.Router();
const salesController = require("../controllers/salesControlles"); // adjust path as needed

router.route("/").post(salesController.addSale).get(salesController.getSales);

router.delete("/:id", salesController.deleteSale);

module.exports = router;
