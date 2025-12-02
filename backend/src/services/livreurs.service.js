// backend/src/services/livreurs.service.js

const livreurModel = require('../models/livreurs.model');

// Les statuts valides pour un livreur
const VALID_STATUTS = ['disponible', 'en mission', 'pause', 'indisponible'];

function validateLivreurData({ nom, contact, zone }) {
    if (!nom || nom.length < 3 || !contact || contact.length < 8 || !zone) {
        throw new Error("Le nom, contact et la zone du livreur sont obligatoires.");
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
        throw new Error(`Livreur avec l'ID ${id} non trouvé.`);
    }

    validateLivreurData(livreurData);
    
    // Validation spécifique du statut si présent
    if (livreurData.statut && !VALID_STATUTS.includes(livreurData.statut)) {
        throw new Error(`Statut invalide. Statuts acceptés: ${VALID_STATUTS.join(', ')}.`);
    }

    return livreurModel.updateLivreur(id, livreurData);
}


module.exports = {
    retrieveAllLivreurs,
    createNewLivreur,
    updateExistingLivreur
    // Pas besoin de fonction DELETE, on peut juste changer le statut à 'indisponible'
};