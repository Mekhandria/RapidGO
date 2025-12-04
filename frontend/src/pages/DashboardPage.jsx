import React, { useState, useEffect } from 'react';
// Imports nécessaires pour les composants React et les outils de visualisation de données
import { 
    Package, CheckCircle, Truck as TruckIcon, Clock, Users, Loader, XCircle, 
    TrendingUp, Activity
} from 'lucide-react';
import { 
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import axios from 'axios';
// Remplacement de 'moment' par une fonction utilitaire native
// import moment from 'moment'; // Erreur de résolution: Remplacé par formatRelativeTime

// Fonction utilitaire pour le formatage du temps relatif (remplace moment().fromNow())
const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "à l'instant";
    if (diffInSeconds < 3600) return `il y a ${Math.floor(diffInSeconds / 60)} minutes`;
    if (diffInSeconds < 86400) return `il y a ${Math.floor(diffInSeconds / 3600)} heures`;
    
    // Pour les dates plus anciennes, utiliser un formatage simple
    const dayDiff = Math.floor(diffInSeconds / 86400);
    if (dayDiff < 30) return `il y a ${dayDiff} jours`;
    
    return new Intl.DateTimeFormat('fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric'
    }).format(date);
};

// --- Contenu de src/services/api.js (Intégré temporairement) ---
const API_URL = 'http://localhost:5000/api';
const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });
const handleError = (error) => { console.error("Erreur API:", error.response ? error.response.data : error.message); throw error; };
export const getAll = async (endpoint) => { try { const response = await api.get(`/${endpoint}`); return response.data; } catch (error) { handleError(error); } };
export const getMultiple = async (endpoints) => {
    try {
        const requests = endpoints.map(endpoint => api.get(`/${endpoint}`));
        const responses = await Promise.all(requests);
        return responses.map(response => response.data);
    } catch (error) {
        handleError(error);
    }
};

// --- Contenu de src/components/Alert.jsx (Intégré temporairement) ---
const Alert = ({ type, message, onClose }) => {
    if (!message) return null;
    let icon, bgColor, borderColor, textColor;
    switch (type) {
        case 'success': icon = CheckCircle; bgColor = 'bg-green-100'; borderColor = 'border-green-500'; textColor = 'text-green-700'; break;
        case 'error': icon = XCircle; bgColor = 'bg-red-100'; borderColor = 'border-red-500'; textColor = 'text-red-700'; break;
        case 'warning': icon = Activity; bgColor = 'bg-yellow-100'; borderColor = 'border-yellow-500'; textColor = 'text-yellow-700'; break;
        default: icon = Activity; bgColor = 'bg-blue-100'; borderColor = 'border-blue-500'; textColor = 'text-blue-700'; break;
    }
    const IconComponent = icon;
    return (
        <div className={`flex items-center justify-between p-4 mb-4 rounded-xl border-l-4 shadow-lg ${bgColor} ${borderColor} ${textColor}`} role="alert">
            <div className="flex items-center">
                <IconComponent className="h-5 w-5 mr-3 flex-shrink-0" />
                <p className="font-medium text-sm sm:text-base">{message}</p>
            </div>
            {onClose && (
                <button onClick={onClose} className={`ml-4 p-1 rounded-full hover:opacity-75 transition-opacity`} aria-label="Fermer l'alerte">
                    <XCircle className="h-4 w-4" />
                </button>
            )}
        </div>
    );
};

// --- Contenu de src/components/LoadingIndicator.jsx (Intégré temporairement) ---
const LoadingIndicator = () => {
    const ACCENT_COLOR = '#FFCC33';
    return (
        <div className="flex justify-center items-center py-8">
            <div 
                className="w-10 h-10 border-4 rounded-full animate-spin"
                style={{
                    borderTopColor: ACCENT_COLOR,
                    borderColor: 'rgba(10, 15, 31, 0.2)',
                }}
                role="status"
            >
                <span className="sr-only">Chargement...</span>
            </div>
        </div>
    );
};


// Constantes de style
const ACCENT_COLOR_TEXT = 'text-[#FFCC33]';
const PRIMARY_COLOR_BG = 'bg-[#0A0F1F]';
const PRIMARY_COLOR_TEXT = 'text-[#0A0F1F]';

// Couleurs pour le PieChart
const PIE_COLORS = {
    'livre': '#059669',     // Vert
    'en cours': '#F59E0B',  // Jaune/Ambre
    'en attente': '#3B82F6',// Bleu
    'annule': '#EF4444',    // Rouge
};

// --- Composants Spécifiques au Dashboard ---

const StatCard = ({ title, value, icon: Icon, color, description }) => (
    <div className="bg-white p-6 rounded-xl shadow-lg border-l-4" style={{ borderColor: color }}>
        <div className="flex items-center justify-between">
            <div className={`p-3 rounded-full bg-opacity-10`} style={{ backgroundColor: color + '1A', color: color }}>
                <Icon size={24} />
            </div>
            <p className="text-3xl font-bold" style={{ color }}>{value}</p>
        </div>
        <div className="mt-4">
            <h3 className={`text-sm font-semibold uppercase tracking-wider text-gray-500`}>{title}</h3>
            <p className="text-xs text-gray-400 mt-1">{description}</p>
        </div>
    </div>
);

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-white p-3 border rounded-lg shadow-md text-sm">
                <p className={`font-semibold`} style={{ color: data.color }}>{data.name}</p>
                <p className="text-gray-700">Total : <span className="font-medium">{data.value}</span></p>
                <p className="text-gray-700">Pourcentage : <span className="font-medium">{data.percent.toFixed(1)}%</span></p>
            </div>
        );
    }
    return null;
};

// --- Composant principal de la Page ---

const DashboardPage = () => {
    const [stats, setStats] = useState({
        totalColis: 0,
        livreColis: 0,
        enCoursColis: 0,
        dispoLivreurs: 0,
        pieData: [],
        recentActivities: []
    });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fonction pour calculer les statistiques à partir des données brutes
    const calculateStats = (colisData, livreursData) => {
        const totalColis = colisData.length;
        const livreColis = colisData.filter(c => c.statut === 'livre').length;
        const enCoursColis = colisData.filter(c => c.statut === 'en cours').length;
        const enAttenteColis = colisData.filter(c => c.statut === 'en attente').length;
        const annuleColis = colisData.filter(c => c.statut === 'annule').length;
        
        const dispoLivreurs = livreursData.filter(l => l.statut === 'disponible').length;

        const statusCounts = {
            'Livré': livreColis,
            'En Cours': enCoursColis,
            'En Attente': enAttenteColis,
            'Annulé': annuleColis
        };

        const pieData = Object.keys(statusCounts)
            .filter(status => statusCounts[status] > 0) // N'afficher que les statuts existants
            .map(statusName => {
                const statusKey = statusName.toLowerCase().replace(' ', '_').replace('é', 'e');
                return {
                    name: statusName,
                    value: statusCounts[statusName],
                    percent: (statusCounts[statusName] / totalColis) * 100,
                    color: PIE_COLORS[statusKey]
                };
            });

        // Les 5 colis les plus récemment créés/mis à jour (tri par date_creation, le plus récent en premier)
        const recentActivities = colisData
            .sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation))
            .slice(0, 5);


        setStats({
            totalColis,
            livreColis,
            enCoursColis,
            dispoLivreurs,
            pieData,
            recentActivities
        });
    };

    // Fonction de chargement des données
    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Charger les colis et les livreurs
            const [colisData, livreursData] = await getMultiple(['colis', 'livreurs']);
            calculateStats(colisData, livreursData);
        } catch (err) {
            setError("Impossible de charger les données du tableau de bord.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Charger les données au premier rendu
    useEffect(() => {
        fetchData();
    }, []);
    
    // Fonction pour obtenir la couleur et l'icône de l'activité
    const getActivityDetails = (colis) => {
        switch (colis.statut) {
            case 'livre': return { icon: CheckCircle, color: 'text-green-600', text: 'Livré' };
            case 'en cours': return { icon: TruckIcon, color: 'text-yellow-600', text: 'En Cours' };
            case 'annule': return { icon: XCircle, color: 'text-red-600', text: 'Annulé' };
            case 'en attente':
            default: return { icon: Clock, color: 'text-blue-600', text: 'En Attente' };
        }
    }


    return (
        <div className="h-full space-y-8 p-4 sm:p-6 lg:p-8">
            <h1 className="text-4xl font-extrabold" style={{ color: '#0A0F1F' }}>
                Tableau de Bord
            </h1>
            
            {isLoading && <LoadingIndicator />}
            
            {error && (
                <Alert type="error" message={error} onClose={() => setError(null)} />
            )}

            {!isLoading && !error && (
                <div className="space-y-8">
                    
                    {/* 1. Cartes de Statistiques Générales */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <StatCard 
                            title="Total Colis" 
                            value={stats.totalColis} 
                            icon={Package} 
                            color="#0A0F1F" // Primaire
                            description="Nombre total de colis enregistrés."
                        />
                        <StatCard 
                            title="Colis Livrés" 
                            value={stats.livreColis} 
                            icon={CheckCircle} 
                            color="#059669" // Vert
                            description="Colis achevés avec succès."
                        />
                        <StatCard 
                            title="Colis en Cours" 
                            value={stats.enCoursColis} 
                            icon={TrendingUp} 
                            color="#F59E0B" // Jaune
                            description="Colis actuellement en transit."
                        />
                        <StatCard 
                            title="Livreurs Disponibles" 
                            value={stats.dispoLivreurs} 
                            icon={Users} 
                            color="#3B82F6" // Bleu
                            description="Personnel prêt pour de nouvelles livraisons."
                        />
                    </div>

                    {/* 2. Visualisation et Activité Récente */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Graphique de Distribution des Statuts */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg">
                            <h2 className="text-xl font-semibold mb-4" style={{ color: '#0A0F1F' }}>Distribution des Statuts de Colis</h2>
                            <div className="h-80 w-full">
                                {stats.totalColis > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={stats.pieData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={100}
                                                fill="#8884d8"
                                                labelLine={false}
                                                // Utiliser le label par défaut pour les petits écrans, ou une légende pour les grands
                                            >
                                                {
                                                    stats.pieData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))
                                                }
                                            </Pie>
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: '20px' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <p className="text-gray-500 text-center py-20">Aucune donnée de colis pour le graphique.</p>
                                )}
                            </div>
                        </div>

                        {/* Activité Récente */}
                        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-lg">
                            <h2 className="text-xl font-semibold mb-4 flex items-center" style={{ color: '#0A0F1F' }}>
                                <Activity size={20} className="mr-2 text-gray-700" />
                                Activité Récente
                            </h2>
                            <ul className="space-y-4">
                                {stats.recentActivities.length > 0 ? (
                                    stats.recentActivities.map((colis) => {
                                        const { icon: Icon, color, text } = getActivityDetails(colis);
                                        return (
                                            <li key={colis.id} className="flex items-start p-3 border rounded-lg hover:bg-gray-50 transition duration-150">
                                                <Icon size={18} className={`flex-shrink-0 mt-1 ${color}`} />
                                                <div className="ml-3 text-sm flex-grow">
                                                    <p className="font-medium text-gray-800">Colis #{colis.id}: <span className={color}>{text}</span></p>
                                                    <p className="text-gray-500 truncate">{colis.destination}</p>
                                                    <p className="text-xs text-gray-400 mt-1">Créé {formatRelativeTime(colis.date_creation)}</p>
                                                </div>
                                            </li>
                                        );
                                    })
                                ) : (
                                    <p className="text-gray-500 italic text-sm">Aucune activité récente à afficher.</p>
                                )}
                            </ul>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default DashboardPage;