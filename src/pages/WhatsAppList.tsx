import React, { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Switch } from '../components/ui/Switch';
import { ConfirmationModal } from '../components/ui/ConfirmationModal';
import { MessageSquare, Plus, RefreshCw, LogOut, Trash2, QrCode, AlertCircle, CheckCircle2, Clock, X } from 'lucide-react';
import { evolutionService } from '../services/evolution';
import type { EvolutionInstance } from '../services/evolution';

export interface InstanceWithWebhook extends EvolutionInstance {
    webhookEnabled?: boolean;
}

export const WhatsAppList: React.FC = () => {
    const [instances, setInstances] = useState<InstanceWithWebhook[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [newInstanceName, setNewInstanceName] = useState('');
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [togglingWebhook, setTogglingWebhook] = useState<string | null>(null);
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        type: 'delete' | 'logout' | null;
        instanceName: string | null;
    }>({ isOpen: false, type: null, instanceName: null });
    const [actionLoading, setActionLoading] = useState(false);

    const fetchInstances = async () => {
        try {
            setLoading(true);
            const data = await evolutionService.fetchInstances();

            // Busca o status do webhook para cada instância filtrada para não carregar demais à toa
            const filteredData = data.filter(instance => {
                const profilename = instance.profileName?.toLowerCase() || "";
                const name = instance.name?.toLowerCase() || "";
                const isOfficial1 = profilename.includes("casas & chalés curitiba");
                const isOfficial2 = profilename.includes("casas e chalés curitiba- filial mg");
                const isFromPanel = name.startsWith("painel_");
                return isOfficial1 || isOfficial2 || isFromPanel;
            });

            const instancesWithHooks = await Promise.all(filteredData.map(async (inst) => {
                const webhook = await evolutionService.getWebhook(inst.name);
                return {
                    ...inst,
                    webhookEnabled: webhook?.enabled || false
                };
            }));

            setInstances(instancesWithHooks);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching instances:', err);
            setError('Não foi possível carregar as instâncias. Verifique a URL e a API Key no arquivo .env.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInstances();
    }, []);

    const handleCreateInstance = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newInstanceName.trim()) return;

        const cleanName = newInstanceName.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
        const uniqueId = `PAINEL_${cleanName}_${Date.now()}`;

        try {
            setLoading(true);
            // 1. Cria a instância
            const response = await evolutionService.createInstance(uniqueId);

            // 2. Tenta configurar Webhook e Settings (com tratamento de erro próprio para não travar o QR Code)
            try {
                await evolutionService.setWebhook(uniqueId, {
                    url: 'https://webhook.grupoeliteempresarial.com.br/webhook/b7dc831d-2d33-491b-b40e-29d3c636d519',
                    enabled: true,
                    events: ['MESSAGES_UPSERT']
                });

                await evolutionService.updateSettings(uniqueId, {
                    groupsIgnore: true,
                    rejectCall: false,
                    alwaysOnline: false,
                    readMessages: false,
                    readStatus: false,
                    syncFullHistory: false
                });
            } catch (setupErr) {
                console.warn('Falha na configuração automática, mas a instância foi criada:', setupErr);
            }

            if (response.qrcode?.base64) {
                setQrCode(response.qrcode.base64);
            }
            setIsCreating(false);
            setNewInstanceName('');
            await fetchInstances();
        } catch (err: any) {
            console.error('Error creating instance:', err);
            const apiError = err.response?.data?.response?.message?.[0] ||
                err.response?.data?.message ||
                'Erro ao criar instância. Verifique se o nome já existe.';
            setError(typeof apiError === 'string' ? apiError : 'Erro na API Evolution');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleWebhook = async (instanceName: string, currentEnabled: boolean) => {
        try {
            setTogglingWebhook(instanceName);
            await evolutionService.setWebhook(instanceName, {
                url: 'https://webhook.grupoeliteempresarial.com.br/webhook/b7dc831d-2d33-491b-b40e-29d3c636d519',
                enabled: !currentEnabled,
                events: ['MESSAGES_UPSERT']
            });
            await fetchInstances();
        } catch (err) {
            console.error('Error toggling webhook:', err);
            setError('Erro ao alterar o status da instância.');
        } finally {
            setTogglingWebhook(null);
        }
    };

    const handleConfirmAction = async () => {
        if (!confirmModal.instanceName || !confirmModal.type) return;

        try {
            setActionLoading(true);
            if (confirmModal.type === 'delete') {
                await evolutionService.deleteInstance(confirmModal.instanceName);
            } else {
                await evolutionService.logoutInstance(confirmModal.instanceName);
            }
            await fetchInstances();
            setConfirmModal({ isOpen: false, type: null, instanceName: null });
        } catch (err: any) {
            console.error(`Error during ${confirmModal.type}:`, err);
            setError(`Erro ao ${confirmModal.type === 'delete' ? 'excluir' : 'desconectar'} instância.`);
        } finally {
            setActionLoading(false);
        }
    };

    const handleLogout = (name: string) => {
        setConfirmModal({ isOpen: true, type: 'logout', instanceName: name });
    };

    const handleDelete = (name: string) => {
        setConfirmModal({ isOpen: true, type: 'delete', instanceName: name });
    };

    const getStatusIcon = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'open':
                return <CheckCircle2 size={18} color="var(--success)" />;
            case 'connecting':
                return <RefreshCw size={18} className="spin" color="var(--accent-primary)" />;
            case 'close':
            case 'disconnected':
                return <AlertCircle size={18} color="var(--danger)" />;
            default:
                return <Clock size={18} color="var(--text-muted)" />;
        }
    };

    // Extrai o número do ownerJid (ex: 554199999999@s.whatsapp.net -> 554199999999)
    const formatJidNumber = (jid?: string) => {
        if (!jid) return null;
        return jid.split('@')[0];
    };

    // Extrai o nome amigável do ID criado pelo painel (PAINEL_NOME_TIMESTAMP -> NOME)
    const getFriendlyNameFromId = (id: string) => {
        if (!id.startsWith('PAINEL_')) return id;
        const parts = id.split('_');
        if (parts.length < 3) return id;
        return parts.slice(1, -1).join(' '); // Pega tudo entre PAINEL_ e o TIMESTAMP
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Conexões WhatsApp</h2>
                    <p className="text-secondary">Gerencie suas instâncias da Evolution API e pareie novos aparelhos.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <Button variant="secondary" onClick={fetchInstances} title="Atualizar Lista">
                        <RefreshCw size={20} className={loading && !isCreating ? 'spin' : ''} />
                    </Button>
                    <Button onClick={() => setIsCreating(true)} icon={<Plus size={20} />}>Nova Conexão</Button>
                </div>
            </div>

            {error && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            {/* Creation Modal / Form Overlay */}
            {isCreating && (
                <div className="flex-center" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, backdropFilter: 'blur(8px)', padding: '20px' }}>
                    <div className="glass-panel animate-scale-in" style={{ maxWidth: '450px', width: '100%', padding: '32px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '1.5rem' }}>Criar Nova Conexão</h3>
                            <Button variant="ghost" onClick={() => setIsCreating(false)} style={{ padding: '8px' }}>
                                <X size={24} />
                            </Button>
                        </div>
                        <form onSubmit={handleCreateInstance}>
                            <div className="input-group" style={{ marginBottom: '24px' }}>
                                <label>Nome de Identificação (Apenas para organização)</label>
                                <Input
                                    placeholder="Ex: Chalé Curitiba Fiscal"
                                    value={newInstanceName}
                                    onChange={e => setNewInstanceName(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>Cancelar</Button>
                                <Button type="submit" loading={loading} icon={<QrCode size={18} />}>Gerar QR Code</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* QR Code Viewer */}
            {qrCode && (
                <div className="flex-center" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 110, backdropFilter: 'blur(10px)', padding: '20px' }}>
                    <div className="glass-panel animate-scale-in" style={{ maxWidth: '400px', width: '100%', padding: '32px', textAlign: 'center' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Escaneie o QR Code</h3>
                        <p className="text-secondary" style={{ marginBottom: '24px' }}>Abra o WhatsApp no seu celular {'>'} Aparelhos Conectados {'>'} Conectar um Aparelho.</p>
                        <div style={{ background: 'white', padding: '12px', borderRadius: '12px', display: 'inline-block', marginBottom: '24px', boxShadow: '0 0 30px rgba(139, 92, 246, 0.3)' }}>
                            <img src={qrCode} alt="WhatsApp QR Code" style={{ width: '250px', height: '250px', display: 'block' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <Button onClick={() => { setQrCode(null); fetchInstances(); }}>Concluí o Escaneamento</Button>
                        </div>
                    </div>
                </div>
            )}

            {loading && !instances.length ? (
                <div className="flex-center" style={{ padding: '64px' }}>
                    <span className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                </div>
            ) : (
                <div className="grid-cards">
                    {instances.length === 0 ? (
                        <div className="glass-panel" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '64px', color: 'var(--text-muted)' }}>
                            <MessageSquare size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
                            <p>Nenhuma instância autorizada encontrada na Evolution API.</p>
                        </div>
                    ) : (
                        instances.map(instance => (
                            <div key={instance.name} className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: '24px', flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)' }}>
                                            {getStatusIcon(instance.connectionStatus)}
                                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'uppercase' }}>
                                                {instance.connectionStatus}
                                            </span>
                                        </div>

                                        <Switch
                                            checked={!!instance.webhookEnabled}
                                            onChange={() => handleToggleWebhook(instance.name, !!instance.webhookEnabled)}
                                            loading={togglingWebhook === instance.name}
                                            label={instance.webhookEnabled ? "ATIVO" : "DESATIVO"}
                                        />
                                    </div>

                                    <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', fontWeight: 600 }}>
                                        {getFriendlyNameFromId(instance.name)}
                                    </h3>
                                    {(instance.profileName && instance.profileName !== getFriendlyNameFromId(instance.name)) && (
                                        <p style={{ color: 'var(--accent-primary)', fontWeight: 500, fontSize: '0.825rem', marginBottom: '16px' }}>
                                            Conta: {instance.profileName}
                                        </p>
                                    )}

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span>WhatsApp:</span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                                                {formatJidNumber(instance.ownerJid) || 'Não conectado'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="secondary"
                                        style={{ padding: '8px', color: 'var(--danger)' }}
                                        title="Excluir"
                                        onClick={() => handleDelete(instance.name)}
                                    >
                                        <Trash2 size={18} />
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        style={{ padding: '8px' }}
                                        title="Desconectar"
                                        onClick={() => handleLogout(instance.name)}
                                    >
                                        <LogOut size={18} />
                                    </Button>
                                    {instance.connectionStatus !== 'open' && (
                                        <Button
                                            variant="secondary"
                                            style={{ padding: '8px' }}
                                            title="Conectar / QR Code"
                                            onClick={async () => {
                                                const res = await evolutionService.connectInstance(instance.name);
                                                if (res.base64) setQrCode(res.base64);
                                            }}
                                        >
                                            <QrCode size={18} />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => !actionLoading && setConfirmModal({ ...confirmModal, isOpen: false })}
                onConfirm={handleConfirmAction}
                loading={actionLoading}
                variant={confirmModal.type === 'delete' ? 'danger' : 'primary'}
                title={confirmModal.type === 'delete' ? 'Excluir Instância' : 'Desconectar WhatsApp'}
                message={
                    confirmModal.type === 'delete'
                        ? `Tem certeza que deseja EXCLUIR a instância "${confirmModal.instanceName}"? Esta ação removerá todos os dados da Evolution API e é irreversível.`
                        : `Tem certeza que deseja desconectar a conta do WhatsApp da instância "${confirmModal.instanceName}"?`
                }
                confirmLabel={confirmModal.type === 'delete' ? 'Excluir Agora' : 'Desconectar'}
            />
        </div>
    );
};
