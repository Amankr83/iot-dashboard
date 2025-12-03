import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, Camera, MapPin } from 'lucide-react';
import type { Meter, MeterType } from '../../types';
import { useIoT } from '../../context/IoTContext';
import MeterScanner from './MeterScanner';

interface MeterFormProps {
    meter?: Meter;
    onClose: () => void;
}

const MeterForm = ({ meter, onClose }: MeterFormProps) => {
    const { addMeter, updateMeter } = useIoT();
    const [isLoading, setIsLoading] = useState(false);
    const [showScanner, setShowScanner] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        type: 'electricity' as MeterType,
        location: '',
        group: '',
        region: 'North America',
        unit: 'kWh',
        minThreshold: 0,
        maxThreshold: 1000,
        currentValue: 0,
        coordinates: null as { lat: number; lng: number } | null,
        imageUrl: undefined as string | undefined,
        confidence: undefined as number | undefined
    });

    useEffect(() => {
        if (meter) {
            setFormData({
                name: meter.name,
                type: meter.type,
                location: meter.location,
                group: meter.group || '',
                region: meter.region || 'North America',
                unit: meter.unit,
                minThreshold: meter.thresholds.min,
                maxThreshold: meter.thresholds.max,
                currentValue: meter.value,
                coordinates: (meter as any).coordinates || null,
                imageUrl: undefined,
                confidence: undefined
            });
        } else {
            // Auto-fetch location for new meters
            handleLocationClick();
        }
    }, [meter]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const meterData = {
            name: formData.name,
            type: formData.type,
            location: formData.location,
            group: formData.group,
            region: formData.region,
            unit: formData.unit,
            status: 'active' as const,
            thresholds: {
                min: Number(formData.minThreshold),
                max: Number(formData.maxThreshold)
            },
            value: Number(formData.currentValue),
            coordinates: formData.coordinates || undefined,
            history: formData.imageUrl ? [{
                id: Math.random().toString(36).substr(2, 9),
                meterId: '', // Will be set by context or ignored
                value: Number(formData.currentValue),
                unit: formData.unit,
                timestamp: new Date().toISOString(),
                imageUrl: formData.imageUrl,
                confidence: formData.confidence,
                verified: false
            }] : undefined
        };

        if (meter) {
            await updateMeter(meter.id, meterData);
        } else {
            await addMeter(meterData);
        }

        setIsLoading(false);
        onClose();
    };

    const handleScan = (value: number, imageUrl?: string, confidence?: number) => {
        setFormData(prev => ({
            ...prev,
            currentValue: value,
            imageUrl,
            confidence
        }));
    };

    const handleLocationClick = () => {
        if (navigator.geolocation) {
            // Optional: Add a loading toast here if desired
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    setFormData(prev => ({
                        ...prev,
                        coordinates: {
                            lat: lat,
                            lng: lng
                        },
                        // Only update text location if it's empty or looks like coordinates
                        location: prev.location && !prev.location.startsWith('Lat:') ? prev.location : `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`
                    }));
                },
                (error) => {
                    console.error("Error getting location:", error);
                    // We can't use addToast here easily without passing it as prop or using context inside component
                    // For now, we'll just log it to avoid breaking the UI with alerts
                },
                { enableHighAccuracy: true }
            );
        }
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-card border border-border w-full max-w-lg rounded-xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
                >
                    <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-card z-10">
                        <h2 className="text-xl font-semibold">
                            {meter ? 'Edit Meter' : 'Add New Meter'}
                        </h2>
                        <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Meter Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    placeholder="Main Building Meter"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Type</label>
                                <select
                                    value={formData.type}
                                    onChange={e => setFormData({ ...formData, type: e.target.value as MeterType })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                >
                                    <option value="electricity">Electricity</option>
                                    <option value="water">Water</option>
                                    <option value="gas">Gas</option>
                                    <option value="temperature">Temperature</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Location</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        placeholder="Building A, Floor 2"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={handleLocationClick}
                                        className="p-2 bg-muted rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                                        title="Get Current Location"
                                    >
                                        <MapPin size={20} />
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Region</label>
                                <select
                                    value={formData.region}
                                    onChange={e => setFormData({ ...formData, region: e.target.value })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                >
                                    <option value="North America">North America</option>
                                    <option value="Europe">Europe</option>
                                    <option value="Asia">Asia</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Group / Zone</label>
                            <input
                                type="text"
                                value={formData.group}
                                onChange={e => setFormData({ ...formData, group: e.target.value })}
                                className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                placeholder="e.g. Basement, East Wing"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Latitude</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={formData.coordinates?.lat || ''}
                                    onChange={e => setFormData({
                                        ...formData,
                                        coordinates: {
                                            lat: parseFloat(e.target.value),
                                            lng: formData.coordinates?.lng || 0
                                        }
                                    })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    placeholder="0.0000"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Longitude</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={formData.coordinates?.lng || ''}
                                    onChange={e => setFormData({
                                        ...formData,
                                        coordinates: {
                                            lat: formData.coordinates?.lat || 0,
                                            lng: parseFloat(e.target.value)
                                        }
                                    })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    placeholder="0.0000"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Current Reading</label>
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.currentValue}
                                    onChange={e => setFormData({ ...formData, currentValue: Number(e.target.value) })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    placeholder="0.00"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowScanner(true)}
                                    className="px-3 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-2 whitespace-nowrap"
                                >
                                    <Camera size={18} />
                                    <span className="text-sm font-medium">Scan</span>
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Unit</label>
                                <input
                                    type="text"
                                    value={formData.unit}
                                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    placeholder="kWh"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Min Threshold</label>
                                <input
                                    type="number"
                                    value={formData.minThreshold}
                                    onChange={e => setFormData({ ...formData, minThreshold: Number(e.target.value) })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Max Threshold</label>
                                <input
                                    type="number"
                                    value={formData.maxThreshold}
                                    onChange={e => setFormData({ ...formData, maxThreshold: Number(e.target.value) })}
                                    className="w-full bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-4 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save size={18} />}
                                Save Meter
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>

            <AnimatePresence>
                {showScanner && (
                    <MeterScanner
                        onScan={handleScan}
                        onClose={() => setShowScanner(false)}
                    />
                )}
            </AnimatePresence>
        </>
    );
};

export default MeterForm;
