
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve NEXUS frontend
app.use(express.static(path.join(__dirname, "..")));

// Backend test route
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        application: "NEXUS Business Management System",
        message: "Backend is running successfully."
    });
});

// Start server
app.listen(PORT, () => {
    console.log("NEXUS BUSINESS MANAGEMENT SYSTEM");
    console.log("Server running at http://localhost:3000");
});
