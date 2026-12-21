
import './style.css';

document.querySelector('#app').innerHTML = `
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

    <main class="dashboard">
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
          <span>Stock total</span>
          <strong>0</strong>
        </div>

        <div class="stat-card">
          <span>Crédits clients</span>
          <strong>0 FCFA</strong>
        </div>
      </section>

      <section class="quick-actions">
        <h2>Accès rapide</h2>
        <div class="action-grid">
          <button>🛒 Vente rapide</button>
          <button>📦 Inventaire</button>
          <button>🍻 Produits</button>
          <button>📊 Rapports</button>
        </div>
      </section>
    </main>

    <footer>
      BAR MANAGER © 2026
    </footer>
  </div>
`;
