const express = require("express");
const router = express.Router();

const itemController = require("../controllers/itemController");

router.route("/").post(itemController.addItem).get(itemController.getItems);
router.get("/item", itemController.getItem);

router
  .route("/:itemCode")
  .put(itemController.updateItem)
  .delete(itemController.deleteItem);

module.exports = router;
