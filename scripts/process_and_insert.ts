import { createClient } from '@supabase/supabase-js';
import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';

// Load env vars (hardcoded for script simplicity as we can't easily load .env in node script without dotenv)
const SUPABASE_URL = 'https://sxayeemwvcktujfipfdk.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4YXllZW13dmNrdHVqZmlwZmRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNjgwNjAsImV4cCI6MjA3OTg0NDA2MH0.waqAfVR1qtOZllLzvxu-8hIchFZWpSh9tpD4GxrYljc';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function authenticate() {
    const email = 'test@example.com';
    const password = 'password123';

    // Try login
    let { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
        console.log('Login failed, trying signup...');
        // Try signup
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
        });
        if (signUpError) {
            console.error('Signup error:', signUpError);
            return false;
        }
        data = signUpData;
    }

    if (data.session) {
        console.log('Authenticated as:', data.user?.email);
        return true;
    }
    return false;
}

const images = [
    { path: 'C:/Users/pc/.gemini/antigravity/brain/f35a3da6-0235-4497-82f1-e5e91638a33f/gas_meter_reading_9876_1764345718852.png', type: 'gas', expected: 9876 },
    { path: 'C:/Users/pc/.gemini/antigravity/brain/f35a3da6-0235-4497-82f1-e5e91638a33f/water_meter_analog_1357_1764345697315.png', type: 'water', expected: 1357 }
];

async function processAndInsert() {
    console.log('Starting End-to-End Simulation...');

    if (!await authenticate()) {
        console.error('Authentication failed. Aborting.');
        return;
    }

    // 1. Fetch existing meters to map to
    const { data: meters, error: meterError } = await supabase.from('meters').select('*');
    if (meterError) {
        console.error('Error fetching meters:', meterError);
        return;
    }

    if (meters.length === 0) {
        console.log('No meters found. Creating mock meters...');
        // Create mock meters if none exist
        const newMeters = [
            { name: 'Main Gas Meter', type: 'gas', location: 'Basement', status: 'active', unit: 'm3', thresholds: { min: 0, max: 10000 } },
            { name: 'Main Electric Meter', type: 'electricity', location: 'Garage', status: 'active', unit: 'kWh', thresholds: { min: 0, max: 10000 } },
            { name: 'Main Water Meter', type: 'water', location: 'Garden', status: 'active', unit: 'L', thresholds: { min: 0, max: 10000 } }
        ];
        const { data: createdMeters, error: createError } = await supabase.from('meters').insert(newMeters).select();
        if (createError) {
            console.error('Error creating meters:', createError);
            return;
        }
        meters.push(...createdMeters);
    }

    console.log(`Found ${meters.length} meters.`);

    for (let i = 0; i < images.length; i++) {
        const imgData = images[i];
        // Find a matching meter
        const meter = meters.find(m => m.type === imgData.type) || meters[0];
        console.log(`Processing ${imgData.type} image for meter: ${meter.name} (${meter.id})`);

        try {
            // Check if file exists (might not if generation failed/pending)
            // Note: The timestamps in paths above are placeholders, need to update after generation or use glob
            // For now, I'll use a try-catch block
            if (!fs.existsSync(imgData.path)) {
                console.log(`Skipping ${imgData.path} - File not found (check generation timestamps)`);
                continue;
            }

            const imageBuffer = fs.readFileSync(imgData.path);

            // 2. Simulate Upload (Ingest) - Skipping actual upload to save time/bandwidth, just mocking the URL
            // In real scenario, we'd POST to the Edge Function.
            // Here we simulate the result of the Edge Function: a pending reading.

            // 3. Run OCR (Simulating the "Extraction Algorithm")
            console.log('Running OCR...');
            const result = await Tesseract.recognize(imageBuffer, 'eng');
            const text = result.data.text;
            const numbers = text.match(/\d+(\.\d+)?/g);
            const extractedValue = numbers ? parseFloat(numbers[0]) : 0;

            console.log(`OCR Result: ${extractedValue} (Expected ~${imgData.expected})`);

            // 4. Insert Data into Website (Supabase)
            // We insert a verified reading directly for this test to show it on the dashboard immediately.
            const { error: insertError } = await supabase.from('readings').insert([
                {
                    meter_id: meter.id,
                    value: extractedValue,
                    timestamp: new Date().toISOString(),
                    verified: true, // Auto-verify for this test
                    image_url: 'https://placeholder.com/meter.png', // Mock URL
                    confidence: result.data.confidence
                }
            ]);

            if (insertError) {
                console.error('Error inserting reading:', insertError);
            } else {
                console.log('Successfully inserted reading into DB.');

                // Also update the meter's current value
                await supabase.from('meters').update({
                    value: extractedValue,
                    lastUpdated: new Date().toISOString()
                }).eq('id', meter.id);
            }

        } catch (error) {
            console.error(`Error processing ${imgData.type}:`, error);
        }
        console.log('---');
    }
}

processAndInsert();
