require('dotenv').config();

const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432
});

const COLIS_STATUSES = [
    'Commande reçue / En attente de préparation',
    'En cours de préparation',
    "Prêt pour l'expédition / Étiquette créée",
    'Expédié / Récupéré par le transporteur',
    'En transit / Acheminement en cours',
    "Arrivé à l'agence locale",
    'En cours de livraison / En tournée',
    'Disponible au point relais / Consigne',
    'Livré'
];

function sqlString(value) {
    return `'${value.replace(/'/g, "''")}'`;
}

async function columnExists(client, tableName, columnName) {
    const result = await client.query(
        `SELECT 1
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = $1
           AND column_name = $2`,
        [tableName, columnName]
    );
    return result.rowCount > 0;
}

async function tableExists(client, tableName) {
    const result = await client.query(
        `SELECT 1
         FROM information_schema.tables
         WHERE table_schema = 'public'
           AND table_name = $1`,
        [tableName]
    );
    return result.rowCount > 0;
}

async function ensureColumn(client, tableName, columnName, definition) {
    if (!(await columnExists(client, tableName, columnName))) {
        await client.query(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
    }
}

async function resetSequence(client, tableName, sequenceName) {
    if (!(await tableExists(client, tableName))) return;

    await client.query(`
        SELECT setval(
            $1::regclass,
            COALESCE((SELECT MAX(id) FROM ${tableName}), 1),
            EXISTS(SELECT 1 FROM ${tableName})
        );
    `, [`public.${sequenceName}`]);
}

async function run() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        if ((await columnExists(client, 'clients', 'telephone')) && !(await columnExists(client, 'clients', 'contact'))) {
            await client.query('ALTER TABLE clients RENAME COLUMN telephone TO contact');
        }

        await ensureColumn(client, 'clients', 'contact', 'VARCHAR(50)');
        await ensureColumn(client, 'clients', 'email', 'VARCHAR(150)');

        if ((await columnExists(client, 'colis', 'dest_adresse')) && !(await columnExists(client, 'colis', 'lieu_livraison'))) {
            await client.query('ALTER TABLE colis RENAME COLUMN dest_adresse TO lieu_livraison');
        }

        if ((await columnExists(client, 'colis', 'dest_numero_recepteur')) && !(await columnExists(client, 'colis', 'numero_recepteur'))) {
            await client.query('ALTER TABLE colis RENAME COLUMN dest_numero_recepteur TO numero_recepteur');
        }

        await ensureColumn(client, 'colis', 'code_suivi', 'VARCHAR(50)');
        await ensureColumn(client, 'colis', 'lieu_depart', 'TEXT');
        await ensureColumn(client, 'colis', 'dest_nom', 'VARCHAR(100)');
        await ensureColumn(client, 'colis', 'lieu_livraison', 'TEXT');
        await ensureColumn(client, 'colis', 'numero_recepteur', 'VARCHAR(50)');
        await ensureColumn(client, 'colis', 'nom', "VARCHAR(100) DEFAULT 'Inconnu'");

        await client.query('ALTER TABLE colis ALTER COLUMN code_suivi DROP NOT NULL');
        await client.query("ALTER TABLE colis ALTER COLUMN code_suivi SET DEFAULT ('RG-' || upper(substr(md5(random()::text), 1, 8)))");
        await client.query('ALTER TABLE colis ALTER COLUMN dest_nom DROP NOT NULL');
        await client.query(`
            UPDATE colis
            SET statut = CASE statut
                WHEN 'En attente' THEN 'Commande reçue / En attente de préparation'
                WHEN 'Pris en charge' THEN 'Expédié / Récupéré par le transporteur'
                WHEN 'En cours de livraison' THEN 'En cours de livraison / En tournée'
                WHEN 'Livre' THEN 'Livré'
                WHEN 'LivrÃ©' THEN 'Livré'
                WHEN 'Livr‚' THEN 'Livré'
                ELSE statut
            END;
        `);
        await client.query(`
            UPDATE colis
            SET statut = 'Commande reçue / En attente de préparation'
            WHERE statut NOT IN (${COLIS_STATUSES.map(sqlString).join(', ')});
        `);
        await client.query('ALTER TABLE colis DROP CONSTRAINT IF EXISTS colis_statut_check');
        await client.query(`
            ALTER TABLE colis
            ADD CONSTRAINT colis_statut_check
            CHECK (statut IN (${COLIS_STATUSES.map(sqlString).join(', ')}));
        `);

        await resetSequence(client, 'clients', 'clients_id_seq');
        await resetSequence(client, 'colis', 'colis_id_seq');
        await resetSequence(client, 'livreurs', 'livreurs_id_seq');
        await resetSequence(client, 'historique_preuves', 'historique_preuves_id_seq');

        await client.query('COMMIT');
        console.log('Migration terminee.');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

run().catch((error) => {
    console.error(error);
    process.exit(1);
});
