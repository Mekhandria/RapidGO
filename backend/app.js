// backend/app.js

require('dotenv').config(); // Charge les variables d'environnement du fichier .env
const express = require('express');
const cors = require('cors'); // Pour permettre à React de communiquer avec le backend
const app = express();
const port = process.env.PORT || 5000; // Définit le port, par défaut 5000

// --- Importation des Routes ---
const clientRoutes = require('./src/routes/clients.routes');
// Les autres routes (Colis et Livreurs) seront ajoutées ici :
// const colisRoutes = require('./src/routes/colis.routes');
// const livreurRoutes = require('./src/routes/livreurs.routes');


// --- Middlewares Essentiels ---

// 1. CORS : Permet aux requêtes provenant du frontend (ex: http://localhost:3000) d'accéder au backend
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000', // À adapter à l'URL de ton application React
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));

// 2. Body Parser : Permet de lire les données JSON envoyées dans le corps des requêtes POST/PUT
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));


// --- Routes Principales ---

// Route de base (Test de santé de l'API)
app.get('/', (req, res) => {
    res.status(200).json({ 
        message: 'Bienvenue sur l\'API de l\'Agence de Livraison!',
        version: '1.0'
    });
});

// Enregistrement des routes spécifiques aux entités
app.use('/api/clients', clientRoutes);
// app.use('/api/colis', colisRoutes);
// app.use('/api/livreurs', livreurRoutes);


// --- Démarrage du Serveur ---
app.listen(port, () => {
    console.log(`Serveur démarré sur le port ${port}`);
    console.log(`Accès à l'API : http://localhost:${port}`);
});