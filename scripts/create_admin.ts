import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://sxayeemwvcktujfipfdk.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4YXllZW13dmNrdHVqZmlwZmRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNjgwNjAsImV4cCI6MjA3OTg0NDA2MH0.waqAfVR1qtOZllLzvxu-8hIchFZWpSh9tpD4GxrYljc';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function createAdmin() {
    const email = 'admin@example.com';
    const password = 'admin123';
    const username = 'admin';

    console.log(`Creating admin user ${email}...`);
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                username
            }
        }
    });

    if (error) {
        console.error('Error creating admin:', error.message);
    } else {
        console.log('Admin user created successfully!');
        console.log('User ID:', data.user?.id);

        // Try to create profile if it doesn't exist (RLS might block this if not logged in as user, 
        // but signUp usually handles it if trigger exists, or we rely on client to do it.
        // Since we are using anon key, we can only act as the user if we have the session.
        // signUp returns session if auto-confirm is on.

        if (data.session) {
            const { error: profileError } = await supabase
                .from('profiles')
                .insert({
                    id: data.user!.id,
                    username,
                    role: 'admin'
                });
            if (profileError) console.error('Profile creation error:', profileError.message);
            else console.log('Profile created.');
        } else {
            console.log('Please confirm email if required.');
        }
    }
}

createAdmin();
