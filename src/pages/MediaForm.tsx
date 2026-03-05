import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Save } from 'lucide-react';
import OpenAI from 'openai';

export const MediaForm: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = !!id;

    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEditing);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        url: '',
        city: '',
        description: '',
        type: 'social_proof',
    });

    useEffect(() => {
        if (isEditing && id) {
            fetchMedia(id);
        }
    }, [id]);

    const fetchMedia = async (mediaId: string) => {
        try {
            const { data, error } = await supabase
                .from('documents')
                .select('*')
                .eq('id', mediaId)
                .single();

            if (error) throw error;

            if (data) {
                // Parse content
                const lines = (data.content || '').split('\n');
                const parsed: any = {};
                lines.forEach((line: string) => {
                    const [key, ...value] = line.split(':');
                    if (key && value) {
                        parsed[key.trim().toLowerCase()] = value.join(':').trim();
                    }
                });

                setFormData({
                    name: parsed.name || '',
                    url: parsed.url || '',
                    city: parsed.city || '',
                    description: parsed.content || '',
                    type: data.metadata?.type || 'social_proof',
                });
            }
        } catch (err: any) {
            console.error('Error fetching media:', err);
            setError('Erro ao carregar os dados da mídia.');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.url || !formData.type) {
            setError('Por favor, preencha nome, URL e tipo.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Construct Content String
            const contentText = `Name: ${formData.name}\nURL: ${formData.url}\nContent: ${formData.description}\nCity: ${formData.city}`;

            // Generate Embedding
            let embedding = null;
            const openAiKey = import.meta.env.VITE_OPENAI_API_KEY;

            if (openAiKey) {
                try {
                    const openai = new OpenAI({ apiKey: openAiKey, dangerouslyAllowBrowser: true });
                    const response = await openai.embeddings.create({
                        model: 'text-embedding-ada-002',
                        input: contentText,
                    });
                    embedding = response.data[0].embedding;
                } catch (embErr) {
                    console.error('Embedding failed', embErr);
                }
            }

            const metadata = {
                loc: { lines: { to: 1, from: 1 } },
                type: formData.type,
                source: 'blob',
                blobType: 'text/plain',
                origin_table: formData.type === 'social_proof' ? 'social_proof_projects' : undefined
            };

            if (isEditing) {
                const { error: updateError } = await supabase
                    .from('documents')
                    .update({
                        content: contentText,
                        metadata,
                        ...(embedding && { embedding })
                    })
                    .eq('id', id);

                if (updateError) throw updateError;
            } else {
                const { error: insertError } = await supabase
                    .from('documents')
                    .insert([{
                        content: contentText,
                        metadata,
                        ...(embedding && { embedding })
                    }]);

                if (insertError) throw insertError;
            }

            navigate('/media');
        } catch (err: any) {
            console.error('Error saving media:', err);
            setError(err.message || 'Erro ao salvar a mídia.');
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return (
            <div className="flex-center" style={{ padding: '64px' }}>
                <span className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '32px' }}>
                {isEditing ? 'Editar Mídia' : 'Cadastrar Nova Mídia'}
            </h2>

            {error && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <Input label="Nome / Título *" name="name" value={formData.name} onChange={handleChange} required />

                <Input label="URL (Instagram, Vídeo, etc) *" name="url" value={formData.url} onChange={handleChange} required />

                <Input label="Cidade" name="city" value={formData.city} onChange={handleChange} />

                <div className="input-group">
                    <label>Tipo de Mídia / Metadata Type *</label>
                    <input
                        list="media-types"
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    />
                    <datalist id="media-types">
                        <option value="social_proof" />
                        <option value="video" />
                        <option value="FAQ" />
                    </datalist>
                </div>

                <div className="input-group">
                    <label>Descrição / Conteúdo</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        style={{
                            width: '100%',
                            minHeight: '120px',
                            padding: '12px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-primary)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            fontFamily: 'inherit'
                        }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '20px' }}>
                    <Button type="button" variant="ghost" onClick={() => navigate('/media')}>Cancelar</Button>
                    <Button type="submit" loading={loading} icon={<Save size={18} />}>Salvar Mídia</Button>
                </div>
            </form>
        </div>
    );
};
