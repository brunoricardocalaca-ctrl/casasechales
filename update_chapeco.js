import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs';

// Load directly to access keys not exposed by Vite securely in a script
const envConfig = dotenv.parse(fs.readFileSync('.env'));
for (const k in envConfig) {
    process.env[k] = envConfig[k];
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const openaiKey = process.env.VITE_OPENAI_API_KEY;

if (!openaiKey) {
    console.error("VITE_OPENAI_API_KEY is not defined in .env! Please add it to generate embeddings.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const openai = new OpenAI({ apiKey: openaiKey });

async function updateChapeco() {
    const { data, error } = await supabase
        .from('documents')
        .select('*')
        .filter('metadata->>type', 'eq', 'catalog')
        .filter('metadata->>modelo', 'eq', 'Chapecó');

    if (error) {
        console.error('Error fetching Chapecó:', error);
        return;
    }

    if (!data || data.length === 0) {
        console.log('Chalet Chapecó not found in the database. Ensure the spelling is correct (chapeco / chapecó) in the "modelo" field.');
        return;
    }

    const chalet = data[0];
    const meta = chalet.metadata;

    // Expected Format: Modelo Carlópolis (14), linha Família, categoria Chalé, 1 pavimento(s), 71 metros quadrados, 2 quarto(s), sala, cozinha, 1 banheiro(s), preço 52490 reais, catálogo disponível em LINK

    const salasStr = meta.Sala ? (meta.Sala > 1 ? `${meta.Sala} salas` : 'sala') : 'sem sala';
    const cozinhasStr = meta.Cozinha ? (meta.Cozinha > 1 ? `${meta.Cozinha} cozinhas` : 'cozinha') : 'sem cozinha';

    const contentText = `Modelo ${meta.modelo}, linha ${meta.linha}, categoria ${meta.categoria}, ${meta.pavimentos} pavimento(s), ${meta.metragem} metros quadrados, ${meta.quartos || 0} quarto(s), ${salasStr}, ${cozinhasStr}, ${meta.Banheiro || 0} banheiro(s), preço ${meta.preco} reais, catálogo disponível em ${meta.catalogo}`;

    console.log('Generated Content text for Chapecó:');
    console.log(contentText);
    console.log('Generating embedding...');

    try {
        const response = await openai.embeddings.create({
            model: 'text-embedding-ada-002',
            input: contentText,
            encoding_format: 'float',
        });
        const embedding = response.data[0].embedding;

        console.log('Embedding generated successfully. Updating database...');

        const { error: updateError } = await supabase
            .from('documents')
            .update({ content: contentText, embedding })
            .eq('id', chalet.id);

        if (updateError) {
            console.error('Database update failed:', updateError);
        } else {
            console.log('Chalet Chapecó updated successfully!');
        }
    } catch (embErr) {
        console.error('Failed to generate embedding', embErr);
    }
}

updateChapeco();
