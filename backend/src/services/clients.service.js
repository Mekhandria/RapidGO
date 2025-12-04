// backend/src/services/clients.service.js

const clientModel = require('../models/clients.model');

// --- Fonctions de Validation ---

/**
 * Valide les données minimales pour la création d'un client.
 */
function validateClientData({ nom, telephone }) {
    if (!nom || nom.length < 3) {
        throw new Error("Le nom du client est obligatoire et doit contenir au moins 3 caractères.");
    }
    if (!telephone || telephone.length < 8) {
        throw new Error("Le téléphone (numéro) est obligatoire.");
    }
    // D'autres validations peuvent être ajoutées ici (format email, format téléphone, etc.)
}

// --- Fonctions Métier ---

/**
 * Récupère tous les clients.
 */
async function retrieveAllClients() {
    // Aucune logique métier complexe nécessaire ici, on appelle juste le modèle
    return clientModel.findAllClients();
}

/**
 * Récupère un client par son ID.
 */
async function retrieveClientById(id) {
    const client = await clientModel.findClientById(id);
    if (!client) {
        throw new Error(`Client avec l'ID ${id} non trouvé.`);
    }
    // Logique métier : par exemple, récupérer l'historique des colis du client (via un autre service)
    // const colisHistorique = await colisService.findColisByClientId(id);
    // client.historique = colisHistorique;
    
    return client;
}

/**
 * Crée un nouveau client après validation.
 */
async function createNewClient(clientData) {
    // 1. Validation des données
    validateClientData(clientData);

    // 2. Logique métier avant l'enregistrement (ex: vérifier unicité du téléphone)
    // C'est ici qu'on pourrait vérifier si le téléphone existe déjà dans la BDD
    
    // 3. Appel au modèle pour l'enregistrement
    const newClient = await clientModel.createClient(clientData);
    
    return newClient;
}

/**
 * Met à jour un client existant.
 */
async function updateExistingClient(id, clientData) {
    // 1. Vérifier si le client existe avant de tenter la mise à jour
    const existingClient = await clientModel.findClientById(id);
    if (!existingClient) {
        throw new Error(`Client avec l'ID ${id} non trouvé pour la mise à jour.`);
    }

    // 2. Validation des données (on peut utiliser une validation plus légère ici)
    validateClientData(clientData); 

    // 3. Appel au modèle
    return clientModel.updateClient(id, clientData);
}

/**
 * Désactive un client.
 */
async function deactivateClient(id) {
    const client = await clientModel.deleteClient(id);
    if (!client) {
        throw new Error(`Client avec l'ID ${id} non trouvé pour la désactivation.`);
    }
    // Logique métier : par exemple, s'assurer qu'aucun colis en attente ne lui est associé.
    // if (await colisService.hasPendingColis(id)) {
    //     throw new Error("Impossible de désactiver : le client a des colis en cours.");
    // }
    
    return client;
}


module.exports = {
    retrieveAllClients,
    retrieveClientById,
    createNewClient,
    updateExistingClient,
    deactivateClient
};