import { useEffect, useMemo, useState } from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import Alert from '../components/Alert.jsx';
import LoadingIndicator from '../components/LoadingIndicator.jsx';
import { getDashboardData } from '../services/api.js';

const chartColors = {
    'Commande reçue / En attente de préparation': '#64748b',
    'En cours de préparation': '#d97706',
    "Prêt pour l'expédition / Étiquette créée": '#2563eb',
    'Expédié / Récupéré par le transporteur': '#0f766e',
    'En transit / Acheminement en cours': '#7c3aed',
    "Arrivé à l'agence locale": '#0891b2',
    'En cours de livraison / En tournée': '#ea580c',
    'Disponible au point relais / Consigne': '#475569',
    'Livré': '#059669'
};

const formatDate = (value) => {
    if (!value) return '-';
    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(new Date(value));
};

const DashboardPage = () => {
    const [data, setData] = useState({ colis: [], livreurs: [], clients: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadData = async () => {
        setLoading(true);
        setError('');
        try {
            setData(await getDashboardData());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const stats = useMemo(() => {
        const statusCounts = data.colis.reduce((acc, item) => {
            acc[item.statut] = (acc[item.statut] || 0) + 1;
            return acc;
        }, {});

        return {
            totalColis: data.colis.length,
            delivered: statusCounts['Livré'] || 0,
            active: (statusCounts['En transit / Acheminement en cours'] || 0) + (statusCounts['En cours de livraison / En tournée'] || 0),
            availableLivreurs: data.livreurs.filter((livreur) => livreur.statut === 'disponible').length,
            activeClients: data.clients.filter((client) => client.statut === 'actif').length,
            chartData: Object.entries(statusCounts).map(([name, value]) => ({
                name,
                value,
                color: chartColors[name] || '#64748b'
            })),
            recentColis: [...data.colis]
                .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                .slice(0, 6)
        };
    }, [data]);

    if (loading) return <LoadingIndicator label="Chargement du tableau de bord..." />;

    return (
        <>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Tableau de bord</h1>
                    <p className="page-subtitle">Vue generale des colis, clients actifs et livreurs disponibles.</p>
                </div>
                <button className="button secondary" type="button" onClick={loadData}>Actualiser</button>
            </div>

            <Alert type="error" message={error} onClose={() => setError('')} />

            <section className="stats-grid">
                <article className="card stat-card">
                    <p className="stat-label">Colis total</p>
                    <p className="stat-value">{stats.totalColis}</p>
                </article>
                <article className="card stat-card">
                    <p className="stat-label">Livres</p>
                    <p className="stat-value">{stats.delivered}</p>
                </article>
                <article className="card stat-card">
                    <p className="stat-label">En traitement</p>
                    <p className="stat-value">{stats.active}</p>
                </article>
                <article className="card stat-card">
                    <p className="stat-label">Livreurs disponibles</p>
                    <p className="stat-value">{stats.availableLivreurs}</p>
                </article>
            </section>

            <section className="content-grid">
                <article className="card">
                    <div className="card-header">
                        <h2>Repartition des statuts</h2>
                        <span className="badge neutral">{stats.activeClients} clients actifs</span>
                    </div>
                    <div className="card-body chart-body">
                        {stats.chartData.length === 0 ? (
                            <div className="empty-state">Aucune donnee a afficher.</div>
                        ) : (
                            <ResponsiveContainer width="100%" height={320} minWidth={0}>
                                <PieChart>
                                    <Pie data={stats.chartData} dataKey="value" nameKey="name" outerRadius={95}>
                                        {stats.chartData.map((entry) => (
                                            <Cell key={entry.name} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </article>

                <article className="card">
                    <div className="card-header">
                        <h2>Activite recente</h2>
                    </div>
                    <div className="card-body">
                        {stats.recentColis.length === 0 ? (
                            <div className="empty-state">Aucun colis recent.</div>
                        ) : (
                            <ul className="activity-list">
                                {stats.recentColis.map((item) => (
                                    <li className="activity-item" key={item.id}>
                                        <strong>{item.nom}</strong>
                                        <span className="cell-muted">{item.client_nom || `Client #${item.client_id}`} vers {item.lieu_livraison}</span>
                                        <span className="cell-muted">{formatDate(item.created_at)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </article>
            </section>
        </>
    );
};

export default DashboardPage;
