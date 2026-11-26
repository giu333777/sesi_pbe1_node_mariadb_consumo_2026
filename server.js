const express = require("express");
const cors = require("cors");
const routes = require("./src/routes");
const db = require("./src/db");

const app = express();
const porta = 3000;

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ mensagem: "Backend de Consumo de Energia respondendo!" });
});

app.use(routes);

app.use((req, res) => {
    res.status(404).json({ erro: "Rota não encontrada." });
});

app.use((erro, req, res, next) => {
    console.error(erro);
    res.status(500).json({ erro: "Erro interno do servidor." });
});

db.connect((erro) => {
    if (erro) {
        console.error("Erro ao conectar ao MariaDB:", erro.message);
        console.error("Confira se o MySQL está iniciado no XAMPP e se o banco foi criado.");
        process.exit(1);
    }

    console.log("Conectado ao MariaDB!");

    app.listen(porta, () => {
        console.log(`Servidor respondendo em: http://localhost:${porta}`);
    });
});