const express = require('express');
const colisController = require('../controllers/colis.controller');

const router = express.Router();

router.get('/', colisController.getAllColis);
router.post('/', colisController.createColis);
router.put('/:id', colisController.updateColis);
router.put('/:id/assigner', colisController.assignerLivreur);
router.put('/:id/statut', colisController.updateStatut);
router.get('/client/:id', colisController.getColisByClientId);

module.exports = router;
