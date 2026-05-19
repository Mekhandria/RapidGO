const clientService = require('../services/clients.service');

const isNotFound = (error) => error.message.includes('non trouve') || error.message.includes('introuvable');
const isValidation = (error) => error.message.includes('obligatoire') || error.message.includes('caracteres');

async function getAllClients(req, res) {
    try {
        res.status(200).json(await clientService.retrieveAllClients());
    } catch (error) {
        console.error('Erreur getAllClients:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

async function getClientById(req, res) {
    const clientId = Number(req.params.id);
    if (Number.isNaN(clientId)) {
        return res.status(400).json({ message: 'ID client invalide.' });
    }

    try {
        res.status(200).json(await clientService.retrieveClientById(clientId));
    } catch (error) {
        if (isNotFound(error)) return res.status(404).json({ message: error.message });
        console.error('Erreur getClientById:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

async function createClient(req, res) {
    try {
        res.status(201).json(await clientService.createNewClient(req.body));
    } catch (error) {
        if (isValidation(error)) return res.status(400).json({ message: error.message });
        console.error('Erreur createClient:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

async function updateClient(req, res) {
    const clientId = Number(req.params.id);
    if (Number.isNaN(clientId)) {
        return res.status(400).json({ message: 'ID client invalide.' });
    }

    try {
        res.status(200).json(await clientService.updateExistingClient(clientId, req.body));
    } catch (error) {
        if (isNotFound(error)) return res.status(404).json({ message: error.message });
        if (isValidation(error)) return res.status(400).json({ message: error.message });
        console.error('Erreur updateClient:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

async function deleteClient(req, res) {
    const clientId = Number(req.params.id);
    if (Number.isNaN(clientId)) {
        return res.status(400).json({ message: 'ID client invalide.' });
    }

    try {
        await clientService.deactivateClient(clientId);
        res.status(204).send();
    } catch (error) {
        if (isNotFound(error)) return res.status(404).json({ message: error.message });
        console.error('Erreur deleteClient:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

module.exports = {
    getAllClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient
};
