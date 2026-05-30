const colisModel = require('../models/colis.model');
const clientModel = require('../models/clients.model');
const livreurModel = require('../models/livreurs.model');

const VALID_COLIS_STATUTS = [
    'Commande reçue / En attente de préparation',
    'En cours de préparation',
    "Prêt pour l'expédition / Étiquette créée",
    'Expédié / Récupéré par le transporteur',
    'En transit / Acheminement en cours',
    "Arrivé à l'agence locale",
    'En cours de livraison / En tournée',
    'Disponible au point relais / Consigne',
    'Livré'
];

function normalizeStatut(statut) {
    const aliases = {
        'En attente': 'Commande reçue / En attente de préparation',
        'Pris en charge': 'Expédié / Récupéré par le transporteur',
        'En cours de livraison': 'En cours de livraison / En tournée',
        Livre: 'Livré',
        'Livré': 'Livré',
        'Livr‚': 'Livré',
        Livree: 'Livré',
        Livrée: 'Livré'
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

    let prix = 4000;
    const lowerType = type.toLowerCase();
    if (lowerType.includes('fragile')) prix += 1000;
    if (lowerType.includes('moyen')) prix += 5000;
    if (lowerType.includes('grand')) prix += 10000;

    colisData.code_suivi = colisData.code_suivi || generateTrackingCode();
    colisData.prix_livraison = prix;
}

async function createNewColis(colisData) {
    await calculateAndValidateColisData(colisData);
    return colisModel.createColis({
        ...colisData,
        statut: 'Commande reçue / En attente de préparation'
    });
}

async function updateExistingColis(id, colisData) {
    const existingColis = await colisModel.findColisById(id);
    if (!existingColis) {
        throw new Error(`Colis avec l'ID ${id} non trouve.`);
    }

    const dataToUpdate = {
        ...colisData,
        code_suivi: colisData.code_suivi || existingColis.code_suivi
    };

    await calculateAndValidateColisData(dataToUpdate);
    return colisModel.updateColis(id, dataToUpdate);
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

// async function updateStatutColis(colis_id, nouveauStatut) {
//     const statut = normalizeStatut(nouveauStatut);

//     if (!VALID_COLIS_STATUTS.includes(statut)) {
//         throw new Error(`Statut invalide. Statuts acceptes: ${VALID_COLIS_STATUTS.join(', ')}.`);
//     }

//     if (statut === 'Livré') {
//         const colis = await colisModel.findColisById(colis_id);
//         if (colis && colis.livreur_id) {
//             await livreurModel.updateLivreurStatut(colis.livreur_id, 'disponible');
//         }
//     }

//     const updatedColis = await colisModel.updateColisStatut(colis_id, statut);
//     if (!updatedColis) {
//         throw new Error(`Colis avec l'ID ${colis_id} non trouve.`);
//     }

//     return updatedColis;
// }

async function updateStatutColis(colis_id, nouveauStatut) {
    console.log("colis_id =", colis_id);
    console.log("nouveauStatut =", nouveauStatut);

    const statut = normalizeStatut(nouveauStatut);

    console.log("statut normalisé =", statut);

    if (!VALID_COLIS_STATUTS.includes(statut)) {
        throw new Error(`Statut invalide: ${statut}`);
    }

    if (statut === 'Livré') {
        const colis = await colisModel.findColisById(colis_id);

        console.log("colis trouvé =", colis);

        if (colis && colis.livreur_id) {
            await livreurModel.updateLivreurStatut(
                colis.livreur_id,
                'disponible'
            );
        }
    }

    const updatedColis =
        await colisModel.updateColisStatut(colis_id, statut);

    console.log("updatedColis =", updatedColis);

    return updatedColis;
}



module.exports = {
    VALID_COLIS_STATUTS,
    createNewColis,
    updateExistingColis,
    retrieveAllColis: colisModel.findAllColis,
    retrieveColisByClientId: colisModel.findColisByClientId,
    retrieveColisByLivreurId: colisModel.findColisByLivreurId,
    assignerLivreurToColis,
    updateStatutColis
};
