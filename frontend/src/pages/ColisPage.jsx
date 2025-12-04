import React, { useState, useEffect } from 'react';
import { Package, PlusCircle, Edit, Trash2, Box, Send, Truck, Home, MapPin, CheckCircle, Clock, AlertCircle, XCircle } from 'lucide-react';
import axios from 'axios';

// --- Dépendances internes intégrées temporairement ---

// Contenu de src/services/api.js (Simulé)
const API_URL = 'http://localhost:5000/api';
const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });
const handleError = (error) => { console.error("Erreur API:", error.response ? error.response.data : error.message); throw error; };

// Fonctions CRUD simulées pour les colis
// NOTE: Les listes de clients et livreurs sont simulées ici pour le formulaire
const getAllColis = async () => { try { const response = await api.get('/colis'); return response.data; } catch (error) { handleError(error); } };
const addColis = async (colisData) => { try { const response = await api.post('/colis', colisData); return response.data; } catch (error) { handleError(error); } };
const updateColis = async (id, colisData) => { try { const response = await api.put(`/colis/${id}`, colisData); return response.data; } catch (error) { handleError(error); } };
const deleteColis = async (id) => { try { await api.delete(`/colis/${id}`); } catch (error) { handleError(error); } };

// Simulation de données pour les listes déroulantes (Clients/Livreurs)
const getClientsAndLivreurs = async () => {
    // Dans une vraie application, on ferait deux appels API distincts
    return {
        clients: [
            { id: 1, nom: 'Alice Dubois', adresse: '12 Rue de la Paix, Paris' },
            { id: 2, nom: 'Bob Martin', adresse: '34 Ave des Champs, Lyon' },
            { id: 3, nom: 'Carole Leroy', adresse: '56 Bd Voltaire, Marseille' },
        ],
        livreurs: [
            { id: 101, nom: 'David Dupont', vehicule: 'Moto' },
            { id: 102, nom: 'Eva Fournier', vehicule: 'Voiture' },
            { id: 103, nom: 'Frank Girard', vehicule: 'Camionnette' },
        ]
    };
};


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
const ColisForm = ({ colisToEdit, onSave, onCancel, clients, livreurs }) => {
    const isEditing = !!colisToEdit;
    const initialColisState = colisToEdit || { 
        description: '', 
        poids: 1, 
        adresseDepart: '', 
        adresseArrivee: '',
        expediteurId: '',
        destinataireId: '',
        livreurId: '',
        statut: 'Créé'
    };

    const [colis, setColis] = useState(initialColisState);
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setColis(prev => ({ 
            ...prev, 
            [name]: type === 'number' ? parseFloat(value) : value 
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (isEditing) {
                await updateColis(colis.id, colis);
            } else {
                // Pour un nouvel ajout, s'assurer que les IDs sont des strings (même si numériques)
                const newColisData = {
                    ...colis,
                    expediteurId: String(colis.expediteurId),
                    destinataireId: String(colis.destinataireId),
                    livreurId: colis.livreurId ? String(colis.livreurId) : null,
                };
                await addColis(newColisData);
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
                {isEditing ? `Modifier Colis #${colis.id}` : 'Enregistrer un Nouveau Colis'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Description et Poids */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                    <input
                        type="text"
                        name="description"
                        value={colis.description}
                        onChange={handleChange}
                        placeholder="Description du contenu (ex: Documents A4, Électronique fragile)"
                        required
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                    />
                    <div className="flex items-center w-full sm:w-1/3">
                        <input
                            type="number"
                            name="poids"
                            value={colis.poids}
                            onChange={handleChange}
                            placeholder="Poids (kg)"
                            min="0.1"
                            step="0.1"
                            required
                            className="w-full p-3 border border-gray-300 rounded-l-lg focus:ring-2"
                            style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        />
                        <span className="p-3 bg-gray-100 border border-l-0 border-gray-300 rounded-r-lg text-gray-500">kg</span>
                    </div>
                </div>

                {/* Expéditeur et Destinataire */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                    <select
                        name="expediteurId"
                        value={colis.expediteurId}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        required
                    >
                        <option value="">-- Choisir Expéditeur --</option>
                        {clients.map(c => (
                            <option key={`exp-${c.id}`} value={c.id}>{c.nom}</option>
                        ))}
                    </select>

                    <select
                        name="destinataireId"
                        value={colis.destinataireId}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        required
                    >
                        <option value="">-- Choisir Destinataire --</option>
                        {clients.map(c => (
                            <option key={`dest-${c.id}`} value={c.id}>{c.nom}</option>
                        ))}
                    </select>
                </div>

                {/* Adresses */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                    <div className="flex items-center w-full">
                        <Home size={20} className="text-gray-400 ml-3 absolute"/>
                        <input
                            type="text"
                            name="adresseDepart"
                            value={colis.adresseDepart}
                            onChange={handleChange}
                            placeholder="Adresse de Départ"
                            required
                            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2"
                            style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        />
                    </div>
                    <div className="flex items-center w-full">
                        <MapPin size={20} className="text-gray-400 ml-3 absolute"/>
                        <input
                            type="text"
                            name="adresseArrivee"
                            value={colis.adresseArrivee}
                            onChange={handleChange}
                            placeholder="Adresse d'Arrivée"
                            required
                            className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2"
                            style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        />
                    </div>
                </div>

                {/* Assignation Livreur et Statut */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                    <select
                        name="livreurId"
                        value={colis.livreurId}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                    >
                        <option value="">-- Assignation Livreur (Optionnel) --</option>
                        {livreurs.map(l => (
                            <option key={`livr-${l.id}`} value={l.id}>{l.nom} ({l.vehicule})</option>
                        ))}
                    </select>
                    
                    {isEditing && (
                        <select
                            name="statut"
                            value={colis.statut}
                            onChange={handleChange}
                            className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2"
                            style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                            required
                        >
                            <option value="Créé">Créé</option>
                            <option value="En Ramassage">En Ramassage</option>
                            <option value="En Transit">En Transit</option>
                            <option value="Livré">Livré</option>
                            <option value="Annulé">Annulé</option>
                        </select>
                    )}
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
                        {isSaving ? 'Sauvegarde...' : (isEditing ? 'Sauvegarder les Modifications' : 'Enregistrer Colis')}
                    </button>
                </div>
            </form>
        </div>
    );
};

// ------------------------------------
// 2. Composant Liste des Colis
// ------------------------------------
const ColisList = ({ colisList, onEdit, onDelete, clients, livreurs }) => {
    
    // Fonction utilitaire pour le statut
    const getStatusStyle = (statut) => {
        switch (statut) {
            case 'Créé': return { text: 'Créé', color: 'text-gray-600', bg: 'bg-gray-100', icon: Box };
            case 'En Ramassage': return { text: 'En Ramassage', color: 'text-blue-600', bg: 'bg-blue-100', icon: Clock };
            case 'En Transit': return { text: 'En Transit', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: Truck };
            case 'Livré': return { text: 'Livré', color: 'text-green-600', bg: 'bg-green-100', icon: CheckCircle };
            case 'Annulé': return { text: 'Annulé', color: 'text-red-600', bg: 'bg-red-100', icon: XCircle };
            default: return { text: 'Inconnu', color: 'text-gray-600', bg: 'bg-gray-100', icon: AlertCircle };
        }
    };
    
    const getClientName = (id) => clients.find(c => String(c.id) === String(id))?.nom || 'Client Inconnu';
    const getLivreurName = (id) => livreurs.find(l => String(l.id) === String(id))?.nom || 'Non Assigné';

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4" style={{ color: PRIMARY_COLOR }}>Liste des Colis ({colisList.length})</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description & Poids</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expéditeur & Destinataire</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Livreur</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {colisList.map((colis) => {
                            const status = getStatusStyle(colis.statut);
                            return (
                                <tr key={colis.id} className="hover:bg-gray-50 transition duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{colis.id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-800">
                                        <p className="font-semibold">{colis.description}</p>
                                        <p className="text-xs text-gray-500 mt-1">{colis.poids} kg</p>
                                        <p className="text-xs text-gray-400 mt-2 flex items-center"><Home size={12} className="mr-1"/> Départ: {colis.adresseDepart}</p>
                                        <p className="text-xs text-gray-400 flex items-center"><MapPin size={12} className="mr-1"/> Arrivée: {colis.adresseArrivee}</p>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                                        <p className="font-medium text-sm text-gray-900 flex items-center"><Send size={14} className="mr-2 text-blue-500"/>{getClientName(colis.expediteurId)}</p>
                                        <p className="font-medium text-sm text-gray-900 mt-2 flex items-center"><MapPin size={14} className="mr-2 text-orange-500"/>{getClientName(colis.destinataireId)}</p>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        <span className="flex items-center">
                                            <Truck size={16} className={`mr-2 ${colis.livreurId ? 'text-gray-500' : 'text-red-300'}`}/> 
                                            {getLivreurName(colis.livreurId)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${status.bg} ${status.color}`}>
                                            <status.icon size={12} className="mr-1" />
                                            {status.text}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button 
                                            onClick={() => onEdit(colis)}
                                            className="text-blue-600 hover:text-blue-900 transition p-1 rounded-full hover:bg-blue-100"
                                            aria-label={`Éditer Colis #${colis.id}`}
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button 
                                            onClick={() => onDelete(colis.id)}
                                            className="text-red-600 hover:text-red-900 transition p-1 rounded-full hover:bg-red-100"
                                            aria-label={`Supprimer Colis #${colis.id}`}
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
            {colisList.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                    <Package size={30} className="mx-auto mb-2" />
                    <p>Aucun colis n'a été enregistré. Ajoutez le premier colis pour commencer.</p>
                </div>
            )}
        </div>
    );
};

// ------------------------------------
// 3. Composant Principal de la Page
// ------------------------------------
const ColisPage = () => {
    const [colisList, setColisList] = useState([]);
    const [clients, setClients] = useState([]);
    const [livreurs, setLivreurs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [alertMessage, setAlertMessage] = useState(null);
    const [alertType, setAlertType] = useState('success');
    const [colisToEdit, setColisToEdit] = useState(null);
    const [showForm, setShowForm] = useState(false);

    // Messages d'alerte prédéfinis
    const alerts = {
        fetch_error: "Erreur lors du chargement des données. Le serveur est peut-être inaccessible.",
        add_success: "Nouveau colis enregistré avec succès!",
        success: "Colis mis à jour avec succès!",
        delete_success: "Colis supprimé avec succès.",
        error_add: "Erreur lors de l'enregistrement du colis.",
        error_update: "Erreur lors de la modification du colis.",
        error_delete: "Erreur lors de la suppression du colis.",
    };

    // Fonction pour charger toutes les données (colis, clients, livreurs)
    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // 1. Charger les listes de support
            const { clients: fetchedClients, livreurs: fetchedLivreurs } = await getClientsAndLivreurs();
            setClients(fetchedClients);
            setLivreurs(fetchedLivreurs);
            
            // 2. Charger les colis
            const data = await getAllColis();
            // Assignation d'un ID temporaire si l'API ne le fournit pas
            const colisWithId = data.map((c, index) => ({...c, id: c.id || index + 1}));
            setColisList(colisWithId);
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
        setColisToEdit(null);
        setShowForm(false);
        fetchData(); // Recharger les données pour refléter les changements
    };

    // Gérer la suppression
    const handleDelete = async (id) => {
        // Utiliser une modal custom ou un simple confirm dans le contexte actuel
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer le colis #${id} ?`)) {
            try {
                await deleteColis(id);
                handleSave('delete_success');
            } catch (error) {
                setAlertType('error');
                setAlertMessage(alerts.error_delete);
            }
        }
    };
    
    // Gérer l'édition
    const handleEdit = (colis) => {
        setColisToEdit(colis);
        setShowForm(true);
        setAlertMessage(null);
    };

    const handleOpenForm = () => {
        setColisToEdit(null);
        setShowForm(true);
        setAlertMessage(null);
    };


    return (
        <div className="h-full space-y-8 p-4 sm:p-6 lg:p-8 bg-gray-50">
            <h1 className="text-4xl font-extrabold flex items-center" style={{ color: PRIMARY_COLOR }}>
                <Package size={32} className="inline mr-3 text-gray-700" />
                Gestion des Colis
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
                            Enregistrer un Colis
                        </button>
                    </div>

                    {/* Affichage conditionnel du Formulaire */}
                    {showForm && (
                        <ColisForm 
                            colisToEdit={colisToEdit}
                            onSave={handleSave}
                            onCancel={() => setShowForm(false)}
                            clients={clients}
                            livreurs={livreurs}
                        />
                    )}
                    
                    {/* Liste des colis */}
                    <ColisList 
                        colisList={colisList} 
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        clients={clients}
                        livreurs={livreurs}
                    />
                </div>
            )}
        </div>
    );
};

export default ColisPage;