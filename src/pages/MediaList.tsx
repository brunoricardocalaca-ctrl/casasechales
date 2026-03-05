import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Edit, Copy, ExternalLink, Search, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MediaDocument {
    id: number;
    content: string;
    metadata: {
        type: string;
        source: string;
        blobType: string;
        origin_table?: string;
        [key: string]: any;
    };
}

export const MediaList: React.FC = () => {
    const [media, setMedia] = useState<MediaDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchMedia();
    }, []);

    const fetchMedia = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('documents')
                .select('*')
                .in('metadata->>type', ['social_proof', 'video']);

            if (error) throw error;
            setMedia(data || []);
        } catch (err) {
            console.error('Error fetching media:', err);
        } finally {
            setLoading(false);
        }
    };

    const parseContent = (content: string) => {
        const lines = content.split('\n');
        const data: any = {};
        lines.forEach(line => {
            const [key, ...value] = line.split(':');
            if (key && value) {
                data[key.trim().toLowerCase()] = value.join(':').trim();
            }
        });
        return data;
    };

    const filteredMedia = media.filter(m => {
        const isVisible = m.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.metadata?.type?.toLowerCase().includes(searchTerm.toLowerCase());
        return isVisible;
    });

    const handleCopyLink = (link: string) => {
        if (!link) return;
        navigator.clipboard.writeText(link);
        alert('Link copiado!');
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Gerenciamento de Mídias</h2>
                    <p className="text-secondary">Vídeos, Provas Sociais e Materiais de Apoio.</p>
                </div>
                <Link to="/media/novo">
                    <Button icon={<Plus size={20} />}>Nova Mídia</Button>
                </Link>
            </div>

            <div className="glass-panel" style={{ marginBottom: '32px' }}>
                <div style={{ maxWidth: '400px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        <Search size={16} /> Buscar mídias
                    </label>
                    <Input
                        type="text"
                        placeholder="Buscar por nome ou tipo..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex-center" style={{ padding: '64px' }}>
                    <span className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                </div>
            ) : (
                <div className="grid-cards">
                    {filteredMedia.length === 0 ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '64px', color: 'var(--text-muted)' }}>
                            Nenhuma mídia encontrada.
                        </div>
                    ) : (
                        filteredMedia.map(item => {
                            const contentData = parseContent(item.content || '');
                            const title = contentData.name || item.metadata.type || 'Sem Título';
                            const url = contentData.url || '';

                            return (
                                <div key={item.id} className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ padding: '24px', flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                            <span style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-primary)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 }}>
                                                {item.metadata.type}
                                            </span>
                                        </div>

                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '12px', color: 'var(--text-primary)' }}>{title}</h3>

                                        {contentData.city && (
                                            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                                                📍 {contentData.city}
                                            </div>
                                        )}

                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {contentData.content || 'Sem descrição.'}
                                        </p>
                                    </div>

                                    <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <Link to={`/media/editar/${item.id}`}>
                                                <Button variant="secondary" style={{ padding: '8px' }} title="Editar">
                                                    <Edit size={16} />
                                                </Button>
                                            </Link>
                                            {url && (
                                                <Button variant="secondary" style={{ padding: '8px' }} onClick={() => handleCopyLink(url)} title="Copiar Link">
                                                    <Copy size={16} />
                                                </Button>
                                            )}
                                        </div>

                                        {url && (
                                            <a href={url} target="_blank" rel="noopener noreferrer">
                                                <Button variant="ghost" style={{ fontSize: '0.875rem', gap: '6px' }}>
                                                    <ExternalLink size={16} />
                                                    Abrir
                                                </Button>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};
