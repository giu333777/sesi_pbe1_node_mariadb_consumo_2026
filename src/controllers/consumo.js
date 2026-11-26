const db = require("../db");

const statusValidos = ["Baixo", "Normal", "Elevado"];

function validarDados(dados) {
    const {
        usuarioId,
        local,
        equipamento,
        consumoKwh,
        mesReferencia,
        status
    } = dados;

    if (!usuarioId || !local || !equipamento ||
        consumoKwh === undefined || !mesReferencia) {
        return "Preencha usuarioId, local, equipamento, consumoKwh e mesReferencia.";
    }

    if (isNaN(Number(consumoKwh)) || Number(consumoKwh) < 0) {
        return "consumoKwh deve ser um número maior ou igual a zero.";
    }

    if (status && !statusValidos.includes(status)) {
        return "O status deve ser Baixo, Normal ou Elevado.";
    }

    return null;
}

const listar = (req, res) => {
    const sql = `
        SELECT c.id, c.usuarioId, u.nome AS usuario, c.local,
               c.equipamento, c.consumoKwh, c.mesReferencia, c.status
        FROM consumo c
        INNER JOIN usuario u ON c.usuarioId = u.id
        ORDER BY c.id
    `;

    db.query(sql, (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: erro.message });

        res.json(resultado);
    });
};

const buscarPorId = (req, res) => {
    const sql = "SELECT * FROM consumo WHERE id = ?";

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: erro.message });

        if (resultado.length === 0) {
            return res.status(404).json({
                erro: "Consumo não encontrado."
            });
        }

        res.json(resultado[0]);
    });
};

const cadastrar = (req, res) => {
    const erroValidacao = validarDados(req.body);

    if (erroValidacao) {
        return res.status(400).json({ erro: erroValidacao });
    }

    const {
        usuarioId,
        local,
        equipamento,
        consumoKwh,
        mesReferencia,
        status
    } = req.body;

    const sql = `
        INSERT INTO consumo
        (usuarioId, local, equipamento, consumoKwh, mesReferencia, status)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
        usuarioId,
        local,
        equipamento,
        Number(consumoKwh),
        mesReferencia,
        status || "Baixo"
    ], (erro, resultado) => {
        if (erro) {
            if (erro.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(400).json({
                    erro: "O usuarioId informado não existe."
                });
            }

            return res.status(500).json({ erro: erro.message });
        }

        res.status(201).json({
            mensagem: "Consumo cadastrado com sucesso.",
            id: resultado.insertId
        });
    });
};

const atualizar = (req, res) => {
    const erroValidacao = validarDados(req.body);

    if (erroValidacao) {
        return res.status(400).json({ erro: erroValidacao });
    }

    const {
        usuarioId,
        local,
        equipamento,
        consumoKwh,
        mesReferencia,
        status
    } = req.body;

    const sql = `
        UPDATE consumo
        SET usuarioId = ?, local = ?, equipamento = ?,
            consumoKwh = ?, mesReferencia = ?, status = ?
        WHERE id = ?
    `;

    db.query(sql, [
        usuarioId,
        local,
        equipamento,
        Number(consumoKwh),
        mesReferencia,
        status || "Baixo",
        req.params.id
    ], (erro, resultado) => {
        if (erro) {
            if (erro.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(400).json({
                    erro: "O usuarioId informado não existe."
                });
            }

            return res.status(500).json({ erro: erro.message });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Consumo não encontrado."
            });
        }

        res.json({ mensagem: "Consumo atualizado com sucesso." });
    });
};

const excluir = (req, res) => {
    const sql = "DELETE FROM consumo WHERE id = ?";

    db.query(sql, [req.params.id], (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: erro.message });

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: "Consumo não encontrado."
            });
        }

        res.json({ mensagem: "Consumo excluído com sucesso." });
    });
};

const resumo = (req, res) => {
    const sql = `
        SELECT
            COUNT(*) AS quantidadeRegistros,
            COALESCE(ROUND(AVG(consumoKwh), 2), 0) AS mediaConsumoKwh
        FROM consumo
    `;

    db.query(sql, (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: erro.message });

        res.json(resultado[0]);
    });
};

module.exports = {
    listar,
    buscarPorId,
    cadastrar,
    atualizar,
    excluir,
    resumo
};