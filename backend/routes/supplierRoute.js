const express = require("express");
const router = express.Router();

const supplierController = require("../controllers/supplierController");

router.route("/").get(supplierController.getSuppliers);

module.exports = router;
