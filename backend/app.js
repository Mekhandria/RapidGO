// backend/app.js (VERSION CORRECTE)

require('dotenv').config(); 
const express = require('express');
const cors = require('cors'); 
const app = express();
const port = process.env.PORT || 5000; 

// --- Importation des Routes ---
const clientRoutes = require('./src/routes/clients.routes');
const livreurRoutes = require('./src/routes/livreurs.routes'); // ACTIVER CETTE LIGNE
const colisRoutes = require('./src/routes/colis.routes');       // ACTIVER CETTE LIGNE


// --- Middlewares Essentiels ---
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));


// --- Routes Principales ---

app.get('/', (req, res) => {
    res.status(200).json({ 
        message: 'Bienvenue sur l\'API de l\'Agence de Livraison!',
        version: '1.0'
    });
});

// Enregistrement de toutes les routes spécifiques aux entités
app.use('/api/clients', clientRoutes);
app.use('/api/livreurs', livreurRoutes); // ACTIVER CETTE LIGNE
app.use('/api/colis', colisRoutes);     // ACTIVER CETTE LIGNE


// --- Démarrage du Serveur ---
app.listen(port, () => {
    console.log(`Serveur démarré sur le port ${port}`);
    console.log(`Accès à l'API : http://localhost:${port}`);
});