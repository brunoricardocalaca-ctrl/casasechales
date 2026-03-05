import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function analyze() {
    console.log('--- Analisando Documents (Não Catalogo) ---');
    const { data: docs } = await supabase
        .from('documents')
        .select('*')
        .not('metadata->>type', 'eq', 'catalog')
        .limit(3);
    console.log(JSON.stringify(docs, null, 2));

    console.log('\n--- Analisando faq_kit ---');
    const { data: faq } = await supabase
        .from('faq_kit')
        .select('*')
        .limit(3);
    console.log(JSON.stringify(faq, null, 2));
}

analyze();
