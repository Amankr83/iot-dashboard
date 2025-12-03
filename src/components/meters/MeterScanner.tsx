import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import Tesseract from 'tesseract.js';
import { motion } from 'framer-motion';
import { X, Camera, RefreshCw, Loader2 } from 'lucide-react';

interface MeterScannerProps {
    onScan: (value: number, imageUrl?: string, confidence?: number) => void;
    onClose: () => void;
}

const MeterScanner = ({ onScan, onClose }: MeterScannerProps) => {
    const webcamRef = useRef<Webcam>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const preprocessImage = (imageSrc: string): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(imageSrc);
                    return;
                }

                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;

                // Grayscale & Contrast
                for (let i = 0; i < data.length; i += 4) {
                    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
                    // Increase contrast
                    const factor = (259 * (128 + 255)) / (255 * (259 - 128));
                    const color = factor * (avg - 128) + 128;

                    data[i] = color;     // red
                    data[i + 1] = color; // green
                    data[i + 2] = color; // blue
                }

                ctx.putImageData(imageData, 0, 0);
                resolve(canvas.toDataURL('image/jpeg'));
            };
            img.src = imageSrc;
        });
    };

    const processImage = async (imageSrc: string) => {
        setIsScanning(true);
        setError(null);

        try {
            // Preprocess image for better OCR
            const processedImage = await preprocessImage(imageSrc);

            const result = await Tesseract.recognize(
                processedImage,
                'eng',
                {
                    logger: m => console.log(m)
                }
            );

            // Extract numbers from text
            const text = result.data.text;
            const confidence = result.data.confidence;
            const numbers = text.match(/\d+(\.\d+)?/g);

            if (numbers && numbers.length > 0) {
                // Find the most likely meter reading (longest number or first valid float)
                const value = parseFloat(numbers[0]);
                if (!isNaN(value)) {
                    // Pass original image, not processed one, for history
                    onScan(value, imageSrc, confidence);
                    onClose();
                } else {
                    setError('Could not detect a valid number. Please try again.');
                }
            } else {
                setError('No numbers detected. Ensure the meter display is clear.');
            }
        } catch (err) {
            console.error(err);
            setError('Failed to process image. Please try again.');
        } finally {
            setIsScanning(false);
        }
    };

    const capture = useCallback(async () => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) return;

        processImage(imageSrc);
    }, [webcamRef]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                processImage(result);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
            <div className="bg-card border border-border w-full max-w-md rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="font-semibold text-lg">Scan Meter Reading</h3>
                    <button onClick={onClose} className="p-2 hover:bg-muted rounded-full">
                        <X size={20} />
                    </button>
                </div>

                <div className="relative bg-black aspect-[4/3] flex items-center justify-center overflow-hidden">
                    {!isScanning && (
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            className="w-full h-full object-cover"
                            videoConstraints={{ facingMode: 'environment' }}
                        />
                    )}

                    {/* Guide Overlay */}
                    <div className="absolute inset-0 border-[50px] border-black/50 pointer-events-none">
                        <div className="w-full h-full border-2 border-primary/50 relative">
                            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary"></div>
                            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary"></div>
                            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary"></div>
                            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary"></div>
                        </div>
                    </div>

                    {isScanning && (
                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white gap-3">
                            <Loader2 className="w-10 h-10 animate-spin text-primary" />
                            <p className="font-medium">Processing Image...</p>
                        </div>
                    )}
                </div>

                <div className="p-6 space-y-4">
                    <p className="text-sm text-center text-muted-foreground">
                        Align the meter numbers within the frame and tap capture, or upload an image.
                    </p>

                    {error && (
                        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg text-center">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-center gap-4">
                        <div className="relative group">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <button className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground shadow-lg group-hover:scale-105 active:scale-95 transition-all">
                                <RefreshCw size={24} />
                            </button>
                        </div>

                        <button
                            onClick={capture}
                            disabled={isScanning}
                            className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
                        >
                            <Camera size={32} />
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default MeterScanner;
