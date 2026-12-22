import './style.css';

const STORAGE_KEYS = {
  products: 'barManagerProducts',
  stocks: 'barManagerStocks',
  movements: 'barManagerMovements',
  sales: 'barManagerSales'
};

const defaultProducts = [
  { id: 1, name: 'Flag', category: 'Bières', price: 1000 },
  { id: 2, name: 'Gazelle', category: 'Bières', price: 1000 },
  { id: 3, name: 'Castel', category: 'Bières', price: 1000 },
  { id: 4, name: 'Heineken', category: 'Bières', price: 1500 },
  { id: 5, name: '33 Export', category: 'Bières', price: 1000 },
  { id: 6, name: 'Vin rouge', category: 'Vins', price: 3000 },
  { id: 7, name: 'Vin blanc', category: 'Vins', price: 3000 },
  { id: 8, name: 'Vin rosé', category: 'Vins', price: 3000 },
  { id: 9, name: 'Coca-Cola', category: 'Boissons gazeuses', price: 500 },
  { id: 10, name: 'Fanta', category: 'Boissons gazeuses', price: 500 },
  { id: 11, name: 'Sprite', category: 'Boissons gazeuses', price: 500 },
  { id: 12, name: 'Schweppes', category: 'Boissons gazeuses', price: 700 },
  { id: 13, name: 'Vimto', category: 'Boissons gazeuses', price: 500 }
];

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

let products = loadData(STORAGE_KEYS.products, defaultProducts);
let stocks = loadData(STORAGE_KEYS.stocks, []);
let movements = loadData(STORAGE_KEYS.movements, []);
let sales = loadData(STORAGE_KEYS.sales, []);

let currentPage = 'dashboard';
let cart = [];

function saveData() {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  localStorage.setItem(STORAGE_KEYS.stocks, JSON.stringify(stocks));
  localStorage.setItem(STORAGE_KEYS.movements, JSON.stringify(movements));
  localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales));
}

function uid() {
  return Date.now() + Math.floor(Math.random() * 10000);
}

function money(value) {
  return Number(value || 0).toLocaleString('fr-FR') + ' FCFA';
}

function dateLabel(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('fr-FR');
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[character]);
}

function getProduct(id) {
  return products.find(product => Number(product.id) === Number(id));
}

function getStock(productId) {
  const item = stocks.find(stock =>
    Number(stock.productId) === Number(productId)
  );
  return item ? Number(item.quantity || 0) : 0;
}

function setStock(productId, quantity) {
  let item = stocks.find(stock =>
    Number(stock.productId) === Number(productId)
  );

  if (!item) {
    item = { productId: Number(productId), quantity: 0 };
    stocks.push(item);
  }

  item.quantity = Number(quantity);
}

function addMovement(productId, type, quantity, details = '') {
  movements.unshift({
    id: uid(),
    productId: Number(productId),
    type,
    quantity: Number(quantity),
    details,
    date: new Date().toISOString()
  });
}

function totalCart() {
  return cart.reduce((total, item) => {
    return total + Number(item.price) * Number(item.quantity);
  }, 0);
}

function totalSales() {
  return sales.reduce((total, sale) => {
    return total + Number(sale.total || 0);
  }, 0);
}

function totalTodaySales() {
  const date = today();

  return sales
    .filter(sale => String(sale.date).slice(0, 10) === date)
    .reduce((total, sale) => total + Number(sale.total || 0), 0);
}

function pageHeader(title, subtitle = '') {
  return `
    <div class="page-header">
      <div>
        <h1>${esc(title)}</h1>
        <p>${esc(subtitle)}</p>
      </div>
    </div>
  `;
}

function dashboardPage() {
  const stockValue = products.reduce((total, product) => {
    return total + getStock(product.id) * Number(product.price || 0);
  }, 0);

  return `
    ${pageHeader('Tableau de bord', 'Vue générale de votre bar')}

    <div class="stats-grid">
      <div class="stat-card">
        <span>Ventes du jour</span>
        <strong>${money(totalTodaySales())}</strong>
      </div>

      <div class="stat-card">
        <span>Ventes cumulées</span>
        <strong>${money(totalSales())}</strong>
      </div>

      <div class="stat-card">
        <span>Produits</span>
        <strong>${products.length}</strong>
      </div>

      <div class="stat-card">
        <span>Valeur du stock</span>
        <strong>${money(stockValue)}</strong>
      </div>
    </div>

    <div class="section-card">
      <h2>État des stocks</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Catégorie</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(product => `
              <tr>
                <td>${esc(product.name)}</td>
                <td>${esc(product.category)}</td>
                <td>${getStock(product.id)} bouteilles</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function productsPage() {
  return `
    ${pageHeader('Produits', 'Gestion du catalogue et des prix')}

    <div class="section-card">
      <h2>Ajouter un produit</h2>

      <form id="product-form" class="form-grid">
        <label>
          Nom du produit
          <input name="name" required placeholder="Ex : Flag">
        </label>

        <label>
          Catégorie
          <select name="category" required>
            <option value="Bières">Bières</option>
            <option value="Vins">Vins</option>
            <option value="Boissons gazeuses">Boissons gazeuses</option>
          </select>
        </label>

        <label>
          Prix de vente (FCFA)
          <input name="price" type="number" min="1" required>
        </label>

        <button type="submit">Ajouter le produit</button>
      </form>
    </div>

    <div class="section-card">
      <h2>Catalogue des produits</h2>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Catégorie</th>
              <th>Prix</th>
              <th>Stock</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            ${products.map(product => `
              <tr>
                <td>${esc(product.name)}</td>
                <td>${esc(product.category)}</td>
                <td>${money(product.price)}</td>
                <td>${getStock(product.id)}</td>
                <td>
                  <button
                    type="button"
                    class="danger-button"
                    data-delete-product="${product.id}">
                    Supprimer
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function stockPage() {
  return `
    ${pageHeader('Gestion des stocks', 'Stocks initiaux et approvisionnements')}

    <div class="section-card">
      <h2>Enregistrer un stock initial</h2>

      <form id="initial-stock-form" class="form-grid">
        <label>
          Produit
          <select name="productId" required>
            <option value="">Choisir un produit</option>
            ${products.map(product => `
              <option value="${product.id}">${esc(product.name)}</option>
            `).join('')}
          </select>
        </label>

        <label>
          Quantité en bouteilles
          <input name="quantity" type="number" min="1" required>
        </label>

        <button type="submit">Enregistrer le stock</button>
      </form>
    </div>

    <div class="section-card">
      <h2>Nouvel approvisionnement</h2>

      <form id="supply-form" class="form-grid">
        <label>
          Produit
          <select name="productId" required>
            <option value="">Choisir un produit</option>
            ${products.map(product => `
              <option value="${product.id}">${esc(product.name)}</option>
            `).join('')}
          </select>
        </label>

        <label>
          Nombre de caisses
          <input name="cases" type="number" min="0" value="0">
        </label>

        <label>
          Bouteilles supplémentaires
          <input name="bottles" type="number" min="0" value="0">
        </label>

        <label>
          Bouteilles par caisse
          <input name="perCase" type="number" min="1" value="24" required>
        </label>

        <button type="submit">Enregistrer l'approvisionnement</button>
      </form>
    </div>

    <div class="section-card">
      <h2>Stock disponible</h2>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Produit</th>
              <th>Stock disponible</th>
            </tr>
          </thead>

          <tbody>
            ${products.map(product => `
              <tr>
                <td>${esc(product.name)}</td>
                <td>${getStock(product.id)} bouteilles</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="section-card">
      <h2>Historique des mouvements</h2>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Produit</th>
              <th>Type</th>
              <th>Quantité</th>
              <th>Détails</th>
            </tr>
          </thead>

          <tbody>
            ${movements.map(movement => {
              const product = getProduct(movement.productId);

              return `
                <tr>
                  <td>${dateLabel(movement.date)}</td>
                  <td>${esc(product?.name || 'Produit supprimé')}</td>
                  <td>${esc(movement.type)}</td>
                  <td>${movement.quantity}</td>
                  <td>${esc(movement.details)}</td>
                </tr>
              `;
            }).join('') || `
              <tr><td colspan="5">Aucun mouvement enregistré.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function salesPage() {
  return `
    ${pageHeader('Ventes', 'Enregistrer une vente et consulter les tickets')}

    <div class="section-card">
      <h2>Nouvelle vente</h2>

      <form id="sale-form">
        <div class="form-grid">
          <label>
            Produit
            <select id="sale-product">
              <option value="">Choisir un produit</option>
              ${products.map(product => `
                <option value="${product.id}">
                  ${esc(product.name)} — ${money(product.price)}
                  (Stock : ${getStock(product.id)})
                </option>
              `).join('')}
            </select>
          </label>

          <label>
            Quantité
            <input id="sale-quantity" type="number" min="1" value="1">
          </label>

          <button type="button" id="add-to-cart">
            Ajouter au ticket
          </button>
        </div>

        <h3>Contenu du ticket</h3>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Produit</th>
                <th>Prix</th>
                <th>Quantité</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>

            <tbody id="cart-items">
              ${cart.map((item, index) => `
                <tr>
                  <td>${esc(item.name)}</td>
                  <td>${money(item.price)}</td>
                  <td>${item.quantity}</td>
                  <td>${money(item.price * item.quantity)}</td>
                  <td>
                    <button type="button" data-remove-cart="${index}">
                      Retirer
                    </button>
                  </td>
                </tr>
              `).join('') || `
                <tr><td colspan="5">Aucun produit dans le ticket.</td></tr>
              `}
            </tbody>
          </table>
        </div>

        <h3>Total : ${money(totalCart())}</h3>

        <div class="form-grid">
          <label>
            Mode de paiement
            <select name="payment" id="sale-payment" required>
              <option value="Espèces">Espèces</option>
              <option value="Wave">Wave</option>
              <option value="Orange Money">Orange Money</option>
              <option value="Crédit">Crédit</option>
            </select>
          </label>

          <label id="customer-field" hidden>
            Nom du client
            <input name="customer" id="sale-customer">
          </label>
        </div>

        <button type="submit">Valider la vente</button>
      </form>
    </div>

    <div class="section-card">
      <h2>Historique des ventes</h2>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Ticket</th>
              <th>Client</th>
              <th>Paiement</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            ${sales.map(sale => `
              <tr>
                <td>${dateLabel(sale.date)}</td>
                <td>${esc(sale.id)}</td>
                <td>${esc(sale.customer || '—')}</td>
                <td>${esc(sale.payment)}</td>
                <td>${money(sale.total)}</td>
              </tr>
            `).join('') || `
              <tr><td colspan="5">Aucune vente enregistrée.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function render() {
  const app = document.querySelector('#app');

  if (!app) {
    console.error('Élément #app introuvable dans index.html');
    return;
  }

  const pages = {
    dashboard: dashboardPage,
    products: productsPage,
    stock: stockPage,
    sales: salesPage
  };

  const page = pages[currentPage] || dashboardPage;

  app.innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <div class="brand">
          <h2>BAR MANAGER</h2>
          <p>Gestion de votre bar</p>
        </div>

        <nav>
          <button type="button" data-page="dashboard">Tableau de bord</button>
          <button type="button" data-page="products">Produits</button>
          <button type="button" data-page="stock">Stocks</button>
          <button type="button" data-page="sales">Ventes</button>
        </nav>
      </aside>

      <main class="main-content">
        ${page()}
      </main>
    </div>
  `;

  attachEvents();
}
function attachEvents() {
  // Navigation entre les pages
  document.querySelectorAll('[data-page]').forEach(button => {
    button.addEventListener('click', () => {
      currentPage = button.dataset.page;
      render();
    });
  });

  // Ajout d'un produit
  const productForm = document.querySelector('#product-form');

  if (productForm) {
    productForm.addEventListener('submit', event => {
      event.preventDefault();

      const formData = new FormData(productForm);
      const name = String(formData.get('name') || '').trim();
      const category = String(formData.get('category') || '');
      const price = Number(formData.get('price'));

      if (!name || !category || price <= 0) {
        alert('Veuillez renseigner correctement les informations.');
        return;
      }

      const exists = products.some(product =>
        product.name.toLowerCase() === name.toLowerCase()
      );

      if (exists) {
        alert('Ce produit existe déjà.');
        return;
      }

      products.push({
        id: uid(),
        name,
        category,
        price
      });

      saveData();
      render();
    });
  }

  // Suppression d'un produit
  document.querySelectorAll('[data-delete-product]').forEach(button => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.deleteProduct);

      if (getStock(id) > 0) {
        alert('Impossible de supprimer un produit qui possède encore du stock.');
        return;
      }

      if (!confirm('Voulez-vous vraiment supprimer ce produit ?')) return;

      products = products.filter(product => Number(product.id) !== id);
      saveData();
      render();
    });
  });

  // Enregistrement du stock initial
  const initialStockForm = document.querySelector('#initial-stock-form');

  if (initialStockForm) {
    initialStockForm.addEventListener('submit', event => {
      event.preventDefault();

      const formData = new FormData(initialStockForm);
      const productId = Number(formData.get('productId'));
      const quantity = Number(formData.get('quantity'));

      if (!getProduct(productId) || quantity <= 0) {
        alert('Veuillez choisir un produit et saisir une quantité valide.');
        return;
      }

      if (getStock(productId) > 0) {
        alert('Un stock existe déjà pour ce produit. Utilisez les approvisionnements.');
        return;
      }

      setStock(productId, quantity);
      addMovement(productId, 'Stock initial', quantity, 'Mise en stock initiale');

      saveData();
      render();
    });
  }

  // Enregistrement d'un approvisionnement
  const supplyForm = document.querySelector('#supply-form');

  if (supplyForm) {
    supplyForm.addEventListener('submit', event => {
      event.preventDefault();

      const formData = new FormData(supplyForm);
      const productId = Number(formData.get('productId'));
      const cases = Number(formData.get('cases') || 0);
      const bottles = Number(formData.get('bottles') || 0);
      const perCase = Number(formData.get('perCase') || 24);

      if (!getProduct(productId)) {
        alert('Veuillez choisir un produit.');
        return;
      }

      if (
        cases < 0 ||
        bottles < 0 ||
        perCase <= 0 ||
        !Number.isInteger(cases) ||
        !Number.isInteger(bottles) ||
        !Number.isInteger(perCase)
      ) {
        alert('Veuillez saisir des quantités valides.');
        return;
      }

      const quantity = cases * perCase + bottles;

      if (quantity <= 0) {
        alert('Veuillez saisir au moins une caisse ou une bouteille.');
        return;
      }

      setStock(productId, getStock(productId) + quantity);

      addMovement(
        productId,
        'Approvisionnement',
        quantity,
        `${cases} caisse(s) de ${perCase} + ${bottles} bouteille(s)`
      );

      saveData();
      render();
    });
  }

  // Ajouter un produit au ticket
  const addToCartButton = document.querySelector('#add-to-cart');

  if (addToCartButton) {
    addToCartButton.addEventListener('click', () => {
      const productId = Number(
        document.querySelector('#sale-product').value
      );

      const quantity = Number(
        document.querySelector('#sale-quantity').value
      );

      const product = getProduct(productId);

      if (!product) {
        alert('Veuillez choisir un produit.');
        return;
      }

      if (!Number.isInteger(quantity) || quantity <= 0) {
        alert('Veuillez saisir une quantité valide.');
        return;
      }

      if (Number(product.price) <= 0) {
        alert('Le prix de ce produit doit être défini avant la vente.');
        return;
      }

      const alreadyInCart = cart
        .filter(item => Number(item.productId) === productId)
        .reduce((total, item) => total + Number(item.quantity), 0);

      if (alreadyInCart + quantity > getStock(productId)) {
        alert(`Stock insuffisant. Stock disponible : ${getStock(productId)} bouteille(s).`);
        return;
      }

      const existingItem = cart.find(item =>
        Number(item.productId) === productId
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.push({
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          quantity
        });
      }

      render();
    });
  }

  // Retirer un produit du ticket
  document.querySelectorAll('[data-remove-cart]').forEach(button => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.removeCart);

      if (Number.isInteger(index) && index >= 0 && index < cart.length) {
        cart.splice(index, 1);
        render();
      }
    });
  });

  // Afficher le champ client en cas de paiement à crédit
  const paymentSelect = document.querySelector('#sale-payment');
  const customerField = document.querySelector('#customer-field');
  const customerInput = document.querySelector('#sale-customer');

  function updateCustomerField() {
    if (!paymentSelect || !customerField) return;

    const isCredit = paymentSelect.value === 'Crédit';

    customerField.hidden = !isCredit;

    if (customerInput) {
      customerInput.required = isCredit;
    }
  }

  if (paymentSelect) {
    paymentSelect.addEventListener('change', updateCustomerField);
    updateCustomerField();
  }

  // Validation et enregistrement d'une vente
  const saleForm = document.querySelector('#sale-form');

  if (saleForm) {
    saleForm.addEventListener('submit', event => {
      event.preventDefault();

      if (cart.length === 0) {
        alert('Le ticket ne contient aucun produit.');
        return;
      }

      const payment = paymentSelect.value;
      const customer = customerInput
        ? customerInput.value.trim()
        : '';

      if (payment === 'Crédit' && !customer) {
        alert('Veuillez renseigner le nom du client pour une vente à crédit.');
        return;
      }

      // Vérifier une nouvelle fois les stocks avant validation
      for (const item of cart) {
        if (item.quantity > getStock(item.productId)) {
          alert(`Stock insuffisant pour ${item.name}.`);
          return;
        }
      }

      const total = totalCart();

      if (total <= 0) {
        alert('Le montant du ticket est invalide.');
        return;
      }

      const sale = {
        id: uid(),
        date: new Date().toISOString(),
        items: cart.map(item => ({ ...item })),
        total,
        payment,
        customer: payment === 'Crédit' ? customer : ''
      };

      // Enregistrer la vente
      sales.unshift(sale);

      // Déduire les quantités vendues du stock
      cart.forEach(item => {
        setStock(
          item.productId,
          getStock(item.productId) - item.quantity
        );

        addMovement(
          item.productId,
          'Vente',
          -item.quantity,
          `Ticket ${sale.id}`
        );
      });

      cart = [];

      saveData();
      alert('Vente enregistrée avec succès.');
      render();
    });
  }
}

// Affichage initial de l'application
saveData();
render();
