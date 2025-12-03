import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://sxayeemwvcktujfipfdk.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4YXllZW13dmNrdHVqZmlwZmRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNjgwNjAsImV4cCI6MjA3OTg0NDA2MH0.waqAfVR1qtOZllLzvxu-8hIchFZWpSh9tpD4GxrYljc';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testLogin() {
    const email = 'Amankr6377@gmail.com';
    const password = 'Amankr@6377';

    console.log(`Attempting login for ${email}...`);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
        console.error('Login Error:', error.message);
    } else {
        console.log('Login Successful!');
        console.log('User ID:', data.user.id);
        console.log('Session:', data.session ? 'Active' : 'None');

        // Try to fetch profile
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        if (profileError) {
            console.error('Profile Fetch Error:', profileError.message);
        } else {
            console.log('Profile Fetched:', profile);
        }
    }
}

testLogin();
