// backend/src/routes/clients.routes.js

const express = require('express');
const clientsController = require('../controllers/clients.controller');
const router = express.Router(); // Création d'un routeur Express

// --- Définition des Endpoints (API) pour les Clients ---

// GET /api/clients/
// Récupère la liste de tous les clients
router.get('/', clientsController.getAllClients);

// POST /api/clients/
// Crée un nouveau client
router.post('/', clientsController.createClient);

// GET /api/clients/:id
// Récupère un client spécifique par ID
router.get('/:id', clientsController.getClientById);

// PUT /api/clients/:id
// Met à jour un client existant par ID
router.put('/:id', clientsController.updateClient);

// DELETE /api/clients/:id
// Désactive (supprime logiquement) un client par ID
router.delete('/:id', clientsController.deleteClient);


module.exports = router;