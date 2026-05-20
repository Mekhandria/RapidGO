import { useMemo, useState } from 'react';
import { BarChart3, Menu, Package, Truck, Users, X } from 'lucide-react';

import ClientsPage from './pages/ClientsPage.jsx';
import ColisPage from './pages/ColisPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LivreursPage from './pages/LivreursPage.jsx';

const pages = {
    dashboard: { label: 'Tableau de bord', icon: BarChart3, component: DashboardPage },
    colis: { label: 'Colis', icon: Package, component: ColisPage },
    livreurs: { label: 'Livreurs', icon: Truck, component: LivreursPage },
    clients: { label: 'Clients', icon: Users, component: ClientsPage }
};

const navigation = Object.entries(pages).map(([key, page]) => ({ key, ...page }));

export default function App() {
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [menuOpen, setMenuOpen] = useState(false);
    const ActivePage = useMemo(() => pages[currentPage]?.component || DashboardPage, [currentPage]);

    const navigate = (page) => {
        setCurrentPage(page);
        setMenuOpen(false);
    };

    return (
        <div className="app-shell">
            {menuOpen && (
                <button
                    className="mobile-backdrop"
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Fermer le menu"
                />
            )}

            <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
                <div className="brand">
                    <div className="brand-mark">
                        <Truck size={24} />
                    </div>
                    <div>
                        <strong>RapidGo</strong>
                        <span>Agence livraison</span>
                    </div>
                    <button className="icon-button sidebar-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Fermer">
                        <X size={18} />
                    </button>
                </div>

                <nav className="nav-list" aria-label="Navigation principale">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const active = item.key === currentPage;

                        return (
                            <button
                                key={item.key}
                                type="button"
                                className={`nav-item ${active ? 'active' : ''}`}
                                onClick={() => navigate(item.key)}
                            >
                                <Icon size={18} />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="sidebar-footer">
                    <span>Version locale</span>
                    <strong>Gestion operationnelle</strong>
                </div>
            </aside>

            <section className="workspace">
                <header className="mobile-header">
                    <button className="icon-button" type="button" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">
                        <Menu size={20} />
                    </button>
                    <span>{pages[currentPage]?.label}</span>
                </header>

                <main className="page-frame">
                    <ActivePage />
                </main>
            </section>
        </div>
    );
}
