// backend/src/services/colis.service.js

const colisModel = require('../models/colis.model');
const clientModel = require('../models/clients.model'); 
const livreurModel = require('../models/livreurs.model');

// Tous les statuts possibles pour un colis
const VALID_COLIS_STATUTS = [
    'En attente', 
    'En cours de livraison', 
    'Livré', 
    'Retourné', 
    'Annulé',
    'Pris en charge',
    'Impossible à livrer'
];

/**
 * Valide les données minimales pour un colis et simule le calcul du prix.
 */
async function calculateAndValidateColisData(colisData) {
    const { nom, client_id, dest_adresse, dest_numero_recepteur, type } = colisData;

    if (!nom || !client_id || !dest_adresse || !dest_numero_recepteur || !type) {
        throw new Error("Nom, Client ID, Lieu de livraison, Numéro du récepteur et Type sont obligatoires.");
    }
    
    // Vérifier l'existence du client
    const client = await clientModel.findClientById(client_id);
    if (!client) {
        throw new Error(`Client avec l'ID ${client_id} n'existe pas.`);
    }

    // SIMULATION de calcul de prix (logique métier)
    let prix_base = 5; 
    if (type.toLowerCase().includes('fragile')) prix_base += 5;
    if (type.toLowerCase().includes('grand')) prix_base += 10;
    
    colisData.prix_livraison = prix_base;
}

async function createNewColis(colisData) {
    await calculateAndValidateColisData(colisData); // Vérifie et ajoute le prix
    return colisModel.createColis(colisData);
}

async function assignerLivreurToColis(colis_id, livreur_id) {
    // 1. Vérifier si le colis existe
    const colis = await colisModel.findColisById(colis_id); // Assumons que cette fonction existe ou utilisez findAllColis[0]
    if (!colis) {
        throw new Error(`Colis avec l'ID ${colis_id} non trouvé.`);
    }

    // 2. Vérifier si le livreur existe et est disponible
    const livreur = await livreurModel.findLivreurById(livreur_id);
    if (!livreur || livreur.statut !== 'disponible') {
        throw new Error(`Livreur avec l'ID ${livreur_id} non trouvé ou non disponible.`);
    }

    // 3. Assigner le colis
    const updatedColis = await colisModel.assignerLivreur(colis_id, livreur_id);

    // 4. Mettre à jour le statut du livreur (logique métier)
    await livreurModel.updateLivreurStatut(livreur_id, 'en mission'); 
    
    return updatedColis;
}

async function updateStatutColis(colis_id, nouveauStatut) {
    if (!VALID_COLIS_STATUTS.includes(nouveauStatut)) {
        throw new Error(`Statut invalide. Statuts acceptés: ${VALID_COLIS_STATUTS.join(', ')}.`);
    }
    
    // Logique métier : si le statut devient 'Livré' ou 'Annulé', le livreur redevient 'disponible'
    if (nouveauStatut === 'Livré' || nouveauStatut === 'Retourné' || nouveauStatut === 'Annulé') {
        const colis = await colisModel.findColisById(colis_id); // Récupérer le colis pour avoir le livreur_id
        if (colis && colis.livreur_id) {
            await livreurModel.updateLivreurStatut(colis.livreur_id, 'disponible');
        }
    }

    return colisModel.updateColisStatut(colis_id, nouveauStatut);
}

module.exports = {
    createNewColis,
    retrieveAllColis: colisModel.findAllColis,
    retrieveColisByClientId: colisModel.findColisByClientId,
    retrieveColisByLivreurId: colisModel.findColisByLivreurId,
    assignerLivreurToColis,
    updateStatutColis
};