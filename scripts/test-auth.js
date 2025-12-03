
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://sxayeemwvcktujfipfdk.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4YXllZW13dmNrdHVqZmlwZmRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNjgwNjAsImV4cCI6MjA3OTg0NDA2MH0.waqAfVR1qtOZllLzvxu-8hIchFZWpSh9tpD4GxrYljc';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testAuth() {
    const email = `test_script_${Date.now()}@example.com`;
    const password = 'password123';

    console.log(`Attempting to register: ${email}`);

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) {
        console.error('Signup Error:', error);
        return;
    }

    console.log('Signup Data:', JSON.stringify(data, null, 2));

    if (data.user && !data.session) {
        console.log('WARNING: User created but no session returned. Email confirmation likely enabled.');
    } else if (data.session) {
        console.log('SUCCESS: User created and logged in!');
    }
}

testAuth();
