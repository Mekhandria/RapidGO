const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432
});

pool.connect((err, client, release) => {
    if (err) {
        console.error('Erreur de connexion PostgreSQL:', err.stack);
        return;
    }

    console.log('Connexion PostgreSQL reussie.');
    release();
});

module.exports = {
    query: (text, params) => pool.query(text, params)
};
