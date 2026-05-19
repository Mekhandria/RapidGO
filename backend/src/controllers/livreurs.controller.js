const livreurService = require('../services/livreurs.service');

const isNotFound = (error) => error.message.includes('non trouve') || error.message.includes('non trouv');
const isValidation = (error) => error.message.includes('obligatoire') || error.message.includes('invalide');

async function getAllLivreurs(req, res) {
    try {
        res.status(200).json(await livreurService.retrieveAllLivreurs());
    } catch (error) {
        console.error('Erreur getAllLivreurs:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

async function createLivreur(req, res) {
    try {
        res.status(201).json(await livreurService.createNewLivreur(req.body));
    } catch (error) {
        if (isValidation(error)) return res.status(400).json({ message: error.message });
        console.error('Erreur createLivreur:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

async function updateLivreur(req, res) {
    const livreurId = Number(req.params.id);
    if (Number.isNaN(livreurId)) {
        return res.status(400).json({ message: 'ID livreur invalide.' });
    }

    try {
        res.status(200).json(await livreurService.updateExistingLivreur(livreurId, req.body));
    } catch (error) {
        if (isNotFound(error)) return res.status(404).json({ message: error.message });
        if (isValidation(error)) return res.status(400).json({ message: error.message });
        console.error('Erreur updateLivreur:', error.message);
        res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
}

module.exports = {
    getAllLivreurs,
    createLivreur,
    updateLivreur
};
