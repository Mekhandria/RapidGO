import { useEffect, useMemo, useState } from 'react';
import { Edit3, Plus, RotateCw, X } from 'lucide-react';

import Alert from '../components/Alert.jsx';
import LoadingIndicator from '../components/LoadingIndicator.jsx';
import { create, getAll, update } from '../services/api.js';

const emptyLivreur = {
    nom: '',
    contact: '',
    zone: '',
    statut: 'disponible'
};

const livreurStatus = ['disponible', 'en mission', 'pause', 'indisponible'];

const statusClass = (status) => {
    if (status === 'disponible') return 'success';
    if (status === 'en mission') return 'warning';
    if (status === 'indisponible') return 'danger';
    return 'neutral';
};

const LivreurForm = ({ initialValue, onCancel, onSaved }) => {
    const [form, setForm] = useState(initialValue || emptyLivreur);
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
                await update('livreurs', form.id, form);
            } else {
                await create('livreurs', form);
            }
            onSaved(editing ? 'Livreur modifie avec succes.' : 'Livreur ajoute avec succes.');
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
                    <label htmlFor="zone">Zone</label>
                    <input id="zone" name="zone" value={form.zone} onChange={onChange} required />
                </div>
                <div className="field">
                    <label htmlFor="statut">Statut</label>
                    <select id="statut" name="statut" value={form.statut || 'disponible'} onChange={onChange}>
                        {livreurStatus.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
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

const LivreursPage = () => {
    const [livreurs, setLivreurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [editingLivreur, setEditingLivreur] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredLivreurs = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return livreurs;

        return livreurs.filter((livreur) => (
            String(livreur.id).includes(query) ||
            livreur.nom?.toLowerCase().includes(query)
        ));
    }, [livreurs, searchTerm]);

    const loadLivreurs = async () => {
        setLoading(true);
        try {
            setLivreurs(await getAll('livreurs'));
        } catch (err) {
            setAlert({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLivreurs();
    }, []);

    const onSaved = (message) => {
        setAlert({ type: 'success', message });
        setShowForm(false);
        setEditingLivreur(null);
        loadLivreurs();
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Livreurs</h1>
                    <p className="page-subtitle">Suivi des contacts, zones et disponibilites des livreurs.</p>
                </div>
                <div className="toolbar">
                    <button className="button secondary" type="button" onClick={loadLivreurs}>
                        <RotateCw size={16} />
                        Actualiser
                    </button>
                    <button className="button" type="button" onClick={() => { setEditingLivreur(null); setShowForm(true); }}>
                        <Plus size={16} />
                        Ajouter
                    </button>
                </div>
            </div>

            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

            {showForm && <LivreurForm initialValue={editingLivreur} onCancel={() => setShowForm(false)} onSaved={onSaved} />}

            <section className="table-card">
                <div className="card-header">
                    <h2>Liste des livreurs</h2>
                    <div className="toolbar">
                        <input
                            className="search-input"
                            type="search"
                            placeholder="Recherche ID ou nom"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                        <span className="badge neutral">{filteredLivreurs.length}/{livreurs.length} total</span>
                    </div>
                </div>
                {loading ? (
                    <LoadingIndicator />
                ) : filteredLivreurs.length === 0 ? (
                    <div className="empty-state">Aucun livreur trouve.</div>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Livreur</th>
                                    <th>Contact</th>
                                    <th>Zone</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLivreurs.map((livreur) => (
                                    <tr key={livreur.id}>
                                        <td>
                                            <div className="cell-main">{livreur.nom}</div>
                                            <div className="cell-muted">ID #{livreur.id}</div>
                                        </td>
                                        <td>{livreur.contact}</td>
                                        <td>{livreur.zone}</td>
                                        <td><span className={`badge ${statusClass(livreur.statut)}`}>{livreur.statut}</span></td>
                                        <td>
                                            <div className="actions">
                                                <button className="icon-button" type="button" onClick={() => { setEditingLivreur(livreur); setShowForm(true); }} aria-label="Modifier">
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

export default LivreursPage;
