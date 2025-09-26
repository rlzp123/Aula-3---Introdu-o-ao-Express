// Define a classe principal da aplicação para a página inicial.
class MoveisApp {
    // O construtor é chamado quando uma nova instância da classe é criada.
    constructor() {
        // Encontra o elemento no HTML que vai conter a lista de categorias.
        this.categoriasContainer = document.getElementById('lista-categorias');
        // Chama o método init() para iniciar a aplicação.
        this.init();
    }

    // Método de inicialização da aplicação.
    async init() {
        try {
            // Tenta buscar as categorias da API.
            const categorias = await this.fetchCategorias();
            // Se a busca for bem-sucedida, renderiza as categorias na página.
            this.renderCategorias(categorias);
        } catch (error) {
            // Se ocorrer um erro, exibe uma mensagem no console e na página.
            console.error('Erro ao inicializar a aplicação:', error);
            this.categoriasContainer.innerHTML = '<p>Erro ao carregar categorias.</p>';
        }
    }

    // Método assíncrono para buscar as categorias dos produtos na API
    async fetchCategorias() {
        // Faz uma requisição GET para a API de produtos
        const response = await fetch('/api/produtos?limit=1000');
        
        if (!response.ok) {
            throw new Error('Erro ao buscar produtos');
        }

        const result = await response.json();

        // Extrai as categorias dos produtos sem duplicatas
        const categorias = [...new Set(result.data.map(p => p.categoria))];

        return categorias;
    }

    // Método para renderizar as categorias na página HTML
    renderCategorias(categorias) {
        this.categoriasContainer.innerHTML = categorias.map(categoria => `
            <a href="produtos.html?categoria=${categoria}" class="category-card">
                <h3>${categoria}</h3>      
            </a>
        `).join('');
    }
}

// Cria uma nova instância da classe MoveisApp
new MoveisApp();