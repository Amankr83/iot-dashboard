import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';

const images = [
    'C:/Users/pc/.gemini/antigravity/brain/f35a3da6-0235-4497-82f1-e5e91638a33f/digital_meter_reading_1234_1764345180599.png',
    'C:/Users/pc/.gemini/antigravity/brain/f35a3da6-0235-4497-82f1-e5e91638a33f/analog_meter_reading_567_1764345196480.png'
];

async function runTest() {
    console.log('Starting OCR Verification...');

    for (const imagePath of images) {
        console.log(`Processing: ${path.basename(imagePath)}`);
        try {
            const imageBuffer = fs.readFileSync(imagePath);
            const result = await Tesseract.recognize(imageBuffer, 'eng');
            const text = result.data.text;
            console.log(`Detected Text: ${text.replace(/\n/g, ' ')}`);

            const numbers = text.match(/\d+(\.\d+)?/g);
            console.log(`Extracted Numbers: ${numbers ? numbers.join(', ') : 'None'}`);
        } catch (error) {
            console.error(`Error processing ${imagePath}:`, error);
        }
        console.log('---');
    }
}

runTest();
