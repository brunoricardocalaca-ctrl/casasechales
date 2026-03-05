import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
    // Try to insert a dummy record to see the error for embedding size, or just query one
    const { data, error } = await supabase.from('documents').select('embedding').limit(1);
    if (error) {
        console.error('Error fetching:', error);
    } else {
        if (data && data.length > 0 && data[0].embedding) {
            let emb;
            if (typeof data[0].embedding === 'string') {
                emb = JSON.parse(data[0].embedding);
            } else {
                emb = data[0].embedding;
            }
            console.log('Embedding dimension:', emb.length);
        } else {
            console.log('No embeddings found to check dimensions.');
        }
    }
}

checkSchema();
