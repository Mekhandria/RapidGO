const colisModel = require('../models/colis.model');
const clientModel = require('../models/clients.model');
const livreurModel = require('../models/livreurs.model');

const VALID_COLIS_STATUTS = [
    'En attente',
    'En cours de livraison',
    'Livré',
    'Retourné',
    'Annulé',
    'Pris en charge',
    'Impossible à livrer'
];

function normalizeStatut(statut) {
    const aliases = {
        Livre: 'Livré',
        Retourne: 'Retourné',
        Annule: 'Annulé',
        'Impossible a livrer': 'Impossible à livrer'
    };

    return aliases[statut] || statut;
}

function generateTrackingCode() {
    return `RG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

async function calculateAndValidateColisData(colisData) {
    const {
        nom,
        client_id,
        lieu_depart,
        dest_nom,
        lieu_livraison,
        numero_recepteur,
        type,
        destinataire_id
    } = colisData;

    if (!nom || !client_id || !type || !lieu_depart || !dest_nom || !lieu_livraison) {
        throw new Error('Nom, client, type, depart, destinataire et lieu de livraison sont obligatoires.');
    }

    const client = await clientModel.findClientById(client_id);
    if (!client) {
        throw new Error(`Client expediteur avec l'ID ${client_id} introuvable.`);
    }

    if (!numero_recepteur && destinataire_id) {
        const destinataire = await clientModel.findClientById(destinataire_id);
        if (!destinataire) {
            throw new Error(`Destinataire avec l'ID ${destinataire_id} introuvable.`);
        }
        colisData.numero_recepteur = destinataire.contact;
        colisData.dest_nom = colisData.dest_nom || destinataire.nom;
    } else if (!numero_recepteur) {
        throw new Error('Numero du recepteur obligatoire.');
    }

    let prix = 5;
    const lowerType = type.toLowerCase();
    if (lowerType.includes('fragile')) prix += 5;
    if (lowerType.includes('moyen')) prix += 5;
    if (lowerType.includes('grand')) prix += 10;

    colisData.code_suivi = colisData.code_suivi || generateTrackingCode();
    colisData.prix_livraison = prix;
}

async function createNewColis(colisData) {
    await calculateAndValidateColisData(colisData);
    return colisModel.createColis(colisData);
}

async function assignerLivreurToColis(colis_id, livreur_id) {
    const colis = await colisModel.findColisById(colis_id);
    if (!colis) {
        throw new Error(`Colis avec l'ID ${colis_id} non trouve.`);
    }

    const livreur = await livreurModel.findLivreurById(livreur_id);
    if (!livreur || livreur.statut !== 'disponible') {
        throw new Error(`Livreur avec l'ID ${livreur_id} non trouve ou non disponible.`);
    }

    const updatedColis = await colisModel.assignerLivreur(colis_id, livreur_id);
    await livreurModel.updateLivreurStatut(livreur_id, 'en mission');

    return updatedColis;
}

async function updateStatutColis(colis_id, nouveauStatut) {
    const statut = normalizeStatut(nouveauStatut);

    if (!VALID_COLIS_STATUTS.includes(statut)) {
        throw new Error(`Statut invalide. Statuts acceptes: ${VALID_COLIS_STATUTS.join(', ')}.`);
    }

    if (['Livré', 'Retourné', 'Annulé'].includes(statut)) {
        const colis = await colisModel.findColisById(colis_id);
        if (colis && colis.livreur_id) {
            await livreurModel.updateLivreurStatut(colis.livreur_id, 'disponible');
        }
    }

    return colisModel.updateColisStatut(colis_id, statut);
}

module.exports = {
    createNewColis,
    retrieveAllColis: colisModel.findAllColis,
    retrieveColisByClientId: colisModel.findColisByClientId,
    retrieveColisByLivreurId: colisModel.findColisByLivreurId,
    assignerLivreurToColis,
    updateStatutColis
};
