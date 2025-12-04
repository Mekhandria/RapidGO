// src/services/api.js
// Configuration de base pour l'accès au Backend

import axios from 'axios';

// L'URL de votre backend Express (défini sur le port 5000)
const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    // Si des cookies ou des sessions sont utilisés pour l'authentification (future étape)
    withCredentials: true,
});

// Fonctions d'aide pour la gestion des erreurs et l'extraction des données
const handleError = (error) => {
    console.error("Erreur API:", error.response ? error.response.data : error.message);
    throw error;
};

// --- SERVICES GÉNÉRIQUES DE BASE ---

// Récupère une liste d'entités (ex: /clients)
export const getAll = async (endpoint) => {
    try {
        const response = await api.get(`/${endpoint}`);
        return response.data;
    } catch (error) {
        handleError(error);
    }
};

// Récupère une entité par son ID (ex: /clients/1)
export const getById = async (endpoint, id) => {
    try {
        const response = await api.get(`/${endpoint}/${id}`);
        return response.data;
    } catch (error) {
        handleError(error);
    }
};

// Crée une nouvelle entité
export const create = async (endpoint, data) => {
    try {
        // Le backend renvoie généralement 201 Created
        const response = await api.post(`/${endpoint}`, data);
        return response.data;
    } catch (error) {
        handleError(error);
    }
};

// Met à jour une entité existante
export const update = async (endpoint, id, data) => {
    try {
        // Le backend renvoie généralement 200 OK
        const response = await api.put(`/${endpoint}/${id}`, data);
        return response.data;
    } catch (error) {
        handleError(error);
    }
};

// Supprime une entité
export const remove = async (endpoint, id) => {
    try {
        // Le backend renvoie généralement 204 No Content ou 200 OK
        await api.delete(`/${endpoint}/${id}`);
        return true;
    } catch (error) {
        handleError(error);
    }
};