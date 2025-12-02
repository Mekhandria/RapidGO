// backend/src/routes/colis.routes.js

const express = require('express');
const colisController = require('../controllers/colis.controller');
const router = express.Router(); 

// --- Endpoints Agence ---

// GET /api/colis/ : Tous les colis (Dashboard Agence)
router.get('/', colisController.getAllColis); 

// POST /api/colis/ : Ajouter un colis (Client/Vendeur)
router.post('/', colisController.createColis); 

// PUT /api/colis/:id/assigner : Assigner un livreur à un colis (Agence)
router.put('/:id/assigner', colisController.assignerLivreur); 

// PUT /api/colis/:id/statut : Mettre à jour le statut du colis (Livreur)
router.put('/:id/statut', colisController.updateStatut); 


// --- Endpoints Client ---

// GET /api/colis/client/:id : Colis spécifiques à un client (Vue Client)
router.get('/client/:id', colisController.getColisByClientId);


module.exports = router;