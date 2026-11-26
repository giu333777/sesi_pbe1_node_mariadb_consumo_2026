const db = require("../db");

const listar = (req, res) => {
    const sql = "SELECT id, nome, email FROM usuario ORDER BY id";

    db.query(sql, (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: erro.message });
        res.json(resultado);
    });
};

const buscarPorId = (req, res) => {
    const sql = "SELECT id, nome, email FROM usuario WHERE id = ?";

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: erro.message });

        if (resultado.length === 0) {
            return res.status(404).json({ erro: "Usuário não encontrado." });
        }

        res.json(resultado[0]);
    });
};

const cadastrar = (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({
            erro: "Preencha nome, email e senha."
        });
    }

    const sql = "INSERT INTO usuario (nome, email, senha) VALUES (?, ?, PASSWORD(?))";

    db.query(sql, [nome, email, senha], (erro, resultado) => {
        if (erro) {
            if (erro.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    erro: "Este email já está cadastrado."
                });
            }

            return res.status(500).json({ erro: erro.message });
        }

        res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso.",
            id: resultado.insertId
        });
    });
};

const atualizar = (req, res) => {
    const { nome, email, senha } = req.body;

    if (!nome || !email) {
        return res.status(400).json({
            erro: "Preencha nome e email."
        });
    }

    let sql;
    let valores;

    if (senha) {
        sql = "UPDATE usuario SET nome = ?, email = ?, senha = PASSWORD(?) WHERE id = ?";
        valores = [nome, email, senha, req.params.id];
    } else {
        sql = "UPDATE usuario SET nome = ?, email = ? WHERE id = ?";
        valores = [nome, email, req.params.id];
    }

    db.query(sql, valores, (erro, resultado) => {
        if (erro) {
            if (erro.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    erro: "Este email já está cadastrado."
                });
            }

            return res.status(500).json({ erro: erro.message });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Usuário não encontrado."
            });
        }

        res.json({ mensagem: "Usuário atualizado com sucesso." });
    });
};

const excluir = (req, res) => {
    const sql = "DELETE FROM usuario WHERE id = ?";

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) {
            if (erro.code === "ER_ROW_IS_REFERENCED_2") {
                return res.status(409).json({
                    erro: "Não é possível excluir este usuário porque existem consumos vinculados."
                });
            }

            return res.status(500).json({ erro: erro.message });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Usuário não encontrado."
            });
        }

        res.json({ mensagem: "Usuário excluído com sucesso." });
    });
};

const login = (req, res) => {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({
            erro: "Informe email e senha."
        });
    }

    const sql = `
        SELECT id, nome, email
        FROM usuario
        WHERE email = ? AND senha = PASSWORD(?)
    `;

    db.query(sql, [email, senha], (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: erro.message });

        if (resultado.length === 0) {
            return res.status(401).json({
                erro: "Email ou senha incorretos."
            });
        }

        res.json({
            mensagem: "Login realizado com sucesso.",
            usuario: resultado[0]
        });
    });
};

module.exports = {
    listar,
    buscarPorId,
    cadastrar,
    atualizar,
    excluir,
    login
};