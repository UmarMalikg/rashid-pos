const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3001;

// Use a safe, writable uploads path
const uploadDir = path.join(process.cwd(), "uploads");

// Ensure the uploads directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Routes
const customerRoutes = require("./routes/customersRoute");
const supplierRoutes = require("./routes/supplierRoute");
const itemRoutes = require("./routes/itemRoute");
const salesRoutes = require("./routes/salesRoute");
const purchasesRoutes = require("./routes/purchasesRoute");
const companyRoutes = require("./routes/companyRoute");

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploads statically
app.use("/uploads", express.static(uploadDir));

// Connect routes
app.use("/customers", customerRoutes);
app.use("/suppliers", supplierRoutes);
app.use("/items", itemRoutes);
app.use("/sales", salesRoutes);
app.use("/purchases", purchasesRoutes);
app.use("/company", companyRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);

  // Keep the app alive inside the .exe
  setInterval(() => {}, 1000);
});
