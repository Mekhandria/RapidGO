import React, { useState, useEffect } from 'react';
import { Truck, AlertCircle, PlusCircle, Edit, Trash2, CheckCircle, XCircle, Clock, MapPin } from 'lucide-react';
import axios from 'axios';

// --- Dépendances internes intégrées temporairement ---

// Contenu de src/services/api.js (Simulé)
const API_URL = 'http://localhost:5000/api';
const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });
const handleError = (error) => { console.error("Erreur API:", error.response ? error.response.data : error.message); throw error; };

// Fonctions CRUD simulées pour les livreurs
const getAllLivreurs = async () => { try { const response = await api.get('/livreurs'); return response.data; } catch (error) { handleError(error); } };
const addLivreur = async (livreurData) => { try { const response = await api.post('/livreurs', livreurData); return response.data; } catch (error) { handleError(error); } };
const updateLivreur = async (id, livreurData) => { try { const response = await api.put(`/livreurs/${id}`, livreurData); return response.data; } catch (error) { handleError(error); } };
const deleteLivreur = async (id) => { try { await api.delete(`/livreurs/${id}`); } catch (error) { handleError(error); } };

// Contenu de src/components/Alert.jsx (Intégré temporairement)
const Alert = ({ type, message, onClose }) => {
    if (!message) return null;
    let icon, bgColor, borderColor, textColor;
    switch (type) {
        case 'success': icon = CheckCircle; bgColor = 'bg-green-100'; borderColor = 'border-green-500'; textColor = 'text-green-700'; break;
        case 'error': icon = XCircle; bgColor = 'bg-red-100'; borderColor = 'border-red-500'; textColor = 'text-red-700'; break;
        default: icon = AlertCircle; bgColor = 'bg-blue-100'; borderColor = 'border-blue-500'; textColor = 'text-blue-700'; break;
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

// Contenu de src/components/LoadingIndicator.jsx (Intégré temporairement)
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
// --- Fin des dépendances internes intégrées temporairement ---


// Constantes de style
const PRIMARY_COLOR = '#0A0F1F';
const ACCENT_COLOR = '#FFCC33';

// ------------------------------------
// 1. Composant Formulaire d'Ajout/Édition
// ------------------------------------
const LivreurForm = ({ livreurToEdit, onSave, onCancel }) => {
    const isEditing = !!livreurToEdit;
    const initialLivreurState = livreurToEdit || { 
        nom: '', 
        email: '', 
        telephone: '', 
        vehicule: 'Moto',
        statut: 'Disponible' 
    };

    const [livreur, setLivreur] = useState(initialLivreurState);
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setLivreur(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (isEditing) {
                await updateLivreur(livreur.id, livreur);
            } else {
                await addLivreur(livreur);
            }
            onSave(isEditing ? 'success' : 'add_success');
        } catch (error) {
            onSave(isEditing ? 'error_update' : 'error_add');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border-t-4" style={{ borderColor: ACCENT_COLOR }}>
            <h2 className="text-xl font-semibold mb-4" style={{ color: PRIMARY_COLOR }}>
                {isEditing ? `Modifier Livreur #${livreur.id}` : 'Ajouter un Nouveau Livreur'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    type="text"
                    name="nom"
                    value={livreur.nom}
                    onChange={handleChange}
                    placeholder="Nom Complet"
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2"
                    style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                />
                <input
                    type="email"
                    name="email"
                    value={livreur.email}
                    onChange={handleChange}
                    placeholder="Email"
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2"
                    style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                />
                <input
                    type="tel"
                    name="telephone"
                    value={livreur.telephone}
                    onChange={handleChange}
                    placeholder="Téléphone"
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2"
                    style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                />
                
                {/* Champ Véhicule */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                    <select
                        name="vehicule"
                        value={livreur.vehicule}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        required
                    >
                        <option value="Moto">Moto</option>
                        <option value="Voiture">Voiture</option>
                        <option value="Camionnette">Camionnette</option>
                    </select>

                    {/* Champ Statut */}
                    <select
                        name="statut"
                        value={livreur.statut}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        required
                    >
                        <option value="Disponible">Disponible</option>
                        <option value="En Livraison">En Livraison</option>
                        <option value="Hors Service">Hors Service</option>
                    </select>
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg font-medium hover:bg-gray-400 transition"
                        disabled={isSaving}
                    >
                        Annuler
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 text-white rounded-lg font-medium transition"
                        style={{ backgroundColor: PRIMARY_COLOR, opacity: isSaving ? 0.7 : 1 }}
                        disabled={isSaving}
                    >
                        {isSaving ? 'Sauvegarde...' : (isEditing ? 'Sauvegarder les Modifications' : 'Ajouter Livreur')}
                    </button>
                </div>
            </form>
        </div>
    );
};

// ------------------------------------
// 2. Composant Liste des Livreurs
// ------------------------------------
const LivreurList = ({ livreurs, onEdit, onDelete }) => {
    
    // Fonction utilitaire pour le statut
    const getStatusStyle = (statut) => {
        switch (statut) {
            case 'Disponible':
                return { text: 'Disponible', color: 'text-green-600', bg: 'bg-green-100', icon: CheckCircle };
            case 'En Livraison':
                return { text: 'En Livraison', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: Clock };
            case 'Hors Service':
                return { text: 'Hors Service', color: 'text-red-600', bg: 'bg-red-100', icon: XCircle };
            default:
                return { text: 'Inconnu', color: 'text-gray-600', bg: 'bg-gray-100', icon: AlertCircle };
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4" style={{ color: PRIMARY_COLOR }}>Liste des Livreurs ({livreurs.length})</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom & Contact</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Véhicule</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {livreurs.map((livreur) => {
                            const status = getStatusStyle(livreur.statut);
                            return (
                                <tr key={livreur.id} className="hover:bg-gray-50 transition duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{livreur.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                        <p className="font-semibold">{livreur.nom}</p>
                                        <p className="text-xs text-gray-500">{livreur.email}</p>
                                        <p className="text-xs text-gray-400">{livreur.telephone}</p>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 flex items-center">
                                        <Truck size={16} className="mr-2 text-gray-400"/> {livreur.vehicule}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${status.bg} ${status.color}`}>
                                            <status.icon size={12} className="mr-1" />
                                            {status.text}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button 
                                            onClick={() => onEdit(livreur)}
                                            className="text-blue-600 hover:text-blue-900 transition p-1 rounded-full hover:bg-blue-100"
                                            aria-label={`Éditer ${livreur.nom}`}
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button 
                                            onClick={() => onDelete(livreur.id)}
                                            className="text-red-600 hover:text-red-900 transition p-1 rounded-full hover:bg-red-100"
                                            aria-label={`Supprimer ${livreur.nom}`}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {livreurs.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                    <Truck size={30} className="mx-auto mb-2" />
                    <p>Aucun livreur trouvé. Ajoutez le premier livreur pour commencer.</p>
                </div>
            )}
        </div>
    );
};

// ------------------------------------
// 3. Composant Principal de la Page
// ------------------------------------
const LivreursPage = () => {
    const [livreurs, setLivreurs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [alertMessage, setAlertMessage] = useState(null);
    const [alertType, setAlertType] = useState('success');
    const [livreurToEdit, setLivreurToEdit] = useState(null);
    const [showForm, setShowForm] = useState(false);

    // Messages d'alerte prédéfinis
    const alerts = {
        fetch_error: "Erreur lors du chargement des livreurs. Le serveur est peut-être inaccessible.",
        add_success: "Nouveau livreur ajouté avec succès!",
        success: "Livreur mis à jour avec succès!",
        delete_success: "Livreur supprimé avec succès.",
        error_add: "Erreur lors de l'ajout du livreur.",
        error_update: "Erreur lors de la modification du livreur.",
        error_delete: "Erreur lors de la suppression du livreur.",
    };

    // Fonction pour charger les données
    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getAllLivreurs();
            // Assignation d'un ID temporaire si l'API ne le fournit pas (pour la clé React)
            const livreursWithId = data.map((l, index) => ({...l, id: l.id || index + 1}));
            setLivreurs(livreursWithId);
        } catch (err) {
            setError(alerts.fetch_error);
            setAlertType('error');
        } finally {
            setIsLoading(false);
        }
    };

    // Charger les données au premier rendu
    useEffect(() => {
        fetchData();
    }, []);

    // Gérer l'état de l'alerte suite à une opération CRUD
    const handleSave = (type) => {
        setAlertType(type.includes('error') ? 'error' : 'success');
        setAlertMessage(alerts[type]);
        setLivreurToEdit(null);
        setShowForm(false);
        fetchData(); // Recharger les données pour refléter les changements
    };

    // Gérer la suppression
    const handleDelete = async (id) => {
        // Utiliser une modal custom ou un simple confirm dans le contexte actuel
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer le livreur #${id} ?`)) {
            try {
                await deleteLivreur(id);
                handleSave('delete_success');
            } catch (error) {
                setAlertType('error');
                setAlertMessage(alerts.error_delete);
            }
        }
    };
    
    // Gérer l'édition
    const handleEdit = (livreur) => {
        setLivreurToEdit(livreur);
        setShowForm(true);
        setAlertMessage(null);
    };

    const handleOpenForm = () => {
        setLivreurToEdit(null);
        setShowForm(true);
        setAlertMessage(null);
    };


    return (
        <div className="h-full space-y-8 p-4 sm:p-6 lg:p-8 bg-gray-50">
            <h1 className="text-4xl font-extrabold flex items-center" style={{ color: PRIMARY_COLOR }}>
                <Truck size={32} className="inline mr-3 text-gray-700" />
                Gestion des Livreurs
            </h1>
            
            {/* Affichage des alertes */}
            {alertMessage && <Alert type={alertType} message={alertMessage} onClose={() => setAlertMessage(null)} />}

            {isLoading ? (
                <LoadingIndicator />
            ) : (
                <div className="space-y-6">
                    {/* Bouton pour ouvrir le formulaire d'ajout */}
                    <div className="flex justify-end">
                        <button 
                            onClick={handleOpenForm}
                            className="flex items-center px-6 py-3 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition duration-200"
                            style={{ backgroundColor: ACCENT_COLOR, color: PRIMARY_COLOR }}
                        >
                            <PlusCircle size={20} className="mr-2" />
                            Ajouter un Livreur
                        </button>
                    </div>

                    {/* Affichage conditionnel du Formulaire */}
                    {showForm && (
                        <LivreurForm 
                            livreurToEdit={livreurToEdit}
                            onSave={handleSave}
                            onCancel={() => setShowForm(false)}
                        />
                    )}
                    
                    {/* Liste des livreurs */}
                    <LivreurList 
                        livreurs={livreurs} 
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            )}
        </div>
    );
};

export default LivreursPage;