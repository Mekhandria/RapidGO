// backend/src/routes/livreurs.routes.js

const express = require('express');
const livreursController = require('../controllers/livreurs.controller');
const router = express.Router(); 

// GET /api/livreurs/ : Liste de tous les livreurs
router.get('/', livreursController.getAllLivreurs);

// POST /api/livreurs/ : Crée un nouveau livreur
router.post('/', livreursController.createLivreur);

// PUT /api/livreurs/:id : Met à jour les infos d'un livreur
router.put('/:id', livreursController.updateLivreur);


module.exports = router;