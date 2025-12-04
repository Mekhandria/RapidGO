// backend/src/models/colis.model.js

const db = require('../config/db');

/**
 * Crée un nouveau colis (statut par défaut: 'En attente').
 */
async function createColis({ nom, client_id, type, dest_adresse, dest_numero_recepteur, instructions, prix_livraison }) {
    const statut = 'En attente';
    // livreur_id est NULL au départ
    const queryText = `
        INSERT INTO colis (nom, client_id, type, dest_adresse, dest_numero_recepteur, instructions, prix_livraison, statut) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
        RETURNING *;
    `;
    const values = [nom, client_id, type, dest_adresse, dest_numero_recepteur, instructions, prix_livraison, statut];
    const result = await db.query(queryText, values);
    return result.rows[0];
}

/**
 * Récupère tous les colis avec les noms du client et du livreur associés.
 */
async function findAllColis() {
    const queryText = `
        SELECT 
            c.id, 
            c.nom, 
            c.type, 
            c.dest_adresse, 
            c.dest_numero_recepteur,
            c.instructions,
            c.statut, 
            c.prix_livraison, 
            c.created_at,
            c.client_id,
            c.livreur_id,
            cl.nom AS client_nom,
            l.nom AS livreur_nom
        FROM colis c
        JOIN clients cl ON c.client_id = cl.id
        LEFT JOIN livreurs l ON c.livreur_id = l.id
        ORDER BY c.created_at DESC;
    `;
    const result = await db.query(queryText);
    return result.rows;
}

/**
 * Récupère un colis par son ID.
 */
async function findColisById(id) {
    const queryText = `
        SELECT 
            c.id, c.nom, c.client_id, c.type, c.dest_adresse, c.dest_numero_recepteur, 
            c.instructions, c.statut, c.prix_livraison, c.livreur_id, c.created_at,
            cl.nom AS client_nom,
            l.nom AS livreur_nom
        FROM colis c
        JOIN clients cl ON c.client_id = cl.id
        LEFT JOIN livreurs l ON c.livreur_id = l.id
        WHERE c.id = $1;
    `;
    const result = await db.query(queryText, [id]);
    return result.rows[0];
}

/**
 * Récupère les colis d'un client spécifique.
 */
async function findColisByClientId(client_id) {
    const queryText = `
        SELECT * FROM colis 
        WHERE client_id = $1
        ORDER BY created_at DESC;
    `;
    const result = await db.query(queryText, [client_id]);
    return result.rows;
}


/**
 * Récupère les colis assignés à un livreur.
 */
async function findColisByLivreurId(livreur_id) {
    const queryText = `
        SELECT * FROM colis 
        WHERE livreur_id = $1 AND statut IN ('Pris en charge', 'En cours de livraison')
        ORDER BY created_at DESC;
    `;
    const result = await db.query(queryText, [livreur_id]);
    return result.rows;
}

/**
 * Change le statut du colis.
 */
async function updateColisStatut(id, statut) {
    const queryText = `
        UPDATE colis 
        SET statut = $1 
        WHERE id = $2
        RETURNING *;
    `;
    const result = await db.query(queryText, [statut, id]);
    return result.rows[0];
}

/**
 * Assigne un colis à un livreur.
 */
async function assignerLivreur(colis_id, livreur_id) {
    const queryText = `
        UPDATE colis 
        SET livreur_id = $1, statut = 'En cours de livraison' 
        WHERE id = $2
        RETURNING *;
    `;
    const result = await db.query(queryText, [livreur_id, colis_id]);
    return result.rows[0];
}

module.exports = {
    createColis,
    findAllColis,
    findColisById,
    findColisByClientId,
    findColisByLivreurId,
    updateColisStatut,
    assignerLivreur
};