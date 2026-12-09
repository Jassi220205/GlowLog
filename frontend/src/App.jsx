
import MyLibrary from "./pages/MyLibrary";

import Insights from "./pages/Insights";

import UsageJournal from "./pages/UsageJournal";

import ProductAnalyzer from "./pages/ProductAnalyzer";

import BeautyProfile from "./pages/BeautyProfile";

import { useState } from "react";
import {
  LayoutDashboard,
  Search,
  Library,
  BookOpen,
  UserRound,
  ChartNoAxesCombined,
  Bell,
  Plus,
  ArrowUpRight,
  Sparkles,
  Heart,
  Package,
  Clock3,
  Leaf,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

import "./App.css";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Product Analyzer", icon: Search },
  { name: "My Library", icon: Library },
  { name: "Usage Journal", icon: BookOpen },
  { name: "Beauty Profile", icon: UserRound },
  { name: "Insights", icon: ChartNoAxesCombined },
];

const products = [
  {
    name: "Hydrating Face Serum",
    brand: "The Ordinary",
    category: "Skincare",
    status: "Currently using",
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500",
  },
  {
    name: "Daily Moisturizer",
    brand: "CeraVe",
    category: "Moisturizer",
    status: "Want to try",
    image:
      "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=500",
  },
  {
    name: "Signature Perfume",
    brand: "Fragrance collection",
    category: "Fragrance",
    status: "Currently using",
    image:
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=500",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-container">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={23} />
          </div>
          <div>
            <h2>glowlog<span>.</span></h2>
            <p>YOUR PERSONAL BEAUTY SPACE</p>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
                {activePage === item.name && (
                  <ChevronRight size={16} className="nav-arrow" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Sparkles size={19} />
            <h4>A little reminder</h4>
            <p>Your beauty journey is personal. Find what works for you.</p>
          </div>

          <div className="profile-mini">
            <div className="avatar">J</div>
            <div>
              <h4>My Beauty Space</h4>
              <p>Personal account</p>
            </div>
        </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={23} />
          </button>

          <div className="breadcrumb">
            My Space <span>/</span> {activePage}
          </div>

          <div className="topbar-right">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="avatar top-avatar">J</div>
          </div>
        </header>

        {activePage === "Overview" ? (
          <div className="dashboard">
            <section className="welcome-section">
              <div>
                <p className="eyebrow">YOUR PERSONAL BEAUTY SPACE</p>
                <h1>A little more <span>you.</span></h1>
                <p className="welcome-description">
                  Keep track of what you love, discover what works,
                  and make every beauty purchase count.
                </p>
              </div>

              <div className="welcome-decoration">
                <Sparkles size={34} />
              </div>
            </section>

            <section className="quick-actions">
              <button
                className="primary-button"
                onClick={() => setActivePage("Product Analyzer")}
              >
                <Plus size={18} />
                Analyze a product
              </button>

              <button
                className="secondary-button"
                onClick={() => setActivePage("My Library")}
              >
                <Library size={18} />
                View my library
              </button>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon pink">
                  <Library size={20} />
                </div>
                <p>Saved products</p>
                <h2>12</h2>
                <span>Your beauty collection</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <Heart size={20} />
                </div>
                <p>Currently using</p>
                <h2>04</h2>
                <span>Products in your routine</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon peach">
                  <Package size={20} />
                </div>
                <p>Finished products</p>
                <h2>08</h2>
                <span>Products you've used up</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon lavender">
                  <Clock3 size={20} />
                </div>
                <p>To explore</p>
                <h2>05</h2>
                <span>Products on your wishlist</span>
              </div>
            </section>

            <section className="content-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR COLLECTION</p>
                  <h2>Recently saved</h2>
                </div>
                <button
                  className="text-button"
                  onClick={() => setActivePage("My Library")}
                >
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="product-grid">
                {products.map((product) => (
                  <article className="product-card" key={product.name}>
                    <div className="product-image">
                      <img src={product.image} alt={product.name} />
                      <span className="product-category">
                        {product.category}
                      </span>
                    </div>
                    <div className="product-info">
                      <p>{product.brand}</p>
                      <h3>{product.name}</h3>
                      <span className="product-status">
                        {product.status}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="bottom-grid">
              <div className="journal-card">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">KEEP TRACK</p>
                    <h2>Your usage journal</h2>
                  </div>
                  <BookOpen size={22} />
                </div>
                <p>
                  Remember when you started a product, how long it
                  lasted, and whether it deserves a repurchase.
                </p>
                <button
                  className="text-button"
                  onClick={() => setActivePage("Usage Journal")}
                >
                  Open journal <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="profile-card">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">PERSONALIZATION</p>
                    <h2>Your beauty profile</h2>
                  </div>
                  <Heart size={22} />
                </div>
                <div className="profile-tags">
                  <span>Combination skin</span>
                  <span>Acne</span>
                  <span>Dark spots</span>
                  <span>Floral</span>
                  <span>Vanilla</span>
                </div>
                <button
                  className="text-button"
                  onClick={() => setActivePage("Beauty Profile")}
                >
                  Edit profile <ArrowUpRight size={16} />
                </button>
              </div>
            </section>

            <footer>
              <p>Made with care for your beauty journey.</p>
              <span>glowlog. © 2026</span>
            </footer>
          </div>
                ) : activePage === "Beauty Profile" ? (
  <BeautyProfile />
) : activePage === "Product Analyzer" ? (
  <ProductAnalyzer />
) : activePage === "Usage Journal" ? (
  <UsageJournal />
) : activePage === "Insights" ? (
  <Insights />
  ) : activePage === "My Library" ? (
  <MyLibrary />
) : (
          <div className="placeholder-page">
          <div className="placeholder-icon">
              <Sparkles size={30} />
            </div>
            <p className="eyebrow">GLOWLOG WORKSPACE</p>
            <h1>{activePage}</h1>
            <p>
              This section will be developed in the upcoming milestones.
            </p>
            <button
              className="primary-button"
              onClick={() => setActivePage("Overview")}
            >
              Back to overview
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
