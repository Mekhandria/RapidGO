const db = require('../config/db');

async function findAllClients() {
    const result = await db.query(`
        SELECT id, nom, contact, email, adresse, type_activite, statut, created_at
        FROM clients
        ORDER BY nom ASC;
    `);
    return result.rows;
}

async function findClientById(id) {
    const result = await db.query(`
        SELECT id, nom, contact, email, adresse, type_activite, statut, created_at
        FROM clients
        WHERE id = $1;
    `, [id]);
    return result.rows[0];
}

async function createClient({ nom, contact, email, adresse, type_activite }) {
    const result = await db.query(`
        INSERT INTO clients (nom, contact, email, adresse, type_activite, statut)
        VALUES ($1, $2, $3, $4, $5, 'actif')
        RETURNING *;
    `, [nom, contact, email || null, adresse || null, type_activite || null]);
    return result.rows[0];
}

async function updateClient(id, { nom, contact, email, adresse, type_activite, statut }) {
    const result = await db.query(`
        UPDATE clients
        SET nom = $1,
            contact = $2,
            email = $3,
            adresse = $4,
            type_activite = $5,
            statut = $6
        WHERE id = $7
        RETURNING *;
    `, [nom, contact, email || null, adresse || null, type_activite || null, statut || 'actif', id]);
    return result.rows[0];
}

async function deleteClient(id) {
    const result = await db.query(`
        UPDATE clients
        SET statut = 'inactif'
        WHERE id = $1
        RETURNING *;
    `, [id]);
    return result.rows[0];
}

module.exports = {
    findAllClients,
    findClientById,
    createClient,
    updateClient,
    deleteClient
};
