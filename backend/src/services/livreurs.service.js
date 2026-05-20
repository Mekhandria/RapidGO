const livreurModel = require('../models/livreurs.model');

const VALID_STATUTS = ['disponible', 'en mission', 'pause', 'indisponible'];

function validateLivreurData({ nom, contact, zone }) {
    if (!nom || nom.trim().length < 3) {
        throw new Error('Le nom du livreur est obligatoire.');
    }

    if (!contact || contact.trim().length < 8) {
        throw new Error('Le contact du livreur est obligatoire.');
    }

    if (!zone || zone.trim().length < 2) {
        throw new Error('La zone du livreur est obligatoire.');
    }
}

async function retrieveAllLivreurs() {
    return livreurModel.findAllLivreurs();
}

async function createNewLivreur(livreurData) {
    validateLivreurData(livreurData);
    return livreurModel.createLivreur(livreurData);
}

async function updateExistingLivreur(id, livreurData) {
    const existingLivreur = await livreurModel.findLivreurById(id);
    if (!existingLivreur) {
        throw new Error(`Livreur avec l'ID ${id} non trouve.`);
    }

    validateLivreurData(livreurData);

    if (livreurData.statut && !VALID_STATUTS.includes(livreurData.statut)) {
        throw new Error(`Statut invalide. Statuts acceptes: ${VALID_STATUTS.join(', ')}.`);
    }

    return livreurModel.updateLivreur(id, livreurData);
}

module.exports = {
    retrieveAllLivreurs,
    createNewLivreur,
    updateExistingLivreur
};
