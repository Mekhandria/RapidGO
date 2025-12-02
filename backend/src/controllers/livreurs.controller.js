// backend/src/controllers/livreurs.controller.js

const livreurService = require('../services/livreurs.service');

async function getAllLivreurs(req, res) {
    try {
        const livreurs = await livreurService.retrieveAllLivreurs();
        res.status(200).json(livreurs);
    } catch (error) {
        console.error("Erreur getAllLivreurs:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la récupération des livreurs." });
    }
}

async function createLivreur(req, res) {
    try {
        const newLivreur = await livreurService.createNewLivreur(req.body);
        res.status(201).json(newLivreur);
    } catch (error) {
        if (error.message.includes("obligatoires")) {
            return res.status(400).json({ message: error.message });
        }
        console.error("Erreur createLivreur:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la création du livreur." });
    }
}

async function updateLivreur(req, res) {
    const livreurId = parseInt(req.params.id);
    if (isNaN(livreurId)) return res.status(400).json({ message: "ID invalide." });

    try {
        const updatedLivreur = await livreurService.updateExistingLivreur(livreurId, req.body);
        res.status(200).json(updatedLivreur);
    } catch (error) {
        if (error.message.includes("non trouvé")) {
            return res.status(404).json({ message: error.message });
        }
        if (error.message.includes("invalide") || error.message.includes("obligatoires")) {
            return res.status(400).json({ message: error.message });
        }
        console.error("Erreur updateLivreur:", error.message);
        res.status(500).json({ message: "Erreur interne du serveur lors de la mise à jour." });
    }
}

module.exports = {
    getAllLivreurs,
    createLivreur,
    updateLivreur
};