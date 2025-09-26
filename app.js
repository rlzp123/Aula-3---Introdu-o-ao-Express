const express = require('express')
const app = express()
const port = 3000

// Middleware para servir arquivos estáticos e parsear JSON
app.use(express.static('public'))
app.use(express.json())

// "Banco de dados" em memória - móveis
let produtos = [
    {id: 1, nome: 'Sofá 3 lugares', categoria: 'Sofás', preco: 2500},
    {id: 2, nome: 'Mesa de jantar 6 cadeiras', categoria: 'Mesas', preco: 1800},
    {id: 3, nome: 'Cadeira de escritório ergonômica', categoria: 'Cadeiras', preco: 650},
    {id: 4, nome: 'Estante de madeira', categoria: 'Estantes', preco: 1200},
]
let proximoId = 5

// Rota principal
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html')
})

// API de Produtos - CRUD

// GET /api/produtos - Listar móveis com busca e paginação
app.get('/api/produtos', (req, res) => {
    const { categoria, nome, page = 1, limit = 10 } = req.query
    let resultado = [...produtos]

    if (categoria) {
        resultado = resultado.filter(p => p.categoria.toLowerCase() === categoria.toLowerCase())
    }

    if (nome) {
        resultado = resultado.filter(p => p.nome.toLowerCase().includes(nome.toLowerCase()))
    }

    const startIndex = (page - 1) * limit
    const endIndex = page * limit
    const paginatedResult = resultado.slice(startIndex, endIndex)

    res.json({
        total: resultado.length,
        page: parseInt(page),
        limit: parseInt(limit),
        data: paginatedResult
    })
})

// GET /api/produtos/:id - Obter um móvel por ID
app.get('/api/produtos/:id', (req, res) => {
    const produto = produtos.find(p => p.id === parseInt(req.params.id))
    if (!produto) {
        return res.status(404).json({ message: 'Móvel não encontrado' })
    }
    res.json(produto)
})

// POST /api/produtos - Criar um novo móvel
app.post('/api/produtos', (req, res) => {
    const { nome, categoria, preco } = req.body
    if (!nome || !categoria || preco === undefined) {
        return res.status(400).json({ message: 'Nome, categoria e preço são obrigatórios' })
    }
    const novoProduto = {
        id: proximoId++,
        nome,
        categoria,
        preco
    }
    produtos.push(novoProduto)
    res.status(201).json(novoProduto)
})

// PUT /api/produtos/:id - Atualizar um móvel
app.put('/api/produtos/:id', (req, res) => {
    const { id } = req.params
    const { nome, categoria, preco } = req.body
    const index = produtos.findIndex(p => p.id === parseInt(id))

    if (index === -1) {
        return res.status(404).json({ message: 'Móvel não encontrado' })
    }

    const produtoAtualizado = {
        id: parseInt(id),
        nome: nome || produtos[index].nome,
        categoria: categoria || produtos[index].categoria,
        preco: preco !== undefined ? preco : produtos[index].preco
    }

    produtos[index] = produtoAtualizado
    res.json(produtoAtualizado)
})

// DELETE /api/produtos/:id - Deletar um móvel
app.delete('/api/produtos/:id', (req, res) => {
    const { id } = req.params
    const index = produtos.findIndex(p => p.id === parseInt(id))
    if (index === -1) {
        return res.status(404).json({ message: 'Móvel não encontrado' })
    }
    produtos.splice(index, 1)
    res.status(204).send()
})

app.listen(port, () => {
    console.log(`Servidor de móveis rodando em http://localhost:${port}`);
})