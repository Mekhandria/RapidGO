import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});

const unwrap = (response) => response.data;

const handleError = (error) => {
    const message = error.response?.data?.message || error.message || 'Erreur API';
    throw new Error(message);
};

export const getAll = async (endpoint) => {
    try {
        return unwrap(await api.get(`/${endpoint}`));
    } catch (error) {
        handleError(error);
    }
};

export const getById = async (endpoint, id) => {
    try {
        return unwrap(await api.get(`/${endpoint}/${id}`));
    } catch (error) {
        handleError(error);
    }
};

export const create = async (endpoint, data) => {
    try {
        return unwrap(await api.post(`/${endpoint}`, data));
    } catch (error) {
        handleError(error);
    }
};

export const update = async (endpoint, id, data) => {
    try {
        return unwrap(await api.put(`/${endpoint}/${id}`, data));
    } catch (error) {
        handleError(error);
    }
};

export const remove = async (endpoint, id) => {
    try {
        await api.delete(`/${endpoint}/${id}`);
        return true;
    } catch (error) {
        handleError(error);
    }
};

export const getDashboardData = async () => {
    try {
        const [colis, livreurs, clients] = await Promise.all([
            api.get('/colis'),
            api.get('/livreurs'),
            api.get('/clients')
        ]);

        return {
            colis: colis.data,
            livreurs: livreurs.data,
            clients: clients.data
        };
    } catch (error) {
        handleError(error);
    }
};

export const createColis = (data) => create('colis', data);
export const updateColis = (id, data) => update('colis', id, data);

export const assignLivreur = async (colisId, livreurId) => {
    try {
        return unwrap(await api.put(`/colis/${colisId}/assigner`, {
            livreur_id: Number(livreurId)
        }));
    } catch (error) {
        handleError(error);
    }
};

export const updateColisStatus = async (colisId, statut) => {
    try {
        return unwrap(await api.put(`/colis/${colisId}/statut`, { statut }));
    } catch (error) {
        handleError(error);
    }
};

export default api;
