// backend/src/config/db.js

const { Pool } = require('pg');

// Assurez-vous que ces variables sont définies dans votre fichier .env
// Ex: DB_USER=monutilisateur, DB_HOST=localhost, DB_DATABASE=monagence
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432, 
});

// Test de connexion optionnel
pool.connect((err, client, release) => {
    if (err) {
        console.error('Erreur de connexion à la base de données:', err.stack);
        return;
    }
    console.log('Connexion PostgreSQL réussie!');
    release(); // Relâche le client après le test
});

// Export de la fonction de requête pour l'utiliser dans les modèles
// Permet d'exécuter des requêtes de manière centralisée
module.exports = {
    query: (text, params) => pool.query(text, params),
};