
import './style.css';

// STOCKAGE LOCAL
const STORAGE_KEY = 'barManagerProducts';
const STOCK_KEY = 'barManagerStocks';
const MOVEMENTS_KEY = 'barManagerMovements';
const SALES_KEY = 'barManagerSales';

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

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

let products = loadData(STORAGE_KEY, defaultProducts);
if (!Array.isArray(products)) products = defaultProducts;

let stocks = loadData(STOCK_KEY, {});
if (!stocks || typeof stocks !== 'object' || Array.isArray(stocks)) {
  stocks = {};
}

let movements = loadData(MOVEMENTS_KEY, []);
if (!Array.isArray(movements)) movements = [];

let sales = loadData(SALES_KEY, []);
if (!Array.isArray(sales)) sales = [];

products.forEach(product => {
  if (stocks[product.id] === undefined) {
    stocks[product.id] = 0;
  }
});

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function saveStocks() {
  localStorage.setItem(STOCK_KEY, JSON.stringify(stocks));
}

function saveMovements() {
  localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(movements));
}

function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

saveProducts();
saveStocks();
saveMovements();
saveSales();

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
let cart = [];

const app = document.querySelector('#app');

function formatMoney(value) {
  return Number(value || 0).toLocaleString('fr-FR') + ' FCFA';
}

function formatDate(value) {
  return new Date(value).toLocaleString('fr-FR');
}

function getStock(product) {
  return Number(stocks[product.id] || 0);
}

function productOptions() {
  return products.map(product => `
    <option value="${product.id}">
      ${escapeHTML(product.name)}
    </option>
  `).join('');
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

        <button data-page="stock"
          class="${currentPage === 'stock' ? 'active' : ''}">
          Stocks
        </button>

        <button data-page="sales"
          class="${currentPage === 'sales' ? 'active' : ''}">
          Ventes
        </button>
      </nav>

      <main class="dashboard">
        ${currentPage === 'dashboard' ? dashboardPage() : ''}
        ${currentPage === 'products' ? productsPage() : ''}
        ${currentPage === 'stock' ? stockPage() : ''}
        ${currentPage === 'sales' ? salesPage() : ''}
      </main>

      <footer>BAR MANAGER © 2026</footer>
    </div>
  `;

  attachEvents();
}

function dashboardPage() {
  const totalBottles = products.reduce(
    (total, product) => total + getStock(product),
    0
  );

  const today = new Date().toDateString();

  const todaySales = sales.filter(
    sale => new Date(sale.date).toDateString() === today
  );

  const todayRevenue = todaySales
    .filter(sale => sale.payment !== 'Crédit')
    .reduce((total, sale) => total + sale.total, 0);

  const todayBottles = todaySales.reduce(
    (total, sale) => total + sale.items.reduce(
      (sum, item) => sum + item.quantity, 0
    ),
    0
  );

  const creditTotal = sales
    .filter(sale => sale.payment === 'Crédit')
    .reduce((total, sale) => total + sale.total, 0);

  return `
    <section class="welcome">
      <p>TABLEAU DE BORD</p>
      <h2>Bienvenue au bar</h2>
      <span>Votre activité en un coup d'œil.</span>
    </section>

    <section class="stats">
      <div class="stat-card">
        <span>Ventes encaissées du jour</span>
        <strong>${formatMoney(todayRevenue)}</strong>
      </div>

      <div class="stat-card">
        <span>Bouteilles vendues</span>
        <strong>${todayBottles}</strong>
      </div>

      <div class="stat-card">
        <span>Bouteilles en stock</span>
        <strong>${totalBottles}</strong>
      </div>

      <div class="stat-card">
        <span>Crédits enregistrés</span>
        <strong>${formatMoney(creditTotal)}</strong>
      </div>
    </section>

    <section class="quick-actions">
      <h2>Gestion du bar</h2>
      <div class="action-grid">
        <button data-page="products">🍻 Mes produits</button>
        <button data-page="stock">📦 Gestion des stocks</button>
        <button data-page="sales">🛒 Nouvelle vente</button>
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
        <input type="text" name="name" placeholder="Ex. Flag" required>

        <label>Catégorie</label>
        <select name="category" required>
          ${categories.map(category => `
            <option value="${category}">${category}</option>
          `).join('')}
        </select>

        <label>Prix de vente (FCFA)</label>
        <input type="number" name="price" min="0" step="1"
          placeholder="Ex. 1000" required>

        <label>Nombre de bouteilles par caisse</label>
        <input type="number" name="bottlesPerCase" min="1" step="1"
          placeholder="Ex. 24" required>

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

                <button class="delete-btn" data-delete="${product.id}">
                  Supprimer
                </button>
              </div>
            `).join('') : `
              <p class="empty-message">
                Aucun produit dans cette catégorie.
              </p>
            `}
          </div>
        `;
      }).join('')}
    </section>
  `;
}

function stockPage() {
  const totalBottles = products.reduce(
    (total, product) => total + getStock(product),
    0
  );

  return `
    <section class="welcome">
      <p>GESTION DES APPROVISIONNEMENTS</p>
      <h2>Gestion des stocks</h2>
      <span>Stock total : ${totalBottles} bouteilles</span>
    </section>

    <section class="product-form">
      <h2>📦 Définir le stock de départ</h2>

      <form id="initial-stock-form">
        <label>Produit</label>
        <select name="productId" required>
          ${productOptions()}
        </select>

        <label>Quantité actuelle (en bouteilles)</label>
        <input type="number" name="quantity" min="0" step="1"
          placeholder="Ex. 48" required>

        <button type="submit" class="primary-btn">
          Enregistrer le stock
        </button>
      </form>
    </section>

    <section class="product-form">
      <h2>＋ Nouvel approvisionnement</h2>

      <form id="supply-form">
        <label>Produit</label>
        <select name="productId" required>
          ${productOptions()}
        </select>

        <label>Type d'approvisionnement</label>
        <select name="unit" required>
          <option value="case">Caisses</option>
          <option value="bottle">Bouteilles</option>
        </select>

        <label>Quantité achetée</label>
        <input type="number" name="quantity" min="1" step="1"
          placeholder="Ex. 5" required>

        <button type="submit" class="primary-btn">
          Enregistrer l'approvisionnement
        </button>
      </form>
    </section>

    <section class="product-list">
      <h2>Stock disponible par produit</h2>

      ${products.map(product => `
        <div class="product-card">
          <div>
            <strong>${escapeHTML(product.name)}</strong>
            <p>${escapeHTML(product.category)}</p>
            <small>
              ${product.bottlesPerCase > 0
                ? product.bottlesPerCase + ' bouteilles par caisse'
                : 'Conditionnement non défini'}
            </small>
          </div>

          <strong>${getStock(product)} bouteilles</strong>
        </div>
      `).join('')}
    </section>

    <section class="product-list">
      <h2>Historique des entrées</h2>

      ${movements.length ? movements.slice(0, 30).map(movement => `
        <div class="product-card">
          <div>
            <strong>${escapeHTML(movement.productName)}</strong>
            <p>${escapeHTML(movement.type)}</p>
            <small>${formatDate(movement.date)}</small>
          </div>

          <strong>
            ${movement.quantity > 0 ? '+' : ''}${movement.quantity} bouteilles
          </strong>
        </div>
      `).join('') : `
        <p class="empty-message">
          Aucun mouvement de stock enregistré.
        </p>
      `}
    </section>
  `;
}

function salesPage() {
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return `
    <section class="welcome">
      <p>GESTION COMMERCIALE</p>
      <h2>Nouvelle vente</h2>
      <span>Créer un ticket avec plusieurs boissons.</span>
    </section>

    <section class="product-form">
      <h2>＋ Ajouter une boisson au ticket</h2>

      <form id="cart-form">
        <label>Produit</label>
        <select name="productId" required>
          ${productOptions()}
        </select>

        <label>Quantité (bouteilles)</label>
        <input type="number" name="quantity" min="1" step="1"
          value="1" required>

        <button type="submit" class="primary-btn">
          Ajouter au ticket
        </button>
      </form>
    </section>

    <section class="product-list">
      <h2>Mon ticket</h2>

      ${cart.length ? cart.map(item => `
        <div class="product-card">
          <div style="flex:1">
            <strong>${escapeHTML(item.name)}</strong>
            <p>${formatMoney(item.price)} / bouteille</p>

            <label>Quantité</label>
            <input
              type="number"
              class="cart-quantity"
              data-cart-id="${item.productId}"
              value="${item.quantity}"
              min="1"
              max="${getStock(products.find(p => p.id === item.productId) || {id: item.productId})}"
              step="1"
            >

            <small>
              Sous-total : ${formatMoney(item.price * item.quantity)}
            </small>
          </div>

          <button class="delete-btn"
            data-cart-delete="${item.productId}">
            Retirer
          </button>
        </div>
      `).join('') : `
        <p class="empty-message">Le ticket est vide.</p>
      `}

      <div class="product-card">
        <strong>TOTAL DU TICKET</strong>
        <strong>${formatMoney(cartTotal)}</strong>
      </div>
    </section>

    <section class="product-form">
      <h2>💳 Règlement du ticket</h2>

      <form id="sale-form">
        <label>Mode de paiement</label>
        <select name="payment" id="payment-method" required>
          <option value="Espèces">Espèces</option>
          <option value="Wave">Wave</option>
          <option value="Orange Money">Orange Money</option>
          <option value="Crédit">Crédit client</option>
        </select>

        <div id="credit-customer-field" style="display:none">
          <label>Nom du client</label>
          <input
            type="text"
            name="customer"
            id="credit-customer"
            placeholder="Nom du client"
          >
        </div>

        <button type="submit" class="primary-btn"
          ${cart.length === 0 ? 'disabled' : ''}>
          Valider la vente
        </button>
      </form>
    </section>

    <section class="product-list">
      <h2>Historique des ventes</h2>

      ${sales.length ? sales.slice(0, 30).map(sale => `
        <div class="product-card">
          <div>
            <strong>Ticket n° ${sale.id}</strong>
            <p>${formatDate(sale.date)}</p>
            <small>
              ${sale.items.map(item =>
                escapeHTML(item.name) + ' × ' + item.quantity
              ).join(' ; ')}
            </small>
            <p>
              Paiement : ${escapeHTML(sale.payment)}
              ${sale.customer
                ? ' — ' + escapeHTML(sale.customer)
                : ''}
            </p>
          </div>

          <strong>${formatMoney(sale.total)}</strong>
        </div>
      `).join('') : `
        <p class="empty-message">
          Aucune vente enregistrée.
        </p>
      `}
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

  const productForm = document.querySelector('#product-form');

  if (productForm) {
    productForm.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(productForm);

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
      stocks[product.id] = 0;

      saveProducts();
      saveStocks();

      alert('Produit enregistré avec succès !');
      render();
    });
  }

  document.querySelectorAll('[data-delete]').forEach(button => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.delete);
      const product = products.find(p => p.id === id);

      if (!product) return;

      if (getStock(product) > 0) {
        alert('Impossible de supprimer ce produit : son stock doit être nul.');
        return;
      }

      if (confirm('Supprimer ' + product.name + ' du catalogue ?')) {
        products = products.filter(p => p.id !== id);
        delete stocks[id];

        saveProducts();
        saveStocks();
        render();
      }
    });
  });

  const initialForm = document.querySelector('#initial-stock-form');

  if (initialForm) {
    initialForm.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(initialForm);
      const productId = Number(data.get('productId'));
      const quantity = Number(data.get('quantity'));

      const product = products.find(p => p.id === productId);

      if (!product || !Number.isInteger(quantity) || quantity < 0) {
        alert('Veuillez vérifier les quantités saisies.');
        return;
      }

      const previousStock = getStock(product);
      stocks[productId] = quantity;

      movements.unshift({
        id: Date.now(),
        productId,
        productName: product.name,
        type: 'Définition du stock de départ',
        quantity: quantity - previousStock,
        date: new Date().toISOString()
      });

      saveStocks();
      saveMovements();

      alert('Stock enregistré avec succès !');
      render();
    });
  }

  const supplyForm = document.querySelector('#supply-form');

  if (supplyForm) {
    supplyForm.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(supplyForm);
      const productId = Number(data.get('productId'));
      const unit = data.get('unit');
      const quantity = Number(data.get('quantity'));

      const product = products.find(p => p.id === productId);

      if (!product || !Number.isInteger(quantity) || quantity < 1) {
        alert('Veuillez vérifier les quantités saisies.');
        return;
      }

      let bottlesAdded = quantity;

      if (unit === 'case') {
        if (
          !Number.isInteger(product.bottlesPerCase) ||
          product.bottlesPerCase < 1
        ) {
          alert('Définissez d’abord le nombre de bouteilles par caisse dans le catalogue.');
          return;
        }

        bottlesAdded = quantity * product.bottlesPerCase;
      }

      stocks[productId] = getStock(product) + bottlesAdded;

      movements.unshift({
        id: Date.now(),
        productId,
        productName: product.name,
        type: unit === 'case'
          ? `Approvisionnement : ${quantity} caisse(s)`
          : `Approvisionnement : ${quantity} bouteille(s)`,
        quantity: bottlesAdded,
        date: new Date().toISOString()
      });

      saveStocks();
      saveMovements();

      alert(
        'Approvisionnement enregistré : ' +
        bottlesAdded + ' bouteilles ajoutées au stock.'
      );

      render();
    });
  }

  // AJOUT AU PANIER
  const cartForm = document.querySelector('#cart-form');

  if (cartForm) {
    cartForm.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(cartForm);
      const productId = Number(data.get('productId'));
      const quantity = Number(data.get('quantity'));

      const product = prong>
            <p>${escapeHTML(movement.type)}</p>
            <small>${formatDate(movement.date)}</small>
          </div>

          <strong>+${movement.quantity} bouteilles</strong>
        </div>
      `).join('') : `
        <p class="empty-message">
          Aucun mouvement de stock enregistré.
        </p>
      `}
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

  const productForm = document.querySelector('#product-form');

  if (productForm) {
    productForm.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(productForm);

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
      stocks[product.id] = 0;

      saveProducts();
      saveStocks();

      alert('Produit enregistré avec succès !');
      render();
    });
  }

  document.querySelectorAll('[data-delete]').forEach(button => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.delete);
      const product = products.find(p => p.id === id);

      if (!product) return;

      if (getStock(product) > 0) {
        alert('Impossible de supprimer ce produit : son stock doit être nul.');
        return;
      }

      if (confirm('Supprimer ' + product.name + ' du catalogue ?')) {
        products = products.filter(p => p.id !== id);
        delete stocks[id];

        saveProducts();
        saveStocks();
        render();
      }
    });
  });

  const initialForm = document.querySelector('#initial-stock-form');

  if (initialForm) {
    initialForm.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(initialForm);
      const productId = Number(data.get('productId'));
      const quantity = Number(data.get('quantity'));

      const product = products.find(p => p.id === productId);

      if (!product || !Number.isInteger(quantity) || quantity < 0) {
        alert('Veuillez vérifier les quantités saisies.');
        return;
      }

      const previousStock = getStock(product);
      stocks[productId] = quantity;

      movements.unshift({
        id: Date.now(),
        productId,
        productName: product.name,
        type: 'Définition du stock de départ',
        quantity: quantity - previousStock,
        date: new Date().toISOString()
      });

      saveStocks();
      saveMovements();

      alert('Stock enregistré avec succès !');
      render();
    });
  }

  const supplyForm = document.querySelector('#supply-form');

  if (supplyForm) {
    supplyForm.addEventListener('submit', event => {
      event.preventDefault();

      const data = new FormData(supplyForm);
      const productId = Number(data.get('productId'));
      const unit = data.get('unit');
      const quantity = Number(data.get('quantity'));

      const product = products.find(p => p.id === productId);

      if (!product || !Number.isInteger(quantity) || quantity < 1) {
        alert('Veuillez vérifier les quantités saisies.');
        return;
      }

      let bottlesAdded = quantity;

      if (unit === 'case') {
        if (
          !Number.isInteger(product.bottlesPerCase) ||
          product.bottlesPerCase < 1
        ) {
          alert('Définissez d’abord le nombre de bouteilles par caisse dans le catalogue.');
          return;
        }

        bottlesAdded = quantity * product.bottlesPerCase;
      }

      stocks[productId] = getStock(product) + bottlesAdded;

      movements.unshift({
        id: Date.now(),
        productId,
        productName: product.name,
        type: unit === 'case'
          ? `Approvisionnement : ${quantity} caisse(s)`
          : `Approvisionnement : ${quantity} bouteille(s)`,
        quantity: bottlesAdded,
        date: new Date().toISOString()
      });

      saveStocks();
      saveMovements();

      alert(
        'Approvisionnement enregistré : ' +
        bottlesAdded + ' bouteilles ajoutées au stock.'
      );

      render();
    });
  }
}

render();
