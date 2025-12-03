export type UserRole = 'admin' | 'operator' | 'viewer';

export interface User {
    id: string;
    email: string;
    username: string;
    role: UserRole;
    qrCode?: string;
    avatarUrl?: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export type MeterType = 'electricity' | 'water' | 'gas' | 'temperature';
export type MeterStatus = 'active' | 'warning' | 'critical' | 'offline';

export interface ReadingHistory {
    id: string;
    meterId: string;
    value: number;
    unit: string;
    timestamp: string;
    imageUrl?: string;
    confidence?: number;
    verified: boolean;
}

export interface Meter {
    id: string;
    name: string;
    type: MeterType;
    status: MeterStatus;
    location: string;
    lastUpdated: string;
    value: number;
    unit: string;
    thresholds: { min: number; max: number };
    coordinates?: { lat: number; lng: number };
    group?: string;
    region?: string;
    userId?: string;
    history?: ReadingHistory[];
}

export interface RegionRates {
    electricity: number; // per kWh
    water: number;      // per L
    gas: number;        // per m³
}

export interface Alert {
    id: string;
    meterId: string;
    severity: 'info' | 'warning' | 'critical';
    message: string;
    timestamp: string;
    acknowledged: boolean;
}
