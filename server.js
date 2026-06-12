const express = require('express')
const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const app = express()

app.use(express.json())
app.use(express.static('public'))
app.use('/views', express.static('views'))

app.use(express.json())

// ====================================
// BANCO DE DADOS
// ====================================

const db = new sqlite3.Database('estoque.db', (err) => {
    if (err) {
        console.error(err.message)
    } else {
        console.log('Banco conectado.')
    }
})

// ====================================
// CRIAR TABELA
// ====================================

db.run(`
CREATE TABLE IF NOT EXISTS produtos(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL
)
`)

db.run(`
CREATE TABLE IF NOT EXISTS usuarios(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL
)
`)

// ====================================
// ROTA INICIAL
// ====================================

app.get('/', (req, res) => {
    res.json({
        mensagem: 'API de Estoque funcionando'
    })
})

// ====================================
// GET TODOS
// ====================================

app.get('/api/produtos', (req, res) => {

    db.all(
        'SELECT * FROM produtos',
        [],
        (err, produtos) => {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            res.status(200).json(produtos)
        }
    )

})

// ====================================
// GET POR ID
// ====================================

app.get('/api/produtos/:id', (req, res) => {

    const id = req.params.id

    db.get(
        'SELECT * FROM produtos WHERE id = ?',
        [id],
        (err, produto) => {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            if (!produto) {
                return res.status(404).json({
                    erro: 'Produto não encontrado'
                })
            }

            res.json(produto)
        }
    )

})

// ====================================
// CREATE
// ====================================

app.post('/api/produtos', (req, res) => {

    const { nome, preco } = req.body

    if (!nome) {
        return res.status(400).json({
            erro: 'Nome obrigatório'
        })
    }

    if (preco == null || preco < 0) {
        return res.status(400).json({
            erro: 'Preço inválido'
        })
    }

    db.run(
        'INSERT INTO produtos(nome, preco) VALUES (?, ?)',
        [nome, preco],
        function (err) {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            res.status(201).json({
                mensagem: 'Produto cadastrado',
                id: this.lastID
            })
        }
    )

})

// ====================================
// UPDATE
// ====================================

app.put('/api/produtos/:id', (req, res) => {

    const id = req.params.id

    const { nome, preco } = req.body

    if (!nome) {
        return res.status(400).json({
            erro: 'Nome obrigatório'
        })
    }

    if (preco == null || preco < 0) {
        return res.status(400).json({
            erro: 'Preço inválido'
        })
    }

    db.run(
        'UPDATE produtos SET nome = ?, preco = ? WHERE id = ?',
        [nome, preco, id],
        function (err) {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    erro: 'Produto não encontrado'
                })
            }

            res.json({
                mensagem: 'Produto atualizado'
            })
        }
    )

})

// ====================================
// DELETE
// ====================================

app.delete('/api/produtos/:id', (req, res) => {

    const id = req.params.id

    db.run(
        'DELETE FROM produtos WHERE id = ?',
        [id],
        function (err) {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    erro: 'Produto não encontrado'
                })
            }

            res.json({
                mensagem: 'Produto removido'
            })
        }
    )

})

// ====================================
// SERVIDOR
// ====================================

const PORT = 3000

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`)
})

app.post('/api/usuarios', (req, res) => {
    const { usuario, senha } = req.body

    if (!usuario || !senha) {
        return res.status(400).json({ erro: 'Usuário e senha obrigatórios' })
    }

    db.run(
        'INSERT INTO usuarios(usuario, senha) VALUES (?, ?)',
        [usuario, senha],
        function (err) {
            if (err) {
                return res.status(500).json({ erro: 'Usuário já existe ou erro interno' })
            }

            res.status(201).json({
                mensagem: 'Usuário criado com sucesso'
            })
        }
    )
})

app.post('/api/login', (req, res) => {
    const { usuario, senha } = req.body

    if (!usuario || !senha) {
        return res.status(400).json({ erro: 'Dados inválidos' })
    }

    db.get(
        'SELECT * FROM usuarios WHERE usuario = ? AND senha = ?',
        [usuario, senha],
        (err, user) => {

            if (err) {
                return res.status(500).json({ erro: err.message })
            }

            if (!user) {
                return res.status(401).json({ erro: 'Login inválido' })
            }

            res.json({
                mensagem: 'Login realizado com sucesso'
            })
        }
    )
})