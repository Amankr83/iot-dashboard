import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase/client';
import type { Meter, Alert, RegionRates } from '../types';
import { useAuth } from './AuthContext';
import type { ToastMessage, ToastType } from '../components/common/Toast';

// Helper to generate mock history
const generateMockHistory = (baseValue: number, days: number) => {
    const history = [];
    const now = new Date();
    for (let i = 0; i < days; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        history.push({
            id: `mock-history-${i}`,
            meterId: 'mock-meter',
            value: baseValue - (i * 10), // Decreasing value for past days
            unit: 'units',
            timestamp: date.toISOString(),
            verified: true,
            confidence: 0.99
        });
    }
    return history;
};

// Default Regional Rates
const DEFAULT_REGIONAL_RATES: Record<string, RegionRates> = {
    'North America': { electricity: 0.15, water: 0.005, gas: 1.2 },
    'Europe': { electricity: 0.25, water: 0.008, gas: 1.5 },
    'Asia': { electricity: 0.10, water: 0.003, gas: 0.9 },
    'Default': { electricity: 0.15, water: 0.005, gas: 1.2 }
};

// Mock Data for Dev Mode
const DEFAULT_MOCK_METERS: Meter[] = [
    {
        id: '1',
        name: 'Main Gas Meter',
        type: 'gas',
        location: 'Basement',
        unit: 'm³',
        value: 9876,
        status: 'active',
        lastUpdated: new Date().toISOString(),
        thresholds: { min: 0, max: 10000 },
        coordinates: { lat: 40.7128, lng: -74.0060 },
        group: 'Basement',
        region: 'North America',
        history: generateMockHistory(9876, 7)
    },
    {
        id: '2',
        name: 'Main Water Meter',
        type: 'water',
        location: 'Utility Room',
        unit: 'L',
        value: 1357,
        status: 'active',
        lastUpdated: new Date().toISOString(),
        thresholds: { min: 0, max: 5000 },
        coordinates: { lat: 40.7200, lng: -74.0100 },
        group: 'Utility Room',
        region: 'North America',
        history: generateMockHistory(1357, 7)
    }
];

export interface Anomaly {
    id: string;
    meterId: string;
    meterName: string;
    type: 'spike' | 'leak' | 'outage';
    severity: 'high' | 'medium' | 'low';
    description: string;
    timestamp: string;
    confidence: number;
}

interface IoTContextType {
    meters: Meter[];
    alerts: Alert[];
    toasts: ToastMessage[];
    addToast: (message: string, type: ToastType) => void;
    removeToast: (id: string) => void;
    addMeter: (meter: Omit<Meter, 'id' | 'lastUpdated'>) => Promise<void>;
    updateMeter: (id: string, updates: Partial<Meter>) => Promise<void>;
    deleteMeter: (id: string) => Promise<void>;
    acknowledgeAlert: (id: string) => Promise<void>;
    verifyReading: (meterId: string, historyId: string) => Promise<void>;
    getMetersByGroup: (group: string) => Meter[];
    getRatesForRegion: (region?: string) => RegionRates;
    anomalies: Anomaly[];
    dismissAnomaly: (id: string) => void;
    isConnected: boolean;
    isLoading: boolean;
}

const IoTContext = createContext<IoTContextType | undefined>(undefined);

export function IoTProvider({ children }: { children: React.ReactNode }) {
    const [meters, setMeters] = useState<Meter[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
    const [isConnected, setIsConnected] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    const addToast = useCallback((message: string, type: ToastType = 'info') => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    // AI Anomaly Detection Logic
    const detectAnomalies = useCallback((meter: Meter) => {
        if (!meter.history || meter.history.length < 5) return;

        const values = meter.history.map(h => h.value);
        const current = values[values.length - 1];
        const previous = values.slice(0, -1);
        const average = previous.reduce((a, b) => a + b, 0) / previous.length;

        // Simple deviation check (Z-score simplified)
        const deviation = Math.abs(current - average);
        const threshold = average * 0.2; // 20% deviation threshold

        if (deviation > threshold) {
            const isSpike = current > average;
            const newAnomaly: Anomaly = {
                id: Math.random().toString(36).substr(2, 9),
                meterId: meter.id,
                meterName: meter.name,
                type: isSpike ? 'spike' : 'leak', // Simplified logic
                severity: deviation > (average * 0.5) ? 'high' : 'medium',
                description: `Unusual ${isSpike ? 'high' : 'low'} usage detected. ${Math.round((deviation / average) * 100)}% deviation from normal.`,
                timestamp: new Date().toISOString(),
                confidence: Math.min(0.98, 0.7 + (deviation / average) * 0.2) // Dynamic confidence
            };

            // Avoid duplicate anomalies for the same meter in the last hour
            setAnomalies(prev => {
                const exists = prev.find(a => a.meterId === meter.id && new Date(a.timestamp).getTime() > Date.now() - 3600000);
                if (exists) return prev;

                addToast(`AI Insight: ${newAnomaly.description}`, 'warning');
                return [newAnomaly, ...prev];
            });
        }
    }, [addToast]);

    // Run detection whenever meters update
    useEffect(() => {
        meters.forEach(detectAnomalies);
    }, [meters, detectAnomalies]);

    const dismissAnomaly = (id: string) => {
        setAnomalies(prev => prev.filter(a => a.id !== id));
    };

    const fetchMeters = async () => {
        setIsLoading(true);
        try {
            const { data: metersData, error: metersError } = await supabase
                .from('meters')
                .select('*')
                .order('created_at', { ascending: true });

            if (metersError) throw metersError;

            // Fetch recent readings for history
            const { data: readingsData, error: readingsError } = await supabase
                .from('readings')
                .select('*')
                .order('timestamp', { ascending: false })
                .limit(500);

            if (readingsError) throw readingsError;

            // Map readings to meters
            const metersWithHistory = (metersData || []).map(meter => ({
                ...meter,
                lastUpdated: meter.created_at,
                thresholds: {
                    min: meter.min_threshold,
                    max: meter.max_threshold
                },
                history: (readingsData || [])
                    .filter(r => r.meter_id === meter.id)
                    .map(r => ({
                        id: r.id,
                        meterId: r.meter_id,
                        value: r.value,
                        unit: meter.unit,
                        timestamp: r.timestamp,
                        imageUrl: r.image_url,
                        confidence: r.confidence,
                        verified: r.verified
                    }))
            }));

            setMeters(metersWithHistory);
            setIsConnected(true);
        } catch (error) {
            console.error('Error fetching data:', error);
            setIsConnected(false);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchAlerts = async () => {
        const { data, error } = await supabase
            .from('alerts')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);

        if (!error && data) {
            setAlerts(data.map(a => ({
                ...a,
                meterId: a.meter_id,
                timestamp: a.created_at
            })));
        }
    };

    // Demo Anomaly on Mount
    useEffect(() => {
        const demoTimer = setTimeout(() => {
            if (anomalies.length === 0) {
                const demoAnomaly: Anomaly = {
                    id: 'demo-anomaly',
                    meterId: 'demo-1',
                    meterName: 'Main Power (Demo)',
                    type: 'spike',
                    severity: 'high',
                    description: 'Unusual power spike detected. 45% above average.',
                    timestamp: new Date().toISOString(),
                    confidence: 0.95
                };
                setAnomalies([demoAnomaly]);
                addToast('AI Insight: Unusual power spike detected', 'warning');
            }
        }, 3000); // Show after 3 seconds
        return () => clearTimeout(demoTimer);
    }, [anomalies, addToast]);

    // Fetch initial data
    useEffect(() => {
        if (user?.id === 'dev-user') {
            const storedMeters = localStorage.getItem('mock_meters');
            if (storedMeters) {
                try {
                    setMeters(JSON.parse(storedMeters));
                } catch (e) {
                    console.error("Failed to parse mock_meters from localStorage", e);
                    setMeters(DEFAULT_MOCK_METERS);
                    localStorage.setItem('mock_meters', JSON.stringify(DEFAULT_MOCK_METERS));
                }
            } else {
                setMeters(DEFAULT_MOCK_METERS);
                localStorage.setItem('mock_meters', JSON.stringify(DEFAULT_MOCK_METERS));
            }
            setAlerts([]);
            return;
        }

        fetchMeters();
        fetchAlerts();

        const metersSubscription = supabase
            .channel('meters_channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'meters' }, () => {
                fetchMeters();
            })
            .subscribe();

        const readingsSubscription = supabase
            .channel('readings_channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'readings' }, () => {
                fetchMeters();
            })
            .subscribe();

        const alertsSubscription = supabase
            .channel('alerts_channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, (payload) => {
                fetchAlerts();
                if (payload.eventType === 'INSERT') {
                    const newAlert = payload.new as Alert;
                    addToast(`New Alert: ${newAlert.message}`, newAlert.severity === 'critical' ? 'error' : 'warning');
                }
            })
            .subscribe();

        return () => {
            metersSubscription.unsubscribe();
            readingsSubscription.unsubscribe();
            alertsSubscription.unsubscribe();
        };
    }, [user, addToast]);

    const addMeter = async (meterData: Omit<Meter, 'id' | 'lastUpdated'>) => {
        if (user?.id === 'dev-user') {
            const newMeter: Meter = {
                ...meterData,
                id: Math.random().toString(36).substring(2, 9),
                lastUpdated: new Date().toISOString(),
                history: []
            };
            const updatedMeters = [...meters, newMeter];
            setMeters(updatedMeters);
            localStorage.setItem('mock_meters', JSON.stringify(updatedMeters));
            addToast('Meter added successfully (Mock)', 'success');
            return;
        }

        try {
            const { data: newMeter, error: meterError } = await supabase
                .from('meters')
                .insert({
                    name: meterData.name,
                    type: meterData.type,
                    location: meterData.location,
                    unit: meterData.unit,
                    status: meterData.status,
                    min_threshold: meterData.thresholds.min,
                    max_threshold: meterData.thresholds.max,
                    coordinates: meterData.coordinates,
                    group: meterData.group,
                    region: meterData.region,
                    user_id: user?.id
                })
                .select()
                .single();

            if (meterError) throw meterError;

            if (meterData.history && meterData.history.length > 0) {
                const initialReading = meterData.history[0];
                const { error: readingError } = await supabase
                    .from('readings')
                    .insert({
                        meter_id: newMeter.id,
                        value: initialReading.value,
                        image_url: initialReading.imageUrl,
                        confidence: initialReading.confidence,
                        verified: initialReading.verified,
                        timestamp: initialReading.timestamp
                    });

                if (readingError) throw readingError;
            } else if (meterData.value !== undefined) {
                const { error: readingError } = await supabase
                    .from('readings')
                    .insert({
                        meter_id: newMeter.id,
                        value: meterData.value
                    });
                if (readingError) throw readingError;
            }

            fetchMeters();
            addToast('Meter added successfully', 'success');
        } catch (error) {
            console.error('Error adding meter:', error);
            addToast('Failed to add meter', 'error');
        }
    };

    const updateMeter = async (id: string, updates: Partial<Meter>) => {
        if (user?.id === 'dev-user') {
            const updatedMeters = meters.map(m => m.id === id ? { ...m, ...updates } : m);
            setMeters(updatedMeters);
            localStorage.setItem('mock_meters', JSON.stringify(updatedMeters));
            addToast('Meter updated successfully (Mock)', 'success');
            return;
        }

        try {
            const { error: meterError } = await supabase
                .from('meters')
                .update({
                    name: updates.name,
                    type: updates.type,
                    location: updates.location,
                    unit: updates.unit,
                    status: updates.status,
                    min_threshold: updates.thresholds?.min,
                    max_threshold: updates.thresholds?.max,
                    coordinates: updates.coordinates,
                    group: updates.group,
                    region: updates.region
                })
                .eq('id', id);

            if (meterError) throw meterError;

            if (updates.value !== undefined) {
                const historyEntry = updates.history?.[0];
                await supabase.from('readings').insert({
                    meter_id: id,
                    value: updates.value,
                    image_url: historyEntry?.imageUrl,
                    confidence: historyEntry?.confidence,
                    verified: historyEntry?.verified || false
                });
            }

            fetchMeters();
            addToast('Meter updated successfully', 'success');
        } catch (error) {
            console.error('Error updating meter:', error);
            addToast('Failed to update meter', 'error');
        }
    };

    const deleteMeter = async (id: string) => {
        if (user?.id === 'dev-user') {
            const updatedMeters = meters.filter(m => m.id !== id);
            setMeters(updatedMeters);
            localStorage.setItem('mock_meters', JSON.stringify(updatedMeters));
            addToast('Meter deleted successfully (Mock)', 'success');
            return;
        }

        try {
            const { error } = await supabase
                .from('meters')
                .delete()
                .eq('id', id);

            if (error) throw error;
            fetchMeters();
            addToast('Meter deleted successfully', 'success');
        } catch (error) {
            console.error('Error deleting meter:', error);
            addToast('Failed to delete meter', 'error');
        }
    };

    const verifyReading = async (meterId: string, historyId: string) => {
        if (user?.id === 'dev-user') {
            addToast('Reading verified (Mock)', 'success');
            return;
        }

        try {
            const { error } = await supabase
                .from('readings')
                .update({ verified: true })
                .eq('id', historyId);

            if (error) throw error;
            fetchMeters();
            addToast('Reading verified', 'success');
        } catch (error) {
            console.error('Error verifying reading:', error);
            addToast('Failed to verify reading', 'error');
        }
    };

    const acknowledgeAlert = async (id: string) => {
        if (user?.id === 'dev-user') {
            addToast('Alert acknowledged (Mock)', 'success');
            return;
        }

        try {
            const { error } = await supabase
                .from('alerts')
                .update({ acknowledged: true })
                .eq('id', id);

            if (error) throw error;
            fetchAlerts();
            addToast('Alert acknowledged', 'success');
        } catch (error) {
            console.error('Error acknowledging alert:', error);
            addToast('Failed to acknowledge alert', 'error');
        }
    };

    const getMetersByGroup = useCallback((group: string) => {
        return meters.filter(m => m.group === group);
    }, [meters]);

    const getRatesForRegion = useCallback((region?: string) => {
        return DEFAULT_REGIONAL_RATES[region || 'Default'] || DEFAULT_REGIONAL_RATES['Default'];
    }, []);

    return (
        <IoTContext.Provider value={{
            meters,
            alerts,
            toasts,
            addToast,
            removeToast,
            addMeter,
            updateMeter,
            deleteMeter,
            acknowledgeAlert,
            verifyReading,
            getMetersByGroup,
            getRatesForRegion,
            anomalies,
            dismissAnomaly,
            isConnected,
            isLoading
        }}>
            {children}
        </IoTContext.Provider>
    );
}

export const useIoT = () => {
    const context = useContext(IoTContext);
    if (context === undefined) {
        throw new Error('useIoT must be used within an IoTProvider');
    }
    return context;
};
