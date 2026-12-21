
import './style.css';

// STOCKAGE LOCAL
const STORAGE_KEY = 'barManagerProducts';

const defaultProducts = [
  { id: 1, name: 'Flag', category: 'Bières', price: 0, bottlesPerCase: 0 },
  { id: 2, name: 'Gazelle', category: 'Bières', price: 0, bottlesPerCase: 0 },
  { id: 3, name: 'Castel', category: 'Bières', price: 0, bottlesPerCase: 0 },
  { id: 4, name: 'Heineken', category: 'Bières', price: 0, bottlesPerCase: 0 },
  { id: 5, name: '33 Export', category: 'Bières', price: 0, bottlesPerCase: 0 },
  { id: 6, name: 'Vin rouge', category: 'Vins', price: 0, bottlesPerCase: 0 },
  { id: 7, name: 'Vin blanc', category: 'Vins', price: 0, bottlesPerCase: 0 },
  { id: 8, name: 'Vin rosé', category: 'Vins', price: 0, bottlesPerCase: 0 },
  { id: 9, name: 'Coca-Cola', category: 'Boissons gazeuses', price: 0, bottlesPerCase: 0 },
  { id: 10, name: 'Fanta', category: 'Boissons gazeuses', price: 0, bottlesPerCase: 0 },
  { id: 11, name: 'Sprite', category: 'Boissons gazeuses', price: 0, bottlesPerCase: 0 },
  { id: 12, name: 'Schweppes', category: 'Boissons gazeuses', price: 0, bottlesPerCase: 0 },
  { id: 13, name: 'Vimto', category: 'Boissons gazeuses', price: 0, bottlesPerCase: 0 }
];

let products;

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  products = saved ? JSON.parse(saved) : defaultProducts;
  if (!Array.isArray(products)) products = defaultProducts;
} catch {
  products = defaultProducts;
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

if (!localStorage.getItem(STORAGE_KEY)) {
  saveProducts();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

let currentPage = 'dashboard';

const app = document.querySelector('#app');

function formatMoney(value) {
  return Number(value || 0).toLocaleString('fr-FR') + ' FCFA';
}

function render() {
  app.innerHTML = `
    <div class="app-container">

      <header class="app-header">
        <div class="brand">
          <span class="brand-icon">🍺</span>
          <div>
            <h1>BAR MANAGER</h1>
            <p>GESTION DE VOTRE BAR</p>
          </div>
        </div>
      </header>

      <nav class="main-nav">
        <button data-page="dashboard"
          class="${currentPage === 'dashboard' ? 'active' : ''}">
          Tableau de bord
        </button>
        <button data-page="products"
          class="${currentPage === 'products' ? 'active' : ''}">
          Produits
        </button>
      </nav>

      <main class="dashboard">

        ${currentPage === 'dashboard' ? dashboardPage() : productsPage()}

      </main>

      <footer>BAR MANAGER © 2026</footer>
    </div>
  `;

  attachEvents();
}

function dashboardPage() {
  return `
    <section class="welcome">
      <p>TABLEAU DE BORD</p>
      <h2>Bienvenue au bar</h2>
      <span>Votre activité en un coup d'œil.</span>
    </section>

    <section class="stats">
      <div class="stat-card">
        <span>Ventes du jour</span>
        <strong>0 FCFA</strong>
      </div>

      <div class="stat-card">
        <span>Bouteilles vendues</span>
        <strong>0</strong>
      </div>

      <div class="stat-card">
        <span>Produits enregistrés</span>
        <strong>${products.length}</strong>
      </div>

      <div class="stat-card">
        <span>Crédits clients</span>
        <strong>0 FCFA</strong>
      </div>
    </section>

    <section class="quick-actions">
      <h2>Gestion du bar</h2>
      <div class="action-grid">
        <button data-page="products">🍻 Mes produits</button>
        <button disabled>🛒 Vente rapide</button>
        <button disabled>📦 Inventaire</button>
        <button disabled>📊 Rapports</button>
      </div>
    </section>
  `;
}

function productsPage() {
  const categories = ['Bières', 'Vins', 'Boissons gazeuses'];

  return `
    <section class="welcome">
      <p>GESTION COMMERCIALE</p>
      <h2>Catalogue des boissons</h2>
      <span>${products.length} produit(s) enregistré(s)</span>
    </section>

    <section class="product-form">
      <h2>＋ Ajouter une boisson</h2>

      <form id="product-form">

        <label>Nom du produit</label>
        <input
          type="text"
          name="name"
          placeholder="Ex. Flag"
          required
        >

        <label>Catégorie</label>
        <select name="category" required>
          ${categories.map(category => `
            <option value="${category}">${category}</option>
          `).join('')}
        </select>

        <label>Prix de vente (FCFA)</label>
        <input
          type="number"
          name="price"
          min="0"
          step="1"
          placeholder="Ex. 1000"
          required
        >

        <label>Nombre de bouteilles par caisse</label>
        <input
          type="number"
          name="bottlesPerCase"
          min="1"
          step="1"
          placeholder="Ex. 24"
          required
        >

        <button type="submit" class="primary-btn">
          Enregistrer le produit
        </button>

      </form>
    </section>

    <section class="product-list">
      <h2>Mes boissons</h2>

      ${categories.map(category => {
        const list = products.filter(p => p.category === category);

        return `
          <div class="category-block">
            <h3>${escapeHTML(category)}</h3>

            ${list.length ? list.map(product => `
              <div class="product-card">
                <div>
                  <strong>${escapeHTML(product.name)}</strong>
                  <p>
                    ${product.price > 0
                      ? formatMoney(product.price)
                      : 'Prix à définir'}
                  </p>
                  <small>
                    ${product.bottlesPerCase > 0
                      ? product.bottlesPerCase + ' bouteilles / caisse'
                      : 'Contenu de caisse à définir'}
                  </small>
                </div>

                <button
                  class="delete-btn"
                  data-delete="${product.id}">
                  Supprimer
                </button>
              </div>
            `).join('') : `
              <p class="empty-message">Aucun produit dans cette catégorie.</p>
            `}
          </div>
        `;
      }).join('')}

    </section>
  `;
}

function attachEvents() {
  document.querySelectorAll('[data-page]').forEach(button => {
    button.addEventListener('click', () => {
      currentPage = button.dataset.page;
      render();
    });
  });

  const form = document.querySelector('#product-form');

  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(form);

      const product = {
        id: Date.now(),
        name: String(data.get('name')).trim(),
        category: data.get('category'),
        price: Number(data.get('price')),
        bottlesPerCase: Number(data.get('bottlesPerCase'))
      };

      if (
        !product.name ||
        !Number.isFinite(product.price) ||
        product.price < 0 ||
        !Number.isInteger(product.bottlesPerCase) ||
        product.bottlesPerCase < 1
      ) {
        alert('Veuillez vérifier les informations du produit.');
        return;
      }

      const exists = products.some(
        p => p.name.toLowerCase() === product.name.toLowerCase()
      );

      if (exists) {
        alert('Ce produit existe déjà.');
        return;
      }

      products.push(product);
      saveProducts();

      alert('Produit enregistré avec succès !');
      render();
    });
  }

  document.querySelectorAll('[data-delete]').forEach(button => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.delete);
      const product = products.find(p => p.id === id);

      if (!product) return;

      if (confirm('Supprimer ' + product.name + ' du catalogue ?')) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        render();
      }
    });
  });
}

render();
