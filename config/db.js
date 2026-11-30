var mysql = require("mysql");

var pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    connectionLimit: 10
});

pool.getConnection((err, connection) => {
    if (err) {
        console.error("Error connecting to the database: ", err);
    }
    else{
        console.log("Connected to the database");
    }
})


module.exports = pool;