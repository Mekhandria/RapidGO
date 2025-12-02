// backend/src/controllers/clients.controller.js

const clientService = require('../services/clients.service');

// --- Fonctions de Contrôleur (Gestion HTTP) ---

/**
 * [GET /api/clients] : Récupère tous les clients.
 */
async function getAllClients(req, res) {
    try {
        const clients = await clientService.retrieveAllClients();
        res.status(200).json(clients);
    } catch (error) {
        console.error("Erreur lors de la récupération des clients:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la récupération des clients." });
    }
}

/**
 * [GET /api/clients/:id] : Récupère un client par ID.
 */
async function getClientById(req, res) {
    const clientId = parseInt(req.params.id);
    if (isNaN(clientId)) {
        return res.status(400).json({ message: "L'ID du client doit être un nombre valide." });
    }
    
    try {
        const client = await clientService.retrieveClientById(clientId);
        res.status(200).json(client);
    } catch (error) {
        // Le service renvoie une erreur si non trouvé
        if (error.message.includes("non trouvé")) {
            return res.status(404).json({ message: error.message });
        }
        console.error(`Erreur lors de la récupération du client ${clientId}:`, error.message);
        res.status(500).json({ message: "Erreur interne du serveur." });
    }
}

/**
 * [POST /api/clients] : Crée un nouveau client.
 */
async function createClient(req, res) {
    const clientData = req.body;
    try {
        const newClient = await clientService.createNewClient(clientData);
        // Statut 201 est utilisé pour une nouvelle ressource créée avec succès
        res.status(201).json(newClient); 
    } catch (error) {
        // Le service renvoie une erreur de validation (400)
        if (error.message.includes("obligatoire")) {
            return res.status(400).json({ message: error.message });
        }
        console.error("Erreur lors de la création du client:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la création." });
    }
}

/**
 * [PUT /api/clients/:id] : Met à jour un client existant.
 */
async function updateClient(req, res) {
    const clientId = parseInt(req.params.id);
    const clientData = req.body;

    if (isNaN(clientId)) {
        return res.status(400).json({ message: "L'ID du client doit être un nombre valide." });
    }

    try {
        const updatedClient = await clientService.updateExistingClient(clientId, clientData);
        res.status(200).json(updatedClient);
    } catch (error) {
        if (error.message.includes("non trouvé")) {
            return res.status(404).json({ message: error.message });
        }
        if (error.message.includes("obligatoire")) {
            return res.status(400).json({ message: error.message });
        }
        console.error(`Erreur lors de la mise à jour du client ${clientId}:`, error.message);
        res.status(500).json({ message: "Erreur interne du serveur." });
    }
}

/**
 * [DELETE /api/clients/:id] : Désactive un client.
 */
async function deleteClient(req, res) {
    const clientId = parseInt(req.params.id);

    if (isNaN(clientId)) {
        return res.status(400).json({ message: "L'ID du client doit être un nombre valide." });
    }

    try {
        await clientService.deactivateClient(clientId);
        // Statut 204 No Content pour une suppression réussie sans corps de réponse
        res.status(204).send(); 
    } catch (error) {
        if (error.message.includes("non trouvé")) {
            return res.status(404).json({ message: error.message });
        }
        console.error(`Erreur lors de la désactivation du client ${clientId}:`, error.message);
        res.status(500).json({ message: "Erreur interne du serveur." });
    }
}

module.exports = {
    getAllClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient
};