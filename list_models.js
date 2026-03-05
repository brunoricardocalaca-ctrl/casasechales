import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';

const envConfig = dotenv.parse(fs.readFileSync('.env'));
for (const k in envConfig) {
    process.env[k] = envConfig[k];
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function listModels() {
    const { data, error } = await supabase
        .from('documents')
        .select('metadata')
        .filter('metadata->>type', 'eq', 'catalog');

    if (error) {
        console.error('Error fetching models:', error);
    } else {
        console.log('Available models in DB:');
        data.forEach(d => console.log(d.metadata.modelo));
    }
}

listModels();
