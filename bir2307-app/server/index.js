const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
  host: "127.0.0.1", // 🔹 mas stable kaysa localhost
  user: "root",
  password: "", // default XAMPP
  database: "bir2307",
  port: 3306, // siguraduhin tama port (default 3306)
});

db.connect((err) => {
  if (err) {
    console.error("❌ DB connection failed:", err.message);
    return;
  }
  console.log("✅ MySQL connected");
});

app.get("/positions", (req, res) => {
  db.query("SELECT * FROM positions", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

app.post("/positions", (req, res) => {
  const { field_name, pos_left, pos_top, field_value } = req.body;
  const sql = `
    INSERT INTO positions (field_name, pos_left, pos_top, field_value)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      pos_left = VALUES(pos_left),
      pos_top = VALUES(pos_top),
      field_value = VALUES(field_value)
  `;
  db.query(sql, [field_name, pos_left, pos_top, field_value], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ success: true });
  });
});

app.listen(5000, "0.0.0.0", () => {
  console.log("✅ API running at http://127.0.0.1:5000");
});
