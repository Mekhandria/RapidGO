const db = require('../config/db');

const TRANSPORT_STATUSES = [
    'Expédié / Récupéré par le transporteur',
    'En transit / Acheminement en cours',
    "Arrivé à l'agence locale",
    'En cours de livraison / En tournée'
];

async function createColis({
    code_suivi,
    nom,
    client_id,
    type,
    lieu_depart,
    dest_nom,
    lieu_livraison,
    numero_recepteur,
    instructions,
    prix_livraison,
    statut
}) {
    const result = await db.query(`
        INSERT INTO colis (
            code_suivi,
            nom,
            client_id,
            type,
            lieu_depart,
            dest_nom,
            lieu_livraison,
            numero_recepteur,
            instructions,
            prix_livraison,
            statut
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *;
    `, [
        code_suivi,
        nom,
        client_id,
        type,
        lieu_depart || null,
        dest_nom,
        lieu_livraison,
        numero_recepteur,
        instructions || null,
        prix_livraison,
        statut || 'Commande reçue / En attente de préparation'
    ]);
    return result.rows[0];
}

async function findAllColis() {
    const result = await db.query(`
        SELECT
            c.id,
            c.code_suivi,
            c.nom,
            c.client_id,
            c.livreur_id,
            c.lieu_depart,
            c.type,
            c.dest_nom,
            c.lieu_livraison,
            c.numero_recepteur,
            c.instructions,
            c.statut,
            c.prix_livraison,
            c.created_at,
            c.updated_at,
            cl.nom AS client_nom,
            l.nom AS livreur_nom
        FROM colis c
        JOIN clients cl ON c.client_id = cl.id
        LEFT JOIN livreurs l ON c.livreur_id = l.id
        ORDER BY c.created_at DESC;
    `);
    return result.rows;
}

async function findColisById(id) {
    const result = await db.query(`
        SELECT
            c.id,
            c.code_suivi,
            c.nom,
            c.client_id,
            c.livreur_id,
            c.lieu_depart,
            c.type,
            c.dest_nom,
            c.lieu_livraison,
            c.numero_recepteur,
            c.instructions,
            c.statut,
            c.prix_livraison,
            c.created_at,
            c.updated_at,
            cl.nom AS client_nom,
            l.nom AS livreur_nom
        FROM colis c
        JOIN clients cl ON c.client_id = cl.id
        LEFT JOIN livreurs l ON c.livreur_id = l.id
        WHERE c.id = $1;
    `, [id]);
    return result.rows[0];
}

async function findColisByClientId(client_id) {
    const result = await db.query(`
        SELECT *
        FROM colis
        WHERE client_id = $1
        ORDER BY created_at DESC;
    `, [client_id]);
    return result.rows;
}

async function findColisByLivreurId(livreur_id) {
    const result = await db.query(`
        SELECT *
        FROM colis
        WHERE livreur_id = $1 AND statut = ANY($2)
        ORDER BY created_at DESC;
    `, [livreur_id, TRANSPORT_STATUSES]);
    return result.rows;
}

async function updateColis(id, {
    code_suivi,
    nom,
    client_id,
    type,
    lieu_depart,
    dest_nom,
    lieu_livraison,
    numero_recepteur,
    instructions,
    prix_livraison
}) {
    const result = await db.query(`
        UPDATE colis
        SET code_suivi = $1,
            nom = $2,
            client_id = $3,
            type = $4,
            lieu_depart = $5,
            dest_nom = $6,
            lieu_livraison = $7,
            numero_recepteur = $8,
            instructions = $9,
            prix_livraison = $10,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $11
        RETURNING *;
    `, [
        code_suivi,
        nom,
        client_id,
        type,
        lieu_depart || null,
        dest_nom,
        lieu_livraison,
        numero_recepteur,
        instructions || null,
        prix_livraison,
        id
    ]);
    return result.rows[0];
}

async function updateColisStatut(id, statut) {
    const result = await db.query(`
        UPDATE colis
        SET statut = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *;
    `, [statut, id]);
    return result.rows[0];
}

async function assignerLivreur(colis_id, livreur_id) {
    const result = await db.query(`
        UPDATE colis
        SET livreur_id = $1,
            statut = 'En cours de livraison / En tournée',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING *;
    `, [livreur_id, colis_id]);
    return result.rows[0];
}

module.exports = {
    createColis,
    findAllColis,
    findColisById,
    findColisByClientId,
    findColisByLivreurId,
    updateColis,
    updateColisStatut,
    assignerLivreur
};
