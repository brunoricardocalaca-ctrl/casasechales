import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase, STORAGE_BUCKET } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Save, UploadCloud, X } from 'lucide-react';
import OpenAI from 'openai';

export const ChaletForm: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = !!id;

    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEditing);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        modelo: '',
        linha: 'Família',
        categoria: 'Chalé',
        preco: '',
        metragem: '',
        pavimentos: '1',
        quartos: '1',
        banheiros: '1',
        salas: '1',
        cozinhas: '1',
        possuiDeck: false,
        metragemDeck: '',
        espacoHidro: false,
    });

    const [file, setFile] = useState<File | null>(null);
    const [existingPdf, setExistingPdf] = useState('');

    useEffect(() => {
        if (isEditing && id) {
            fetchChalet(id);
        }
    }, [id]);

    const fetchChalet = async (chaletId: string) => {
        try {
            const { data, error } = await supabase
                .from('documents')
                .select('*')
                .eq('id', chaletId)
                .single();

            if (error) throw error;

            if (data && data.metadata) {
                const meta = data.metadata;
                setFormData({
                    modelo: meta.modelo || '',
                    linha: meta.linha || 'Família',
                    categoria: meta.categoria || 'Chalé',
                    preco: meta.preco?.toString() || '',
                    metragem: meta.metragem?.toString() || '',
                    pavimentos: meta.pavimentos?.toString() || '1',
                    quartos: meta.quartos?.toString() || '1',
                    banheiros: meta.Banheiro?.toString() || '1',
                    salas: meta.Sala?.toString() || '1',
                    cozinhas: meta.Cozinha?.toString() || '1',
                    possuiDeck: meta.deck || false,
                    metragemDeck: meta.metragem_deck?.toString() || '',
                    espacoHidro: meta.hidromassagem || false,
                });
                if (meta.catalogo) {
                    setExistingPdf(meta.catalogo);
                }
            }
        } catch (err: any) {
            console.error('Error fetching chalet:', err);
            setError('Erro ao carregar os dados do chalé.');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.type !== 'application/pdf') {
                setError('Apenas arquivos PDF são permitidos.');
                return;
            }
            setFile(selectedFile);
            setError('');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.modelo || !formData.linha || !formData.categoria || !formData.preco || !formData.metragem) {
            setError('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        if (!isEditing && !file) {
            setError('O catálogo (PDF) é obrigatório para novos cadastros.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            let publicUrl = existingPdf;
            let blobType = 'application/pdf'; // Default or from existing logic

            // Upload file if selected
            if (file) {
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}-${formData.modelo.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from(STORAGE_BUCKET)
                    .upload(filePath, file, { upsert: true });

                if (uploadError) {
                    throw new Error(`Erro no upload: ${uploadError.message}`);
                }

                const { data: publicUrlData } = supabase.storage
                    .from(STORAGE_BUCKET)
                    .getPublicUrl(filePath);

                publicUrl = publicUrlData.publicUrl;
                blobType = file.type;
            }

            const contentText = `Modelo ${formData.modelo}, linha ${formData.linha}, categoria ${formData.categoria}, ${formData.pavimentos} pavimento(s), ${formData.metragem} metros quadrados, ${formData.quartos} quarto(s), ${formData.salas} sala(s), ${formData.cozinhas} cozinha(s), ${formData.banheiros} banheiro(s), preço ${formData.preco} reais, catálogo disponível em ${publicUrl}`;

            // Generate Embedding
            let embedding = null;
            const openAiKey = import.meta.env.VITE_OPENAI_API_KEY;

            if (openAiKey) {
                try {
                    const openai = new OpenAI({ apiKey: openAiKey, dangerouslyAllowBrowser: true });
                    const response = await openai.embeddings.create({
                        model: 'text-embedding-ada-002',
                        input: contentText,
                        encoding_format: 'float',
                    });
                    embedding = response.data[0].embedding;
                } catch (embErr) {
                    console.error('Failed to generate embedding', embErr);
                    // Decide if we should block creation or just save without embedding
                    throw new Error('Falha ao gerar o embedding para este chalé.');
                }
            } else {
                console.warn('VITE_OPENAI_API_KEY not found. Skipping embedding generation.');
            }

            // Construct Exact Metadata
            const metadata = {
                loc: {
                    lines: {
                        to: 1,
                        from: 1
                    }
                },
                Sala: Number(formData.salas),
                type: 'catalog',
                linha: formData.linha,
                preco: Number(formData.preco),
                modelo: formData.modelo,
                source: 'blob',
                Cozinha: Number(formData.cozinhas),
                quartos: Number(formData.quartos),
                Banheiro: Number(formData.banheiros),
                blobType: blobType,
                catalogo: publicUrl,
                metragem: Number(formData.metragem),
                categoria: formData.categoria,
                pavimentos: Number(formData.pavimentos),
                ...(formData.possuiDeck && { deck: true, metragem_deck: Number(formData.metragemDeck) }),
                ...(formData.espacoHidro && { hidromassagem: true }),
            };

            if (isEditing) {
                // Update
                const { error: updateError } = await supabase
                    .from('documents')
                    .update({ metadata, content: contentText, ...(embedding && { embedding }) })
                    .eq('id', id);

                if (updateError) throw updateError;
            } else {
                // Insert
                // Assuming the table 'documents' just needs the metadata column inserted if other fields are auto-generated.
                const { error: insertError } = await supabase
                    .from('documents')
                    .insert([{ metadata, content: contentText, ...(embedding && { embedding }) }]);

                if (insertError) throw insertError;
            }

            navigate('/');
        } catch (err: any) {
            console.error('Error saving chalet:', err);
            setError(err.message || 'Erro ao salvar o chalé.');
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
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                <div>
                    <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                        {isEditing ? 'Editar Modelo' : 'Cadastrar Novo Modelo'}
                    </h2>
                    <p className="text-secondary">Preencha os detalhes e faça o upload do catálogo para o sistema.</p>
                </div>
            </div>

            {error && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '24px' }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Section 1: Basic Info */}
                <div>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Informações Básicas</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <Input
                            label="Modelo do Chalé *"
                            name="modelo"
                            value={formData.modelo}
                            onChange={handleChange}
                            placeholder="Ex: São Paulo (11)"
                            required
                        />

                        <div className="input-group">
                            <label>Linha *</label>
                            <input
                                list="linhas"
                                name="linha"
                                value={formData.linha}
                                onChange={handleChange}
                                placeholder="Ex: Família"
                                required
                                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                            />
                            <datalist id="linhas">
                                <option value="Família" />
                                <option value="Luxo" />
                                <option value="Premium" />
                            </datalist>
                        </div>

                        <div className="input-group">
                            <label>Categoria *</label>
                            <input
                                list="categorias"
                                name="categoria"
                                value={formData.categoria}
                                onChange={handleChange}
                                placeholder="Ex: Chalé"
                                required
                                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                            />
                            <datalist id="categorias">
                                <option value="Chalé" />
                                <option value="Casa" />
                            </datalist>
                        </div>

                        <Input
                            label="Preço (R$) *"
                            name="preco"
                            type="number"
                            value={formData.preco}
                            onChange={handleChange}
                            placeholder="Ex: 54690"
                            required
                        />

                        <Input
                            label="Metragem (m²) *"
                            name="metragem"
                            type="number"
                            value={formData.metragem}
                            onChange={handleChange}
                            placeholder="Ex: 53"
                            required
                        />

                        <Input
                            label="Pavimentos *"
                            name="pavimentos"
                            type="number"
                            min="1"
                            value={formData.pavimentos}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                {/* Section 2: Layout */}
                <div>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Cômodos e Estrutura</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '16px' }}>
                        <Input label="Quartos" name="quartos" type="number" min="0" value={formData.quartos} onChange={handleChange} />
                        <Input label="Banheiros" name="banheiros" type="number" min="0" value={formData.banheiros} onChange={handleChange} />
                        <Input label="Salas" name="salas" type="number" min="0" value={formData.salas} onChange={handleChange} />
                        <Input label="Cozinhas" name="cozinhas" type="number" min="0" value={formData.cozinhas} onChange={handleChange} />
                    </div>

                    <div style={{ display: 'flex', gap: '32px', marginTop: '16px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input type="checkbox" name="possuiDeck" checked={formData.possuiDeck} onChange={handleChange} style={{ width: 'auto' }} />
                            Possui Deck?
                        </label>

                        {formData.possuiDeck && (
                            <div style={{ flex: 1, maxWidth: '200px' }}>
                                <Input label="Metragem Deck (m²)" name="metragemDeck" type="number" value={formData.metragemDeck} onChange={handleChange} />
                            </div>
                        )}

                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input type="checkbox" name="espacoHidro" checked={formData.espacoHidro} onChange={handleChange} style={{ width: 'auto' }} />
                            Espaço Hidromassagem?
                        </label>
                    </div>
                </div>

                {/* Section 3: File Upload */}
                <div>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Catálogo PDF</h3>

                    <div style={{ border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '32px', textAlign: 'center', transition: 'all var(--transition-normal)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                        <UploadCloud size={48} color="var(--accent-primary)" style={{ marginBottom: '16px' }} />
                        <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>
                            {file ? `Arquivo selecionado: ${file.name}` : 'Arraste ou clique para selecionar o catálogo PDF'}
                        </p>
                        <input
                            type="file"
                            accept=".pdf"
                            id="pdf-upload"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <label htmlFor="pdf-upload" className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                            Selecionar PDF
                        </label>

                        {file && (
                            <div style={{ marginTop: '16px' }}>
                                <Button variant="ghost" type="button" onClick={() => setFile(null)} icon={<X size={16} />}>
                                    Remover arquivo
                                </Button>
                            </div>
                        )}
                    </div>

                    {isEditing && existingPdf && !file && (
                        <div style={{ marginTop: '12px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                            Este chalé já possui um catálogo cadastrado. O arquivo atual será mantido se você não selecionar um novo.
                            <a href={existingPdf} target="_blank" rel="noopener noreferrer" style={{ marginLeft: '8px', textDecoration: 'underline' }}>Ver arquivo atual</a>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                    <Button type="button" variant="ghost" onClick={() => navigate('/')}>
                        Cancelar
                    </Button>
                    <Button type="submit" loading={loading} icon={<Save size={18} />}>
                        Salvar Chalé
                    </Button>
                </div>
            </form>
        </div>
    );
};
