const colisService = require('../services/colis.service');

const isNotFound = (error) => error.message.includes('non trouve') || error.message.includes('introuvable') || error.message.includes('non disponible');
const isValidation = (error) => error.message.includes('obligatoire') || error.message.includes('invalide');

async function getAllColis(req, res) {
    try {
        res.status(200).json(await colisService.retrieveAllColis());
    } catch (error) {
        console.error('Erreur getAllColis:', error.message);
        res.status(500).json({ message: error.message || 'Erreur interne du serveur.' });
    }
}

async function getColisByClientId(req, res) {
    const clientId = Number(req.params.id);
    if (Number.isNaN(clientId)) {
        return res.status(400).json({ message: 'ID client invalide.' });
    }

    try {
        res.status(200).json(await colisService.retrieveColisByClientId(clientId));
    } catch (error) {
        console.error('Erreur getColisByClientId:', error.message);
        res.status(500).json({ message: error.message || 'Erreur interne du serveur.' });
    }
}

async function createColis(req, res) {
    try {
        res.status(201).json(await colisService.createNewColis(req.body));
    } catch (error) {
        if (isNotFound(error) || isValidation(error)) return res.status(400).json({ message: error.message });
        console.error('Erreur createColis:', error.message);
        res.status(500).json({ message: error.message || 'Erreur interne du serveur.' });
    }
}

async function updateColis(req, res) {
    const colisId = Number(req.params.id);
    if (Number.isNaN(colisId)) {
        return res.status(400).json({ message: 'ID colis invalide.' });
    }

    try {
        res.status(200).json(await colisService.updateExistingColis(colisId, req.body));
    } catch (error) {
        if (isNotFound(error)) return res.status(404).json({ message: error.message });
        if (isValidation(error)) return res.status(400).json({ message: error.message });
        console.error('Erreur updateColis:', error.message);
        res.status(500).json({ message: error.message || 'Erreur interne du serveur.' });
    }
}

async function assignerLivreur(req, res) {
    const colisId = Number(req.params.id);
    const livreurId = Number(req.body.livreur_id);

    if (Number.isNaN(colisId) || Number.isNaN(livreurId)) {
        return res.status(400).json({ message: 'ID colis et ID livreur requis.' });
    }

    try {
        res.status(200).json(await colisService.assignerLivreurToColis(colisId, livreurId));
    } catch (error) {
        if (isNotFound(error)) return res.status(404).json({ message: error.message });
        console.error('Erreur assignerLivreur:', error.message);
        res.status(500).json({ message: error.message || 'Erreur interne du serveur.' });
    }
}

async function updateStatut(req, res) {
    const colisId = Number(req.params.id);
    const { statut } = req.body;

    if (Number.isNaN(colisId) || !statut) {
        return res.status(400).json({ message: 'ID colis et statut requis.' });
    }

    try {
        res.status(200).json(await colisService.updateStatutColis(colisId, statut));
    } catch (error) {
        if (isNotFound(error)) return res.status(404).json({ message: error.message });
        if (isValidation(error)) return res.status(400).json({ message: error.message });
        console.error('Erreur updateStatut:', error.message);
        res.status(500).json({ message: error.message || 'Erreur interne du serveur.' });
    }
}

module.exports = {
    getAllColis,
    getColisByClientId,
    createColis,
    updateColis,
    assignerLivreur,
    updateStatut
};
