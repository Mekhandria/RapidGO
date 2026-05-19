const clientModel = require('../models/clients.model');

function validateClientData({ nom, contact }) {
    if (!nom || nom.trim().length < 3) {
        throw new Error('Le nom du client est obligatoire et doit contenir au moins 3 caracteres.');
    }

    if (!contact || contact.trim().length < 8) {
        throw new Error('Le contact du client est obligatoire.');
    }
}

async function retrieveAllClients() {
    return clientModel.findAllClients();
}

async function retrieveClientById(id) {
    const client = await clientModel.findClientById(id);
    if (!client) {
        throw new Error(`Client avec l'ID ${id} non trouve.`);
    }
    return client;
}

async function createNewClient(clientData) {
    validateClientData(clientData);
    return clientModel.createClient(clientData);
}

async function updateExistingClient(id, clientData) {
    const existingClient = await clientModel.findClientById(id);
    if (!existingClient) {
        throw new Error(`Client avec l'ID ${id} non trouve.`);
    }

    validateClientData(clientData);
    return clientModel.updateClient(id, clientData);
}

async function deactivateClient(id) {
    const client = await clientModel.deleteClient(id);
    if (!client) {
        throw new Error(`Client avec l'ID ${id} non trouve.`);
    }
    return client;
}

module.exports = {
    retrieveAllClients,
    retrieveClientById,
    createNewClient,
    updateExistingClient,
    deactivateClient
};
