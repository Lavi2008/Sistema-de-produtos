const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",              // seu usuário
    password: "root",          // sua senha
    database: "sistemaDeProdutos"    // seu banco
});

db.connect(err => {
    if(err) {
        console.error("Erro ao conectar no MySQL:", err);
        return;
    }
    console.log("Conectado no MySQL!")
});

module.exports = db;
