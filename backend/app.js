require('dotenv').config();

const cors = require('cors');
const express = require('express');

const clientRoutes = require('./src/routes/clients.routes');
const colisRoutes = require('./src/routes/colis.routes');
const livreurRoutes = require('./src/routes/livreurs.routes');

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = new Set([
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:4173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:4173'
].filter(Boolean));

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) return callback(null, true);
        return callback(new Error('Origine non autorisee par CORS.'));
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.status(200).json({
        message: "Bienvenue sur l'API RapidGo.",
        version: '1.0'
    });
});

app.use('/api/clients', clientRoutes);
app.use('/api/colis', colisRoutes);
app.use('/api/livreurs', livreurRoutes);

app.listen(port, () => {
    console.log(`Serveur RapidGo demarre sur http://localhost:${port}`);
});
