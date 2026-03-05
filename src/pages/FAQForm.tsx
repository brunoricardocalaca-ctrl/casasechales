import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Save, X, Tag as TagIcon, Plus } from 'lucide-react';

export const FAQForm: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = !!id;

    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEditing);
    const [error, setError] = useState('');
    const [tagInput, setTagInput] = useState('');

    const [formData, setFormData] = useState({
        contexto: '',
        pergunta: '',
        resposta: '',
        tags: [] as string[],
    });

    useEffect(() => {
        if (isEditing && id) {
            fetchFAQ(id);
        }
    }, [id]);

    const fetchFAQ = async (faqId: string) => {
        try {
            const { data, error } = await supabase
                .from('faq_kits_chales')
                .select('*')
                .eq('id', faqId)
                .single();

            if (error) throw error;
            if (data) {
                setFormData({
                    contexto: data.contexto || '',
                    pergunta: data.pergunta || '',
                    resposta: data.resposta || '',
                    tags: data.tags || [],
                });
            }
        } catch (err: any) {
            console.error('Error fetching FAQ:', err);
            setError('Erro ao carregar a pergunta.');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const addTag = () => {
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove: string) => {
        setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tagToRemove) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.pergunta || !formData.resposta || !formData.contexto) {
            setError('Por favor, preencha pergunta, resposta e contexto.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            if (isEditing) {
                const { error: updateError } = await supabase
                    .from('faq_kits_chales')
                    .update(formData)
                    .eq('id', id);
                if (updateError) throw updateError;
            } else {
                const { error: insertError } = await supabase
                    .from('faq_kits_chales')
                    .insert([formData]);
                if (insertError) throw insertError;
            }

            navigate('/faq');
        } catch (err: any) {
            console.error('Error saving FAQ:', err);
            setError(err.message || 'Erro ao salvar a pergunta.');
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
        <div style={{ maxWidth: '750px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '32px' }}>
                {isEditing ? 'Editar Pergunta' : 'Nova Pergunta para o FAQ'}
            </h2>

            {error && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="input-group">
                        <label>Contexto / Categoria *</label>
                        <input
                            list="faq-contexts"
                            name="contexto"
                            value={formData.contexto}
                            onChange={handleChange}
                            placeholder="Ex: Regras de frete"
                            required
                            style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                        />
                        <datalist id="faq-contexts">
                            <option value="Regras de frete" />
                            <option value="Construção dos kits" />
                            <option value="Materiais inclusos" />
                            <option value="Pagamento" />
                        </datalist>
                    </div>

                    <div className="input-group">
                        <label>Tags</label>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <div style={{ flex: 1 }}>
                                <Input
                                    value={tagInput}
                                    onChange={e => setTagInput(e.target.value)}
                                    placeholder="Pressione + para adicionar"
                                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                />
                            </div>
                            <Button type="button" variant="secondary" onClick={addTag} style={{ padding: '0 12px' }}>
                                <Plus size={18} />
                            </Button>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                            {formData.tags.map(tag => (
                                <span key={tag} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                    <TagIcon size={12} /> {tag}
                                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => removeTag(tag)} />
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <Input label="Pergunta *" name="pergunta" value={formData.pergunta} onChange={handleChange} required />

                <div className="input-group">
                    <label>Resposta *</label>
                    <textarea
                        name="resposta"
                        value={formData.resposta}
                        onChange={handleChange}
                        required
                        style={{
                            width: '100%',
                            minHeight: '150px',
                            padding: '12px',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-primary)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            fontFamily: 'inherit',
                            lineHeight: '1.6'
                        }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '10px' }}>
                    <Button type="button" variant="ghost" onClick={() => navigate('/faq')}>Cancelar</Button>
                    <Button type="submit" loading={loading} icon={<Save size={18} />}>Salvar Pergunta</Button>
                </div>
            </form>
        </div>
    );
};
