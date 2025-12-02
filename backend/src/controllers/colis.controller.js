// backend/src/controllers/colis.controller.js

const colisService = require('../services/colis.service');

async function getAllColis(req, res) {
    try {
        const colis = await colisService.retrieveAllColis();
        res.status(200).json(colis);
    } catch (error) {
        console.error("Erreur getAllColis:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la récupération des colis." });
    }
}

async function getColisByClientId(req, res) {
    const clientId = parseInt(req.params.id);
    if (isNaN(clientId)) return res.status(400).json({ message: "ID client invalide." });
    
    try {
        const colis = await colisService.retrieveColisByClientId(clientId);
        res.status(200).json(colis);
    } catch (error) {
        console.error("Erreur getColisByClientId:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur." });
    }
}

async function createColis(req, res) {
    try {
        const newColis = await colisService.createNewColis(req.body);
        res.status(201).json(newColis);
    } catch (error) {
        if (error.message.includes("obligatoires") || error.message.includes("existe pas")) {
            return res.status(400).json({ message: error.message });
        }
        console.error("Erreur createColis:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la création du colis." });
    }
}

async function assignerLivreur(req, res) {
    const colisId = parseInt(req.params.id);
    const { livreur_id } = req.body;
    
    if (isNaN(colisId) || !livreur_id) return res.status(400).json({ message: "ID colis et Livreur ID sont requis." });

    try {
        const updatedColis = await colisService.assignerLivreurToColis(colisId, livreur_id);
        res.status(200).json(updatedColis);
    } catch (error) {
        if (error.message.includes("non trouvé") || error.message.includes("non disponible")) {
            return res.status(404).json({ message: error.message });
        }
        console.error("Erreur assignerLivreur:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de l'assignation." });
    }
}

async function updateStatut(req, res) {
    const colisId = parseInt(req.params.id);
    const { statut } = req.body;
    
    if (isNaN(colisId) || !statut) return res.status(400).json({ message: "ID colis et nouveau statut sont requis." });

    try {
        const updatedColis = await colisService.updateStatutColis(colisId, statut);
        res.status(200).json(updatedColis);
    } catch (error) {
        if (error.message.includes("invalide")) {
            return res.status(400).json({ message: error.message });
        }
        console.error("Erreur updateStatut:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la mise à jour du statut." });
    }
}

module.exports = {
    getAllColis,
    getColisByClientId,
    createColis,
    assignerLivreur,
    updateStatut
};