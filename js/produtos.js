// Define a classe que gerencia a página de móveis.
class MoveisPage {
    constructor() {
        // Mapeia os elementos do HTML para propriedades da classe.
        this.produtosList = document.getElementById('lista-produtos');
        this.categoriaFiltro = document.getElementById('categoria-filtro');
        
        // --- Formulário de Adicionar Móvel ---
        this.addForm = document.getElementById('add-produto-form');
        this.addNome = document.getElementById('add-nome');
        this.addCategoria = document.getElementById('add-categoria');
        this.addPreco = document.getElementById('add-preco');

        // --- Modal de Edição de Móvel ---
        this.editModal = document.getElementById('edit-modal');
        this.editForm = document.getElementById('edit-produto-form');
        this.editId = document.getElementById('edit-id');
        this.editNome = document.getElementById('edit-nome');
        this.editCategoria = document.getElementById('edit-categoria');
        this.editPreco = document.getElementById('edit-preco');
        this.closeButton = document.querySelector('.close-button');

        // Array para armazenar os móveis buscados da API.
        this.moveis = [];

        // Inicia a aplicação.
        this.init();
    }

    // Inicialização
    async init() {
        try {
            await this.fetchAndRenderMoveis();
            await this.populateFiltro();

            // Eventos
            this.categoriaFiltro.addEventListener('change', () => this.filtrarMoveis());
            this.addForm.addEventListener('submit', (e) => this.addMovel(e));
            this.editForm.addEventListener('submit', (e) => this.updateMovel(e));
            this.closeButton.addEventListener('click', () => this.closeEditModal());
            window.addEventListener('click', (e) => {
                if (e.target == this.editModal) {
                    this.closeEditModal();
                }
            });

        } catch (error) {
            console.error('Erro ao inicializar a página de móveis:', error);
            this.produtosList.innerHTML = '<p>Erro ao carregar móveis.</p>';
        }
    }

    // Busca móveis na API
    async fetchMoveis(categoria = 'todos') {
        let url = '/api/produtos';
        if (categoria !== 'todos') {
            url += `?categoria=${categoria}`;
        }
        const response = await fetch(url);
        if (!response.ok) throw new Error('Erro ao buscar móveis');
        const result = await response.json();
        return result.data;
    }

    // Busca e renderiza
    async fetchAndRenderMoveis(categoria = 'todos') {
        this.moveis = await this.fetchMoveis(categoria);
        this.renderMoveis(this.moveis);
    }

    // Renderiza lista
    renderMoveis(moveis) {
        this.produtosList.innerHTML = moveis.map(movel => `
            <div class="produto" data-id="${movel.id}">
                <h3>${movel.nome}</h3>
                <p>Categoria: ${movel.categoria}</p>
                <p>Preço: R$ ${movel.preco.toFixed(2)}</p>
                <button class="edit-btn">Editar</button>
                <button class="delete-btn">Deletar</button>
            </div>
        `).join('');

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.openEditModal(e));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.deleteMovel(e));
        });
    }

    // Preenche filtro de categorias
    async populateFiltro() {
        const response = await fetch('/api/produtos?limit=1000');
        const result = await response.json();
        const categorias = [...new Set(result.data.map(m => m.categoria))];
        
        this.categoriaFiltro.innerHTML = '<option value="todos">Todas</option>';
        categorias.forEach(categoria => {
            const option = document.createElement('option');
            option.value = categoria;
            option.textContent = categoria;
            this.categoriaFiltro.appendChild(option);
        });
    }

    // Filtra móveis
    filtrarMoveis() {
        const categoriaSelecionada = this.categoriaFiltro.value;
        this.fetchAndRenderMoveis(categoriaSelecionada);
    }

    // Adiciona móvel
    async addMovel(event) {
        event.preventDefault();
        const novoMovel = {
            nome: this.addNome.value,
            categoria: this.addCategoria.value,
            preco: parseFloat(this.addPreco.value)
        };

        const response = await fetch('/api/produtos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novoMovel),
        });

        if (response.ok) {
            this.addForm.reset();
            await this.fetchAndRenderMoveis();
            await this.populateFiltro();
        } else {
            alert('Erro ao adicionar móvel.');
        }
    }

    // Abre modal edição
    openEditModal(event) {
        const produtoDiv = event.target.closest('.produto');
        const movelId = produtoDiv.dataset.id;
        const movel = this.moveis.find(m => m.id == movelId);

        this.editId.value = movel.id;
        this.editNome.value = movel.nome;
        this.editCategoria.value = movel.categoria;
        this.editPreco.value = movel.preco;

        this.editModal.style.display = 'block';
    }

    // Fecha modal
    closeEditModal() {
        this.editModal.style.display = 'none';
    }

    // Atualiza móvel
    async updateMovel(event) {
        event.preventDefault();
        const id = this.editId.value;
        const movelAtualizado = {
            nome: this.editNome.value,
            categoria: this.editCategoria.value,
            preco: parseFloat(this.editPreco.value)
        };

        const response = await fetch(`/api/produtos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(movelAtualizado),
        });

        if (response.ok) {
            this.closeEditModal();
            await this.fetchAndRenderMoveis();
            await this.populateFiltro();
        } else {
            alert('Erro ao atualizar móvel.');
        }
    }

    // Deleta móvel
    async deleteMovel(event) {
        const produtoDiv = event.target.closest('.produto');
        const id = produtoDiv.dataset.id;

        if (confirm('Tem certeza que deseja deletar este móvel?')) {
            const response = await fetch(`/api/produtos/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                await this.fetchAndRenderMoveis();
                await this.populateFiltro();
            } else {
                alert('Erro ao deletar móvel.');
            }
        }
    }
}

// Inicia página de móveis
new MoveisPage();