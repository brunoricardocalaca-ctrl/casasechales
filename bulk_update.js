import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const openaiKey = process.env.VITE_OPENAI_API_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);
const openai = new OpenAI({ apiKey: openaiKey });

const updates = [
    { "id": 1, "modelo": "Ilha Bela", "linha": "Lite", "quartos": 1, "metragem": 17, "banheiro": 1, "sala": 0, "cozinha": 0, "pavimentos": 1, "preco": 13390, "categoria": "Chalé" },
    { "id": 2, "modelo": "Monte Verde", "linha": "Lite", "quartos": 1, "metragem": 37, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 26290, "categoria": "Chalé" },
    { "id": 3, "modelo": "Gramado", "linha": "Lite", "quartos": 1, "metragem": 67, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 46900, "categoria": "Chalé" },
    { "id": 4, "modelo": "Ribeirão do Pinhal", "linha": "Lite", "quartos": 3, "metragem": 86, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 74990, "categoria": "Chalé" },
    { "id": 5, "modelo": "Cananéia", "linha": "Pousada", "quartos": 1, "metragem": 15, "banheiro": 1, "sala": 0, "cozinha": 0, "pavimentos": 1, "preco": 21100, "categoria": "Chalé" },
    { "id": 6, "modelo": "Boituva", "linha": "Pousada", "quartos": 1, "metragem": 24, "banheiro": 1, "sala": 0, "cozinha": 1, "pavimentos": 1, "preco": 23990, "categoria": "Chalé" },
    { "id": 7, "modelo": "Pouso Alegre", "linha": "Pousada", "quartos": 1, "metragem": 36, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 23990, "categoria": "Chalé" },
    { "id": 8, "modelo": "Paraty", "linha": "Pousada", "quartos": 1, "metragem": 43, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 27390, "categoria": "Chalé" },
    { "id": 9, "modelo": "Petrópolis", "linha": "Pousada", "quartos": 1, "metragem": 46, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 38990, "categoria": "Chalé" },
    { "id": 10, "modelo": "Aracajú", "linha": "Pousada", "quartos": 1, "metragem": 42, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 37990, "categoria": "Chalé" },
    { "id": 11, "modelo": "Manaus", "linha": "Pousada", "quartos": 2, "metragem": 56, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 54900, "categoria": "Chalé" },
    { "id": 12, "modelo": "São Paulo", "linha": "Família", "quartos": 1, "metragem": 53, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 1, "preco": 54690, "categoria": "Chalé" },
    { "id": 13, "modelo": "Ponta Grossa", "linha": "Família", "quartos": 1, "metragem": 56, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 39990, "categoria": "Chalé" },
    { "id": 14, "modelo": "Vitória", "linha": "Família", "quartos": 2, "metragem": 68, "banheiro": 2, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 54690, "categoria": "Chalé" },
    { "id": 15, "modelo": "Carlópolis", "linha": "Família", "quartos": 2, "metragem": 71, "banheiro": 1, "sala": 1, "cozinha": 1, "pavimentos": 2, "preco": 52490, "categoria": "Chalé" }
];

async function bulkUpdate() {
    const { data: dbItems, error: fetchError } = await supabase
        .from('documents')
        .select('*')
        .filter('metadata->>type', 'eq', 'catalog');

    if (fetchError) {
        console.error('Error fetching models:', fetchError);
        return;
    }

    for (const updateItem of updates) {
        // Search for model in DB - handles cases like "São Paulo (11)"
        const dbItem = dbItems.find(item =>
            item.metadata.modelo.toLowerCase().startsWith(updateItem.modelo.toLowerCase())
        );

        if (!dbItem) {
            console.warn(`Model not found in DB: ${updateItem.modelo}`);
            continue;
        }

        console.log(`Updating ${dbItem.metadata.modelo}...`);

        const updatedMetadata = {
            ...dbItem.metadata,
            linha: updateItem.linha,
            preco: updateItem.preco,
            metragem: updateItem.metragem,
            pavimentos: updateItem.pavimentos,
            quartos: updateItem.quartos,
            Banheiro: updateItem.banheiro,
            Sala: updateItem.sala,
            Cozinha: updateItem.cozinha,
            categoria: updateItem.categoria
        };

        const salasStr = updatedMetadata.Sala ? (updatedMetadata.Sala > 1 ? `${updatedMetadata.Sala} salas` : 'sala') : 'sem sala';
        const cozinhasStr = updatedMetadata.Cozinha ? (updatedMetadata.Cozinha > 1 ? `${updatedMetadata.Cozinha} cozinhas` : 'cozinha') : 'sem cozinha';

        const contentText = `Modelo ${dbItem.metadata.modelo}, linha ${updatedMetadata.linha}, categoria ${updatedMetadata.categoria}, ${updatedMetadata.pavimentos} pavimento(s), ${updatedMetadata.metragem} metros quadrados, ${updatedMetadata.quartos || 0} quarto(s), ${salasStr}, ${cozinhasStr}, ${updatedMetadata.Banheiro || 0} banheiro(s), preço ${updatedMetadata.preco} reais, catálogo disponível em ${updatedMetadata.catalogo}`;

        try {
            const response = await openai.embeddings.create({
                model: 'text-embedding-ada-002',
                input: contentText
            });
            const embedding = response.data[0].embedding;

            const { error: updateError } = await supabase
                .from('documents')
                .update({ metadata: updatedMetadata, content: contentText, embedding })
                .eq('id', dbItem.id);

            if (updateError) {
                console.error(`Failed to update ${dbItem.metadata.modelo}:`, updateError);
            } else {
                console.log(`Successfully updated ${dbItem.metadata.modelo}`);
            }
        } catch (e) {
            console.error(`Error generating embedding for ${dbItem.metadata.modelo}:`, e.message);
        }
    }
}

bulkUpdate();
