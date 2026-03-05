import axios from 'axios';

const EVOLUTION_URL = import.meta.env.DEV ? '/evolution' : import.meta.env.VITE_EVOLUTION_URL;
const EVOLUTION_API_KEY = import.meta.env.VITE_EVOLUTION_API_KEY;

const instance = axios.create({
    baseURL: EVOLUTION_URL,
    headers: {
        'Content-Type': 'application/json',
        'apikey': EVOLUTION_API_KEY
    }
});

export interface EvolutionInstance {
    name: string;
    profileName?: string;
    profilePicUrl?: string;
    connectionStatus: 'open' | 'connecting' | 'disconnected' | 'close';
    number?: string;
    ownerJid?: string;
}

export const evolutionService = {
    async fetchInstances(): Promise<EvolutionInstance[]> {
        try {
            const response = await instance.get('/instance/fetchInstances');
            return response.data;
        } catch (error) {
            console.error('Error fetching instances:', error);
            throw error;
        }
    },

    async createInstance(name: string): Promise<any> {
        try {
            // Note: A Evolution API aceita instanceName. 
            // O nome amigável pode ser usado no display, mas o instanceName deve ser único.
            const response = await instance.post('/instance/create', {
                instanceName: name,
                token: '',
                qrcode: true,
                integration: 'WHATSAPP-BAILEYS'
            });
            return response.data;
        } catch (error) {
            console.error('Error creating instance:', error);
            throw error;
        }
    },

    async connectInstance(name: string): Promise<any> {
        try {
            const response = await instance.get(`/instance/connect/${encodeURIComponent(name)}`);
            return response.data;
        } catch (error) {
            console.error('Error connecting instance:', error);
            throw error;
        }
    },

    async logoutInstance(name: string): Promise<any> {
        try {
            const response = await instance.delete(`/instance/logout/${encodeURIComponent(name)}`);
            return response.data;
        } catch (error) {
            console.error('Error logging out instance:', error);
            throw error;
        }
    },

    async deleteInstance(name: string): Promise<any> {
        try {
            const response = await instance.delete(`/instance/delete/${encodeURIComponent(name)}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting instance:', error);
            throw error;
        }
    },

    async setWebhook(name: string, data: { url: string; enabled: boolean; events: string[] }): Promise<any> {
        try {
            const response = await instance.post(`/webhook/set/${encodeURIComponent(name)}`, {
                webhook: data
            });
            return response.data;
        } catch (error) {
            console.error('Error setting webhook:', error);
            throw error;
        }
    },

    async updateSettings(name: string, settings: any): Promise<any> {
        try {
            const response = await instance.post(`/settings/set/${encodeURIComponent(name)}`, settings);
            return response.data;
        } catch (error) {
            console.error('Error updating settings:', error);
            throw error;
        }
    },

    async getWebhook(name: string): Promise<any> {
        try {
            const response = await instance.get(`/webhook/find/${encodeURIComponent(name)}`);
            return response.data;
        } catch (error) {
            return null;
        }
    }
};
