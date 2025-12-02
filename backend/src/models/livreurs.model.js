// backend/src/models/livreurs.model.js

const db = require('../config/db');

/**
 * Récupère tous les livreurs.
 */
async function findAllLivreurs() {
    const queryText = `
        SELECT id, nom, contact, zone, statut 
        FROM livreurs
        ORDER BY nom ASC
    `;
    const result = await db.query(queryText);
    return result.rows;
}

/**
 * Récupère un livreur par son ID.
 */
async function findLivreurById(id) {
    const queryText = `
        SELECT id, nom, contact, zone, statut 
        FROM livreurs
        WHERE id = $1
    `;
    const result = await db.query(queryText, [id]);
    return result.rows[0]; 
}

/**
 * Crée un nouveau livreur (statut par défaut: 'disponible').
 */
async function createLivreur({ nom, contact, zone }) {
    const statut = 'disponible';
    const queryText = `
        INSERT INTO livreurs (nom, contact, zone, statut) 
        VALUES ($1, $2, $3, $4) 
        RETURNING *;
    `;
    const values = [nom, contact, zone, statut];
    const result = await db.query(queryText, values);
    return result.rows[0];
}

/**
 * Met à jour un livreur existant.
 */
async function updateLivreur(id, { nom, contact, zone, statut }) {
    const queryText = `
        UPDATE livreurs 
        SET nom = $1, contact = $2, zone = $3, statut = $4
        WHERE id = $5
        RETURNING *;
    `;
    const values = [nom, contact, zone, statut, id];
    const result = await db.query(queryText, values);
    return result.rows[0];
}

/**
 * Change uniquement le statut d'un livreur.
 */
async function updateLivreurStatut(id, nouveauStatut) {
    const queryText = `
        UPDATE livreurs 
        SET statut = $1 
        WHERE id = $2
        RETURNING *;
    `;
    const result = await db.query(queryText, [nouveauStatut, id]);
    return result.rows[0];
}


module.exports = {
    findAllLivreurs,
    findLivreurById,
    createLivreur,
    updateLivreur,
    updateLivreurStatut
};