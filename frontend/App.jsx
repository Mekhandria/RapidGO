import React, { useState, useEffect, useCallback } from 'react';
import { Package, PlusCircle, Edit, Trash2, Box, Send, Truck, Home, MapPin, CheckCircle, Clock, AlertCircle, XCircle, Home as HomeIcon, Users, Settings, BarChart3, User, X, AlertTriangle } from 'lucide-react';
import axios from 'axios';

// --- Configuration et Constantes ---
const PRIMARY_COLOR = '#0A0F1F'; // Noir profond / Bleu marine foncé
const ACCENT_COLOR = '#FFCC33'; // Jaune vif / Or

// --- 0. Dépendances API simulées ---
// Dans un vrai projet, ce code serait dans un dossier "services" ou "api".

const API_URL = 'http://localhost:5000/api';
// Initialisation de l'instance Axios
const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });
const handleError = (error) => { console.error("Erreur API:", error.response ? error.response.data : error.message); throw error; };

// Fonctions CRUD simulées (Livreurs)
const getAllLivreurs = async () => { try { const response = await api.get('/livreurs'); return response.data; } catch (error) { handleError(error); } };
const addLivreur = async (data) => { try { const response = await api.post('/livreurs', data); return response.data; } catch (error) { handleError(error); } };
const updateLivreur = async (id, data) => { try { const response = await api.put(`/livreurs/${id}`, data); return response.data; } catch (error) { handleError(error); } };
const deleteLivreur = async (id) => { try { await api.delete(`/livreurs/${id}`); } catch (error) { handleError(error); } };

// Fonctions CRUD simulées (Colis)
const getAllColis = async () => { try { const response = await api.get('/colis'); return response.data; } catch (error) { handleError(error); } };
const addColis = async (colisData) => { try { const response = await api.post('/colis', colisData); return response.data; } catch (error) { handleError(error); } };
const updateColis = async (id, colisData) => { try { const response = await api.put(`/colis/${id}`, colisData); return response.data; } catch (error) { handleError(error); } };
const deleteColis = async (id) => { try { await api.delete(`/colis/${id}`); } catch (error) { handleError(error); } };

// Simulation de données pour les listes déroulantes (Clients/Livreurs)
const getClientsAndLivreurs = async () => {
    // Simuler le délai de l'API
    await new Promise(resolve => setTimeout(resolve, 300));
    // NOTE: Ces données sont simulées et devraient venir d'une API Clients/Utilisateurs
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

// --- 1. Composants Utilitaire (normalement dans un dossier "components") ---

/**
 * Composant réutilisable pour afficher des messages d'alerte.
 */
const Alert = ({ type, message, onClose }) => {
    if (!message) return null;
    let icon, bgColor, borderColor, textColor;
    switch (type) {
        case 'success': icon = CheckCircle; bgColor = 'bg-green-100'; borderColor = 'border-green-500'; textColor = 'text-green-700'; break;
        case 'error': icon = XCircle; bgColor = 'bg-red-100'; borderColor = 'border-red-500'; textColor = 'text-red-700'; break;
        case 'warning': icon = AlertTriangle; bgColor = 'bg-yellow-100'; borderColor = 'border-yellow-500'; textColor = 'text-yellow-700'; break;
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
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
};

/**
 * Indicateur de chargement stylisé.
 */
const LoadingIndicator = () => {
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

// ------------------------------------
// 2. LivreurPage Module (normalement dans /src/pages/LivreurPage.jsx)
// ------------------------------------

// Composant Enfant: Formulaire Livreur
const LivreurForm = ({ livreurToEdit, onSave, onCancel }) => {
    const isEditing = !!livreurToEdit;
    const initialLivreurState = livreurToEdit || { nom: '', email: '', telephone: '', vehicule: '' };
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
                {/* Nom et Email */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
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
                        placeholder="Adresse E-mail"
                        required
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                    />
                </div>
                
                {/* Téléphone et Véhicule */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                    <input
                        type="tel"
                        name="telephone"
                        value={livreur.telephone}
                        onChange={handleChange}
                        placeholder="Numéro de Téléphone"
                        required
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                    />
                    <select
                        name="vehicule"
                        value={livreur.vehicule}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2"
                        style={{'--tw-ring-color': ACCENT_COLOR + '80'}}
                        required
                    >
                        <option value="">-- Choisir Véhicule --</option>
                        <option value="Moto">Moto</option>
                        <option value="Voiture">Voiture</option>
                        <option value="Camionnette">Camionnette</option>
                        <option value="Vélo">Vélo</option>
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
                        {isSaving ? 'Sauvegarde...' : (isEditing ? 'Sauvegarder' : 'Ajouter Livreur')}
                    </button>
                </div>
            </form>
        </div>
    );
};

// Composant Enfant: Liste Livreur
const LivreurList = ({ livreursList, onEdit, onDelete }) => {
    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4" style={{ color: PRIMARY_COLOR }}>Liste des Livreurs ({livreursList.length})</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom & Contact</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Véhicule</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {livreursList.map((livreur) => (
                            <tr key={livreur.id} className="hover:bg-gray-50 transition duration-150">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{livreur.id}</td>
                                <td className="px-6 py-4 text-sm text-gray-800">
                                    <p className="font-semibold">{livreur.nom}</p>
                                    <p className="text-xs text-gray-500">{livreur.email}</p>
                                    <p className="text-xs text-gray-500">{livreur.telephone}</p>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                    <Truck size={16} className="inline mr-2 text-gray-500"/>
                                    {livreur.vehicule}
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
                        ))}
                    </tbody>
                </table>
            </div>
            {livreursList.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                    <User size={30} className="mx-auto mb-2" />
                    <p>Aucun livreur n'a été enregistré.</p>
                </div>
            )}
        </div>
    );
};

// Composant Principal: LivreurPage
const LivreurPage = () => {
    const [livreursList, setLivreursList] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [alertMessage, setAlertMessage] = useState(null);
    const [alertType, setAlertType] = useState('success');
    const [livreurToEdit, setLivreurToEdit] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const alerts = {
        fetch_error: "Erreur lors du chargement des données. Le serveur est peut-être inaccessible.",
        add_success: "Nouveau livreur ajouté avec succès!",
        success: "Livreur mis à jour avec succès!",
        delete_success: "Livreur supprimé avec succès.",
        error_add: "Erreur lors de l'ajout du livreur.",
        error_update: "Erreur lors de la modification du livreur.",
        error_delete: "Erreur lors de la suppression du livreur.",
    };

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await getAllLivreurs();
            const livreursWithId = data.map((l, index) => ({...l, id: l.id || index + 1}));
            setLivreursList(livreursWithId);
        } catch (err) {
            setAlertType('error');
            setAlertMessage(alerts.fetch_error);
        } finally {
            setIsLoading(false);
        }
    }, [alerts.fetch_error]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSave = (type) => {
        setAlertType(type.includes('error') ? 'error' : 'success');
        setAlertMessage(alerts[type]);
        setLivreurToEdit(null);
        setShowForm(false);
        fetchData(); 
    };

    const handleDelete = async (id) => {
        // NOTE: Utiliser un composant Modale custom en production au lieu de confirm()
        if (confirm(`Êtes-vous sûr de vouloir supprimer le livreur #${id} ?`)) {
            try {
                await deleteLivreur(id);
                handleSave('delete_success');
            } catch (error) {
                setAlertType('error');
                setAlertMessage(alerts.error_delete);
            }
        }
    };
    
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
                <Users size={32} className="inline mr-3 text-gray-700" />
                Gestion des Livreurs
            </h1>
            
            {alertMessage && <Alert type={alertType} message={alertMessage} onClose={() => setAlertMessage(null)} />}

            {isLoading ? (
                <LoadingIndicator />
            ) : (
                <div className="space-y-6">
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

                    {showForm && (
                        <LivreurForm 
                            livreurToEdit={livreurToEdit}
                            onSave={handleSave}
                            onCancel={() => setShowForm(false)}
                        />
                    )}
                    
                    <LivreurList 
                        livreursList={livreursList} 
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>
            )}
        </div>
    );
};

// ------------------------------------
// 3. ColisPage Module (normalement dans /src/pages/ColisPage.jsx)
// ------------------------------------

// Composant Enfant: Formulaire Colis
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
                // Conversion des IDs en chaîne de caractères pour l'API simulée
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
                            <option key={`livr-${l.id}`} value={l.id}>{l.nom}</option>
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

// Composant Enfant: Liste Colis
const ColisList = ({ colisList, onEdit, onDelete, clients, livreurs }) => {
    
    // Fonction pour déterminer le style en fonction du statut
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
    
    // Fonctions pour trouver les noms des clients/livreurs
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

// Composant Principal: ColisPage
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

    const alerts = {
        fetch_error: "Erreur lors du chargement des données. Le serveur est peut-être inaccessible.",
        add_success: "Nouveau colis enregistré avec succès!",
        success: "Colis mis à jour avec succès!",
        delete_success: "Colis supprimé avec succès.",
        error_add: "Erreur lors de l'enregistrement du colis.",
        error_update: "Erreur lors de la modification du colis.",
        error_delete: "Erreur lors de la suppression du colis.",
    };

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Charger les données de support (Clients et Livreurs)
            const { clients: fetchedClients, livreurs: fetchedLivreurs } = await getClientsAndLivreurs();
            setClients(fetchedClients);
            setLivreurs(fetchedLivreurs);
            
            // Charger les données de colis
            const data = await getAllColis();
            const colisWithId = data.map((c, index) => ({...c, id: c.id || index + 1}));
            setColisList(colisWithId);
        } catch (err) {
            setError(alerts.fetch_error);
            setAlertType('error');
        } finally {
            setIsLoading(false);
        }
    }, [alerts.fetch_error]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSave = (type) => {
        setAlertType(type.includes('error') ? 'error' : 'success');
        setAlertMessage(alerts[type]);
        setColisToEdit(null);
        setShowForm(false);
        fetchData(); // Recharger les données après la sauvegarde
    };

    const handleDelete = async (id) => {
        // NOTE: Utiliser un composant Modale custom en production au lieu de confirm()
        if (confirm(`Êtes-vous sûr de vouloir supprimer le colis #${id} ?`)) {
            try {
                await deleteColis(id);
                handleSave('delete_success');
            } catch (error) {
                setAlertType('error');
                setAlertMessage(alerts.error_delete);
            }
        }
    };
    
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
            
            {alertMessage && <Alert type={alertType} message={alertMessage} onClose={() => setAlertMessage(null)} />}
            {error && <Alert type="error" message={error} onClose={() => setError(null)} />}


            {isLoading ? (
                <LoadingIndicator />
            ) : (
                <div className="space-y-6">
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

                    {showForm && (
                        <ColisForm 
                            colisToEdit={colisToEdit}
                            onSave={handleSave}
                            onCancel={() => setShowForm(false)}
                            clients={clients}
                            livreurs={livreurs}
                        />
                    )}
                    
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


// ------------------------------------
// 4. DashboardPage Module (normalement dans /src/pages/DashboardPage.jsx)
// ------------------------------------
const DashboardPage = () => {
    // Simuler des données de tableau de bord
    const stats = [
        { name: "Total Colis", value: 452, icon: Box, color: "text-blue-500", bgColor: "bg-blue-50" },
        { name: "Colis en Transit", value: 120, icon: Truck, color: "text-yellow-500", bgColor: "bg-yellow-50" },
        { name: "Livreurs Actifs", value: 15, icon: Users, color: "text-green-500", bgColor: "bg-green-50" },
        { name: "Colis Livrés (Aujourd'hui)", value: 58, icon: CheckCircle, color: "text-purple-500", bgColor: "bg-purple-50" },
    ];

    return (
        <div className="h-full space-y-8 p-4 sm:p-6 lg:p-8 bg-gray-50">
            <h1 className="text-4xl font-extrabold flex items-center" style={{ color: PRIMARY_COLOR }}>
                <BarChart3 size={32} className="inline mr-3 text-gray-700" />
                Tableau de Bord
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.name} className="bg-white p-5 rounded-xl shadow-lg hover:shadow-xl transition duration-300">
                        <div className="flex items-center">
                            <div className={`p-3 rounded-full ${stat.bgColor} mr-4`}>
                                <stat.icon size={24} className={stat.color} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                                <p className="text-3xl font-bold" style={{ color: PRIMARY_COLOR }}>{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg">
                    <h2 className="text-xl font-semibold mb-4" style={{ color: PRIMARY_COLOR }}>Activité Récente</h2>
                    <ul className="space-y-4">
                        <li className="flex items-center text-sm text-gray-700"><CheckCircle size={16} className="mr-2 text-green-500"/> Le colis #1234 a été livré à Lyon.</li>
                        <li className="flex items-center text-sm text-gray-700"><PlusCircle size={16} className="mr-2 text-blue-500"/> Nouveau colis #5678 enregistré pour Paris.</li>
                        <li className="flex items-center text-sm text-gray-700"><Truck size={16} className="mr-2 text-yellow-500"/> Livreur David Dupont a débuté sa tournée.</li>
                        <li className="flex items-center text-sm text-gray-700"><Users size={16} className="mr-2 text-purple-500"/> Un nouveau livreur, Sarah, a été ajouté.</li>
                    </ul>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h2 className="text-xl font-semibold mb-4" style={{ color: PRIMARY_COLOR }}>Statuts des Colis</h2>
                    <div className="text-sm space-y-2">
                        <div className="flex justify-between"><span>Créés</span><span className="font-semibold">20%</span></div>
                        <div className="flex justify-between"><span>En Transit</span><span className="font-semibold">50%</span></div>
                        <div className="flex justify-between"><span>Livrés</span><span className="font-semibold">30%</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};


// ------------------------------------
// 5. Sidebar Component
// ------------------------------------
const navItems = [
    { name: 'Tableau de Bord', component: 'dashboard', icon: BarChart3 },
    { name: 'Gestion des Colis', component: 'colis', icon: Package },
    { name: 'Gestion des Livreurs', component: 'livreurs', icon: Users },
];

const Sidebar = ({ currentPage, onNavigate, isCollapsed, toggleSidebar }) => {
    return (
        <>
            {/* Overlay pour mobile */}
            <div 
                className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity lg:hidden ${isCollapsed ? 'opacity-100 block' : 'opacity-0 hidden'}`} 
                onClick={toggleSidebar}
            ></div>

            {/* Barre latérale */}
            <div 
                className={`fixed h-screen z-30 flex flex-col transition-all duration-300 shadow-xl ${isCollapsed ? 'w-64 translate-x-0' : '-translate-x-full w-64'} lg:relative lg:translate-x-0 lg:shadow-none`}
                style={{ backgroundColor: PRIMARY_COLOR }}
            >
                <div className="p-4 flex items-center justify-between lg:justify-center" style={{ color: ACCENT_COLOR }}>
                    <div className="flex items-center">
                        <Truck size={30} className="mr-2" />
                        <span className="text-xl font-bold">DELIVRER APP</span>
                    </div>
                    <button onClick={toggleSidebar} className="lg:hidden p-2 rounded-full hover:bg-gray-800" aria-label="Fermer le menu">
                        <X size={24} />
                    </button>
                </div>
                
                <nav className="flex-grow p-4 space-y-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentPage === item.component;
                        return (
                            <button
                                key={item.component}
                                onClick={() => { onNavigate(item.component); toggleSidebar(false); }}
                                className={`flex items-center w-full p-3 rounded-lg text-sm font-medium transition duration-150 ${
                                    isActive 
                                        ? 'text-black font-bold shadow-md'
                                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                }`}
                                style={isActive ? { backgroundColor: ACCENT_COLOR } : {}}
                            >
                                <Icon size={20} className="mr-3" />
                                {item.name}
                            </button>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-700 text-sm text-gray-400">
                    <p>Système de Gestion 2024</p>
                </div>
            </div>
        </>
    );
};

// ------------------------------------
// 6. Main App Component
// ------------------------------------
export default function App() {
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Fonction pour gérer l'ouverture/fermeture du menu sur mobile
    const toggleSidebar = (forceClose) => {
        if (typeof forceClose === 'boolean') {
             setIsSidebarOpen(forceClose);
        } else {
            setIsSidebarOpen(prev => !prev);
        }
    };

    const renderPage = () => {
        switch (currentPage) {
            case 'dashboard':
                return <DashboardPage />;
            case 'livreurs':
                return <LivreurPage />;
            case 'colis':
                return <ColisPage />;
            default:
                return <DashboardPage />;
        }
    };

    return (
        <div className="flex h-screen overflow-hidden font-sans">
            {/* Composant de la Barre Latérale */}
            <Sidebar 
                currentPage={currentPage} 
                onNavigate={setCurrentPage} 
                isCollapsed={isSidebarOpen} 
                toggleSidebar={toggleSidebar} 
            />
            
            <div className="flex-1 flex flex-col overflow-auto">
                {/* En-tête Mobile pour l'accès au menu */}
                <header className="bg-white p-4 shadow-md lg:hidden flex items-center justify-between sticky top-0 z-10">
                    <span className="text-lg font-bold" style={{ color: PRIMARY_COLOR }}>{navItems.find(i => i.component === currentPage)?.name || 'Accueil'}</span>
                    <button 
                        onClick={() => setIsSidebarOpen(true)} 
                        className="p-2 rounded-lg" 
                        style={{ color: PRIMARY_COLOR, backgroundColor: ACCENT_COLOR }}
                        aria-label="Ouvrir le menu"
                    >
                        <BarChart3 size={20} />
                    </button>
                </header>

                {/* Contenu de la Page */}
                <main className="flex-1 overflow-y-auto">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
}