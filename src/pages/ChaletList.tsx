import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { FileText, Edit, Copy, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ChaletDocument {
    id: string;
    metadata: {
        type: string;
        linha: string;
        preco: number;
        modelo: string;
        source: string;
        catalogo: string;
        metragem: number;
        categoria: string;
        pavimentos: number;
        quartos?: number;
        Banheiro?: number;
        Sala?: number;
        Cozinha?: number;
        blobType?: string;
    };
}

export const ChaletList: React.FC = () => {
    const [chalets, setChalets] = useState<ChaletDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterLinha, setFilterLinha] = useState('');
    const [filterCategoria, setFilterCategoria] = useState('');

    useEffect(() => {
        fetchChalets();
    }, []);

    const fetchChalets = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('documents')
                .select('*');

            if (error) throw error;

            const catalogs = (data || []).filter(doc => doc.metadata?.type === 'catalog');
            setChalets(catalogs);
        } catch (err) {
            console.error('Error fetching chalets:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredChalets = chalets.filter(c => {
        const meta = c.metadata;
        const matchesSearch = meta.modelo?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesLinha = filterLinha ? meta.linha === filterLinha : true;
        const matchesCat = filterCategoria ? meta.categoria === filterCategoria : true;
        return matchesSearch && matchesLinha && matchesCat;
    });

    const uniqueLinhas = Array.from(new Set(chalets.map(c => c.metadata.linha).filter(Boolean)));
    const uniqueCategorias = Array.from(new Set(chalets.map(c => c.metadata.categoria).filter(Boolean)));

    const handleCopyLink = (link: string) => {
        navigator.clipboard.writeText(link);
        alert('Link copiado!');
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Catálogo de Modelos</h2>
                    <p className="text-secondary">Explore e gerencie todos os modelos cadastrados no sistema.</p>
                </div>
                <Link to="/novo">
                    <Button>Cadastrar Novo</Button>
                </Link>
            </div>

            <div className="glass-panel" style={{ marginBottom: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 300px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        <Search size={16} /> Buscar por modelo
                    </label>
                    <Input
                        type="text"
                        placeholder="Ex: São Paulo (11)..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                <div style={{ flex: '1 1 200px' }}>
                    <label style={{ marginBottom: '8px', display: 'block', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Filtrar por Linha</label>
                    <select
                        value={filterLinha}
                        onChange={e => setFilterLinha(e.target.value)}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    >
                        <option value="">Todas as linhas</option>
                        {uniqueLinhas.map(linha => <option key={linha} value={linha}>{linha}</option>)}
                    </select>
                </div>

                <div style={{ flex: '1 1 200px' }}>
                    <label style={{ marginBottom: '8px', display: 'block', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Filtrar por Categoria</label>
                    <select
                        value={filterCategoria}
                        onChange={e => setFilterCategoria(e.target.value)}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    >
                        <option value="">Todas as categorias</option>
                        {uniqueCategorias.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex-center" style={{ padding: '64px' }}>
                    <span className="loader" style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                </div>
            ) : (
                <div className="grid-cards">
                    {filteredChalets.length === 0 ? (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '64px', color: 'var(--text-muted)' }}>
                            Nenhum modelo encontrado.
                        </div>
                    ) : (
                        filteredChalets.map(chalet => {
                            const meta = chalet.metadata;
                            return (
                                <div key={chalet.id} className="glass" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                                    <div style={{ padding: '24px', flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                            <span style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-primary)', padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 }}>
                                                {meta.linha}
                                            </span>
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                                {meta.categoria}
                                            </span>
                                        </div>

                                        <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>{meta.modelo}</h3>
                                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>
                                            R$ {meta.preco?.toLocaleString('pt-BR')}
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            <div>📐 {meta.metragem}m²</div>
                                            <div>🏢 {meta.pavimentos} Pav.</div>
                                            <div>🛏️ {meta.quartos || 0} Quartos</div>
                                            <div>🛁 {meta.Banheiro || 0} Banh.</div>
                                        </div>
                                    </div>

                                    <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <Link to={`/editar/${chalet.id}`}>
                                                <Button variant="secondary" style={{ padding: '8px' }} title="Editar">
                                                    <Edit size={16} />
                                                </Button>
                                            </Link>
                                            {meta.catalogo && (
                                                <Button variant="secondary" style={{ padding: '8px' }} onClick={() => handleCopyLink(meta.catalogo)} title="Copiar Link PDF">
                                                    <Copy size={16} />
                                                </Button>
                                            )}
                                        </div>

                                        {meta.catalogo && (
                                            <a href={meta.catalogo} target="_blank" rel="noopener noreferrer">
                                                <Button variant="ghost" style={{ fontSize: '0.875rem', gap: '6px' }}>
                                                    <FileText size={16} />
                                                    Ver PDF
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
