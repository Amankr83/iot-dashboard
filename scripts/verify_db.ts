import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://sxayeemwvcktujfipfdk.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4YXllZW13dmNrdHVqZmlwZmRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNjgwNjAsImV4cCI6MjA3OTg0NDA2MH0.waqAfVR1qtOZllLzvxu-8hIchFZWpSh9tpD4GxrYljc';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function verify() {
    console.log('Verifying DB Access...');
    const email = 'test@example.com';
    const password = 'password123';

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
        console.error('Auth Error:', authError);
        return;
    }
    console.log('Authenticated user:', authData.user?.id);

    // 1. Check Meters
    const { data: meters, error: selectError } = await supabase.from('meters').select('*');
    if (selectError) {
        console.error('Select Meters Error:', selectError);
    } else {
        console.log(`Found ${meters.length} meters.`);
        if (meters.length > 0) {
            console.log('Sample Meter:', meters[0]);
        } else {
            // Try inserting if empty
            console.log('Attempting to insert debug meter...');
            const { data: newMeter, error: insertError } = await supabase.from('meters').insert([{
                name: 'Debug Meter',
                type: 'gas',
                location: 'Debug',
                status: 'active',
                unit: 'm3',
                thresholds: { min: 0, max: 1000 }
            }]).select();

            if (insertError) {
                console.error('Insert Meter Error:', JSON.stringify(insertError, null, 2));
            } else {
                console.log('Successfully inserted meter:', newMeter);
            }
        }
    }

    // 2. Check Readings
    const { data: readings, error: readingsError } = await supabase.from('readings').select('*').limit(5);
    if (readingsError) {
        console.error('Select Readings Error:', readingsError);
    } else {
        console.log(`Found ${readings.length} readings.`);
        if (readings.length > 0) console.log('Sample Reading:', readings[0]);
    }
}

verify();
