// backend/src/models/clients.model.js

const db = require('../config/db');

// --- Fonctions CRUD pour l'entité Client ---

/**
 * Récupère tous les clients actifs ou inactifs.
 */
async function findAllClients() {
    const queryText = `
        SELECT id, nom, contact, adresse, type_activite, statut 
        FROM clients
        ORDER BY nom ASC
    `;
    const result = await db.query(queryText);
    return result.rows;
}

/**
 * Récupère un client par son ID.
 */
async function findClientById(id) {
    const queryText = `
        SELECT id, nom, contact, adresse, type_activite, statut 
        FROM clients
        WHERE id = $1
    `;
    const result = await db.query(queryText, [id]);
    // Retourne le premier (et seul) résultat s'il existe
    return result.rows[0]; 
}

/**
 * Crée un nouveau client.
 */
async function createClient({ nom, contact, adresse, type_activite }) {
    // Par défaut, le statut est 'actif'
    const statut = 'actif'; 

    const queryText = `
        INSERT INTO clients (nom, contact, adresse, type_activite, statut) 
        VALUES ($1, $2, $3, $4, $5) 
        RETURNING *;
    `;
    const values = [nom, contact, adresse, type_activite, statut];
    const result = await db.query(queryText, values);
    return result.rows[0];
}

/**
 * Met à jour un client existant.
 */
async function updateClient(id, { nom, contact, adresse, type_activite, statut }) {
    const queryText = `
        UPDATE clients 
        SET nom = $1, contact = $2, adresse = $3, type_activite = $4, statut = $5 
        WHERE id = $6
        RETURNING *;
    `;
    const values = [nom, contact, adresse, type_activite, statut, id];
    const result = await db.query(queryText, values);
    return result.rows[0];
}

/**
 * Supprime (désactive logiquement) un client. 
 * NOTE: Dans un vrai système, on préfère désactiver le statut (update) plutôt que de DELETE.
 */
async function deleteClient(id) {
    // Dans cet exemple, nous allons le désactiver pour conserver l'historique des colis
    const queryText = `
        UPDATE clients 
        SET statut = 'inactif' 
        WHERE id = $1
        RETURNING *;
    `;
    const result = await db.query(queryText, [id]);
    return result.rows[0];
}


module.exports = {
    findAllClients,
    findClientById,
    createClient,
    updateClient,
    deleteClient
};