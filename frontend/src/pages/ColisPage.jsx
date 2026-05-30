import { useEffect, useMemo, useState } from 'react';
import { Edit3, Plus, RotateCw, Truck, X } from 'lucide-react';

import Alert from '../components/Alert.jsx';
import LoadingIndicator from '../components/LoadingIndicator.jsx';
import { assignLivreur, createColis, getAll, updateColis, updateColisStatus } from '../services/api.js';

const colisStatuses = [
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

const colisTypes = ['Colis < 5Kg', '5Kg < Colis <= 10Kg', 'Colis > 10Kg', 'Colis > 50'];

const statusClass = (status) => {
    if (status === 'Livré') return 'success';
    if (status === 'Disponible au point relais / Consigne') return 'neutral';
    if (status === 'Commande reçue / En attente de préparation' || status === 'En cours de préparation') return 'warning';
    return 'neutral';
};

const emptyColis = {
    code_suivi: '',
    nom: '',
    client_id: '',
    destinataire_id: '',
    type: 'petit',
    dest_nom: '',
    lieu_depart: '',
    lieu_livraison: '',
    numero_recepteur: '',
    instructions: ''
};

const toFormValue = (colis) => {
    if (!colis) return emptyColis;

    return {
        code_suivi: colis.code_suivi || '',
        nom: colis.nom || '',
        client_id: colis.client_id ? String(colis.client_id) : '',
        destinataire_id: '',
        type: colis.type || 'petit',
        dest_nom: colis.dest_nom || '',
        lieu_depart: colis.lieu_depart || '',
        lieu_livraison: colis.lieu_livraison || '',
        numero_recepteur: colis.numero_recepteur || '',
        instructions: colis.instructions || ''
    };
};

const ColisForm = ({ clients, colisToEdit, onCancel, onSaved }) => {
    const [form, setForm] = useState(toFormValue(colisToEdit));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const editing = Boolean(colisToEdit?.id);

    const activeClients = clients.filter((client) => client.statut === 'actif');

    const onChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const onDestinataireChange = (event) => {
        const destinataireId = event.target.value;
        const destinataire = clients.find((client) => String(client.id) === String(destinataireId));
        setForm((current) => ({
            ...current,
            destinataire_id: destinataireId,
            dest_nom: destinataire?.nom || current.dest_nom,
            numero_recepteur: destinataire?.contact || current.numero_recepteur,
            lieu_livraison: destinataire?.adresse || current.lieu_livraison
        }));
    };

    const onSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');

        const payload = {
            ...form,
            client_id: Number(form.client_id),
            destinataire_id: form.destinataire_id ? Number(form.destinataire_id) : undefined
        };

        try {
            if (editing) {
                await updateColis(colisToEdit.id, payload);
                onSaved('Colis modifie avec succes.');
            } else {
                await createColis(payload);
                onSaved('Colis ajoute avec succes.');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="form-panel" onSubmit={onSubmit}>
            <Alert type="error" message={error} onClose={() => setError('')} />
            <div className="form-grid">
                <div className="field">
                    <label htmlFor="nom">Nom du colis</label>
                    <input id="nom" name="nom" value={form.nom} onChange={onChange} required />
                </div>
                <div className="field">
                    <label htmlFor="code_suivi">Code suivi</label>
                    <input id="code_suivi" name="code_suivi" value={form.code_suivi} onChange={onChange} placeholder="Auto si vide" />
                </div>
                <div className="field">
                    <label htmlFor="type">Type</label>
                    <select id="type" name="type" value={form.type} onChange={onChange}>
                        {colisTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                <div className="field">
                    <label htmlFor="client_id">Client expediteur</label>
                    <select id="client_id" name="client_id" value={form.client_id} onChange={onChange} required>
                        <option value="">Choisir un client</option>
                        {activeClients.map((client) => <option key={client.id} value={client.id}>{client.nom}</option>)}
                    </select>
                </div>
                <div className="field">
                    <label htmlFor="destinataire_id">Destinataire existant</label>
                    <select id="destinataire_id" name="destinataire_id" value={form.destinataire_id} onChange={onDestinataireChange}>
                        <option value="">Aucun</option>
                        {activeClients.map((client) => <option key={client.id} value={client.id}>{client.nom}</option>)}
                    </select>
                </div>
                <div className="field">
                    <label htmlFor="dest_nom">Nom destinataire</label>
                    <input id="dest_nom" name="dest_nom" value={form.dest_nom} onChange={onChange} required />
                </div>
                <div className="field">
                    <label htmlFor="numero_recepteur">Numero recepteur</label>
                    <input id="numero_recepteur" name="numero_recepteur" value={form.numero_recepteur} onChange={onChange} required minLength={8} />
                </div>
                <div className="field">
                    <label htmlFor="lieu_depart">Lieu de depart</label>
                    <input id="lieu_depart" name="lieu_depart" value={form.lieu_depart} onChange={onChange} required />
                </div>
                <div className="field">
                    <label htmlFor="lieu_livraison">Lieu de livraison</label>
                    <input id="lieu_livraison" name="lieu_livraison" value={form.lieu_livraison} onChange={onChange} required />
                </div>
                <div className="field full">
                    <label htmlFor="instructions">Instructions</label>
                    <textarea id="instructions" name="instructions" value={form.instructions} onChange={onChange} />
                </div>
                <div className="form-actions">
                    <button className="button secondary" type="button" onClick={onCancel}>
                        <X size={16} />
                        Annuler
                    </button>
                    <button className="button" type="submit" disabled={saving}>
                        {saving ? 'Enregistrement...' : 'Enregistrer'}
                    </button>
                </div>
            </div>
        </form>
    );
};

const ColisPage = () => {
    const [colis, setColis] = useState([]);
    const [clients, setClients] = useState([]);
    const [livreurs, setLivreurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingColis, setEditingColis] = useState(null);
    const [assigning, setAssigning] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

    const availableLivreurs = useMemo(
        () => livreurs.filter((livreur) => livreur.statut === 'disponible'),
        [livreurs]
    );

    const filteredColis = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return colis;

        return colis.filter((item) => (
            String(item.id).includes(query) ||
            item.nom?.toLowerCase().includes(query) ||
            item.code_suivi?.toLowerCase().includes(query) ||
            item.dest_nom?.toLowerCase().includes(query) ||
            item.client_nom?.toLowerCase().includes(query)
        ));
    }, [colis, searchTerm]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [colisData, clientsData, livreursData] = await Promise.all([
                getAll('colis'),
                getAll('clients'),
                getAll('livreurs')
            ]);
            setColis(colisData);
            setClients(clientsData);
            setLivreurs(livreursData);
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const openCreate = () => {
        setEditingColis(null);
        setShowForm(true);
    };

    const openEdit = (item) => {
        setEditingColis(item);
        setShowForm(true);
    };

    const onSaved = (message) => {
        setAlert({ type: 'success', message });
        setShowForm(false);
        setEditingColis(null);
        loadData();
    };

    const changeStatus = async (colisId, statut) => {
        try {
            await updateColisStatus(colisId, statut);
            setAlert({ type: 'success', message: 'Statut mis a jour.' });
            loadData();
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        }
    };

    const assign = async (colisId) => {
        const livreurId = assigning[colisId];
        if (!livreurId) return;

        try {
            await assignLivreur(colisId, livreurId);
            setAlert({ type: 'success', message: 'Livreur assigne.' });
            setAssigning((current) => ({ ...current, [colisId]: '' }));
            loadData();
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        }
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Colis</h1>
                    <p className="page-subtitle">Creation, modification, assignation et suivi des livraisons.</p>
                </div>
                <div className="toolbar">
                    <button className="button secondary" type="button" onClick={loadData}>
                        <RotateCw size={16} />
                        Actualiser
                    </button>
                    <button className="button" type="button" onClick={openCreate}>
                        <Plus size={16} />
                        Nouveau colis
                    </button>
                </div>
            </div>

            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

            {showForm && (
                <ColisForm
                    clients={clients}
                    colisToEdit={editingColis}
                    onCancel={() => { setShowForm(false); setEditingColis(null); }}
                    onSaved={onSaved}
                />
            )}

            <section className="table-card">
                <div className="card-header">
                    <h2>Liste des colis</h2>
                    <div className="toolbar">
                        <input
                            className="search-input"
                            type="search"
                            placeholder="Recherche ID ou nom"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                        <span className="badge neutral">{filteredColis.length}/{colis.length} total</span>
                    </div>
                </div>
                {loading ? (
                    <LoadingIndicator />
                ) : filteredColis.length === 0 ? (
                    <div className="empty-state">Aucun colis trouve.</div>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Colis</th>
                                    <th>Client</th>
                                    <th>Trajet</th>
                                    <th>Destinataire</th>
                                    <th>Livreur</th>
                                    <th>Statut</th>
                                    <th>Prix</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredColis.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="cell-main">{item.code_suivi || `#${item.id}`}</div>
                                            <div className="cell-muted">{item.nom} - {item.type}</div>
                                            {item.instructions && <div className="cell-muted">{item.instructions}</div>}
                                        </td>
                                        <td>{item.client_nom || `Client #${item.client_id}`}</td>
                                        <td>
                                            <div>{item.lieu_depart || '-'}</div>
                                            <div className="cell-muted">vers {item.lieu_livraison}</div>
                                        </td>
                                        <td>
                                            <div>{item.dest_nom || '-'}</div>
                                            <div className="cell-muted">{item.numero_recepteur}</div>
                                        </td>
                                        <td>
                                            {item.livreur_nom ? (
                                                <span className="badge success">{item.livreur_nom}</span>
                                            ) : (
                                                <div className="toolbar">
                                                    <select
                                                        value={assigning[item.id] || ''}
                                                        onChange={(event) => setAssigning((current) => ({ ...current, [item.id]: event.target.value }))}
                                                    >
                                                        <option value="">Choisir</option>
                                                        {availableLivreurs.map((livreur) => (
                                                            <option key={livreur.id} value={livreur.id}>{livreur.nom}</option>
                                                        ))}
                                                    </select>
                                                    <button className="icon-button" type="button" onClick={() => assign(item.id)} aria-label="Assigner">
                                                        <Truck size={16} />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                        <td>
                                            <div className="toolbar">
                                                <span className={`badge ${statusClass(item.statut)}`}>{item.statut}</span>
                                                <select value={item.statut} onChange={(event) => changeStatus(item.id, event.target.value)}>
                                                    {colisStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                                                </select>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="cell-main">{Number(item.prix_livraison || 0).toFixed(2)}</div>
                                            <div className="cell-muted">MAD</div>
                                        </td>
                                        <td>
                                            <div className="actions">
                                                <button className="icon-button" type="button" onClick={() => openEdit(item)} aria-label="Modifier">
                                                    <Edit3 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );
};

export default ColisPage;
