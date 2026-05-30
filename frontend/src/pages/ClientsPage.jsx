import { useEffect, useMemo, useState } from 'react';
import { Edit3, Plus, RotateCw, Trash2, X } from 'lucide-react';

import Alert from '../components/Alert.jsx';
import LoadingIndicator from '../components/LoadingIndicator.jsx';
import { create, getAll, remove, update } from '../services/api.js';

const emptyClient = {
    nom: '',
    contact: '',
    email: '',
    adresse: '',
    type_activite: '',
    statut: 'actif'
};

const ClientForm = ({ initialValue, onCancel, onSaved }) => {
    const [form, setForm] = useState(initialValue || emptyClient);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const editing = Boolean(initialValue?.id);

    const onChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const onSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');

        try {
            if (editing) {
                await update('clients', form.id, form);
            } else {
                await create('clients', form);
            }
            onSaved(editing ? 'Client modifie avec succes.' : 'Client ajoute avec succes.');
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
                    <label htmlFor="nom">Nom</label>
                    <input id="nom" name="nom" value={form.nom} onChange={onChange} required minLength={3} />
                </div>
                <div className="field">
                    <label htmlFor="contact">Contact</label>
                    <input id="contact" name="contact" value={form.contact} onChange={onChange} required minLength={8} />
                </div>
                <div className="field">
                    <label htmlFor="email">Email</label>
                    <input id="email" name="email" type="email" value={form.email || ''} onChange={onChange} />
                </div>
                <div className="field">
                    <label htmlFor="type_activite">Activite</label>
                    <input id="type_activite" name="type_activite" value={form.type_activite || ''} onChange={onChange} />
                </div>
                <div className="field">
                    <label htmlFor="statut">Statut</label>
                    <select id="statut" name="statut" value={form.statut || 'actif'} onChange={onChange}>
                        <option value="actif">Actif</option>
                        <option value="inactif">Inactif</option>
                    </select>
                </div>
                <div className="field full">
                    <label htmlFor="adresse">Adresse</label>
                    <textarea id="adresse" name="adresse" value={form.adresse || ''} onChange={onChange} />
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

const ClientsPage = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [editingClient, setEditingClient] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredClients = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return clients;

        return clients.filter((client) => (
            String(client.id).includes(query) ||
            client.nom?.toLowerCase().includes(query)
        ));
    }, [clients, searchTerm]);

    const loadClients = async () => {
        setLoading(true);
        try {
            setClients(await getAll('clients'));
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadClients();
    }, []);

    const openCreate = () => {
        setEditingClient(null);
        setShowForm(true);
    };

    const onSaved = (message) => {
        setAlert({ type: 'success', message });
        setShowForm(false);
        setEditingClient(null);
        loadClients();
    };

    const deactivate = async (client) => {
        if (!window.confirm(`Desactiver ${client.nom} ?`)) return;

        try {
            await remove('clients', client.id);
            setAlert({ type: 'success', message: 'Client desactive.' });
            loadClients();
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        }
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Clients</h1>
                    <p className="page-subtitle">Gestion des vendeurs et destinataires enregistres dans la base.</p>
                </div>
                <div className="toolbar">
                    <button className="button secondary" type="button" onClick={loadClients}>
                        <RotateCw size={16} />
                        Actualiser
                    </button>
                    <button className="button" type="button" onClick={openCreate}>
                        <Plus size={16} />
                        Ajouter
                    </button>
                </div>
            </div>

            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

            {showForm && <ClientForm initialValue={editingClient} onCancel={() => setShowForm(false)} onSaved={onSaved} />}

            <section className="table-card">
                <div className="card-header">
                    <h2>Liste des clients</h2>
                    <div className="toolbar">
                        <input
                            className="search-input"
                            type="search"
                            placeholder="Recherche ID ou nom"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                        <span className="badge neutral">{filteredClients.length}/{clients.length} total</span>
                    </div>
                </div>
                {loading ? (
                    <LoadingIndicator />
                ) : filteredClients.length === 0 ? (
                    <div className="empty-state">Aucun client trouve.</div>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Client</th>
                                    <th>Contact</th>
                                    <th>Email</th>
                                    <th>Adresse</th>
                                    <th>Activite</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredClients.map((client) => (
                                    <tr key={client.id}>
                                        <td>
                                            <div className="cell-main">{client.nom}</div>
                                            <div className="cell-muted">ID #{client.id}</div>
                                        </td>
                                        <td>{client.contact}</td>
                                        <td>{client.email || '-'}</td>
                                        <td>{client.adresse || '-'}</td>
                                        <td>{client.type_activite || '-'}</td>
                                        <td>
                                            <span className={`badge ${client.statut === 'actif' ? 'success' : 'neutral'}`}>
                                                {client.statut}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="actions">
                                                <button className="icon-button" type="button" onClick={() => { setEditingClient(client); setShowForm(true); }} aria-label="Modifier">
                                                    <Edit3 size={16} />
                                                </button>
                                                <button className="icon-button" type="button" onClick={() => deactivate(client)} aria-label="Desactiver">
                                                    <Trash2 size={16} />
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

export default ClientsPage;
