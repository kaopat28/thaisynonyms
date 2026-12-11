const mysql = require("mysql2");
const { connect } = require("node:http2");

const data = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "senior",
    charset: "utf8mb4"
});

data.connect(err => {
    if (err) {
        console.error("MySQL connection failed:", err.code);
        return;
    }

    console.log("Connected to MySQL");
});

module.exports = data ;
