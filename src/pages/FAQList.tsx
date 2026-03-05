import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { HelpCircle, Edit, Trash2, Search, Plus, Tag as TagIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FAQItem {
    id: number;
    contexto: string;
    pergunta: string;
    resposta: string;
    tags: string[];
}

export const FAQList: React.FC = () => {
    const [faqs, setFaqs] = useState<FAQItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchFAQs();
    }, []);

    const fetchFAQs = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('faq_kits_chales')
                .select('*');

            if (error) throw error;
            setFaqs(data || []);
        } catch (err) {
            console.error('Error fetching FAQs:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Tem certeza que deseja excluir esta pergunta?')) return;

        try {
            const { error } = await supabase
                .from('faq_kits_chales')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setFaqs(faqs.filter(f => f.id !== id));
        } catch (err) {
            console.error('Error deleting FAQ:', err);
            alert('Erro ao excluir.');
        }
    };

    const filteredFAQs = faqs.filter(f =>
        f.pergunta.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.resposta.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.contexto.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Gerenciamento de FAQ</h2>
                    <p className="text-secondary">Dúvidas frequentes sobre os kits de chalés.</p>
                </div>
                <Link to="/faq/novo">
                    <Button icon={<Plus size={20} />}>Nova Pergunta</Button>
                </Link>
            </div>

            <div className="glass-panel" style={{ marginBottom: '32px' }}>
                <div style={{ maxWidth: '400px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        <Search size={16} /> Buscar no FAQ
                    </label>
                    <Input
                        type="text"
                        placeholder="Buscar por pergunta, resposta ou contexto..."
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {filteredFAQs.length === 0 ? (
                        <div className="glass-panel" style={{ textAlign: 'center', padding: '64px', color: 'var(--text-muted)' }}>
                            Nenhuma pergunta encontrada.
                        </div>
                    ) : (
                        filteredFAQs.map(faq => (
                            <div key={faq.id} className="glass" style={{ borderRadius: 'var(--radius-lg)', padding: '24px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <HelpCircle size={20} color="var(--accent-primary)" />
                                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            {faq.contexto}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <Link to={`/faq/editar/${faq.id}`}>
                                            <Edit size={18} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }} />
                                        </Link>
                                        <Trash2
                                            size={18}
                                            style={{ color: 'var(--danger)', cursor: 'pointer', opacity: 0.8 }}
                                            onClick={() => handleDelete(faq.id)}
                                        />
                                    </div>
                                </div>

                                <h3 style={{ fontSize: '1.2rem', marginBottom: '12px', fontWeight: 600 }}>{faq.pergunta}</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.7' }}>{faq.resposta}</p>

                                {faq.tags && faq.tags.length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {faq.tags.map(tag => (
                                            <span key={tag} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', padding: '4px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-full)', color: 'var(--text-muted)' }}>
                                                <TagIcon size={12} /> {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};
