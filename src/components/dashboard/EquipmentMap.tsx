import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { DivIcon } from 'leaflet';
import { Locate } from 'lucide-react';
import { useIoT } from '../../context/IoTContext';
import { useTheme } from '../../context/ThemeContext';
import 'leaflet/dist/leaflet.css';

// Component to handle map center updates
const MapUpdater = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, map.getZoom());
    }, [center, map]);
    return null;
};

const EquipmentMap = () => {
    const { meters } = useIoT();
    const { theme } = useTheme();
    const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

    // Wait, EquipmentMap renders MapContainer. I need to move the logic inside a child component or use a ref/callback.
    // Actually, I can just pass a prop to MyLocationButton or create a new component.
    // Let's look at the file again. EquipmentMap renders MapContainer.
    // I can add a component inside MapContainer that handles the initial fetch.

    // Let's use the existing MyLocationButton or a new component "AutoLocator" inside MapContainer.
    // Better yet, modify MyLocationButton to accept an "autoFetch" prop or just do it in a new component.


    // Filter meters with coordinates
    const activeMeters = meters.filter(m => m.coordinates);

    // Default center (e.g., New York) or center of first meter
    const center: [number, number] = activeMeters.length > 0
        ? [activeMeters[0].coordinates!.lat, activeMeters[0].coordinates!.lng]
        : [40.7128, -74.0060];

    const getMarkerIcon = (status: string) => {
        const color = status === 'active' ? '#10b981' : '#ef4444'; // Green or Red
        const html = `
            <div style="
                background-color: ${color};
                width: 24px;
                height: 24px;
                border-radius: 50%;
                border: 2px solid white;
                box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            "></div>
        `;
        return new DivIcon({
            className: 'custom-marker',
            html: html,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });
    };

    const getUserLocationIcon = () => {
        const html = `
            <div style="
                background-color: #3b82f6;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 0 0 2px #3b82f6, 0 2px 4px rgba(0,0,0,0.3);
                animation: pulse 2s infinite;
            "></div>
            <style>
                @keyframes pulse {
                    0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
                    70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
                }
            </style>
        `;
        return new DivIcon({
            className: 'user-location-marker',
            html: html,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });
    };

    return (
        <div className="h-[400px] w-full rounded-xl overflow-hidden border border-border z-0 relative">
            <MapContainer
                center={center}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
            >
                <MapUpdater center={center} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url={theme === 'dark'
                        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    }
                />
                {activeMeters.map(meter => (
                    <Marker
                        key={meter.id}
                        position={[meter.coordinates!.lat, meter.coordinates!.lng]}
                        icon={getMarkerIcon(meter.status)}
                    >
                        <Popup>
                            <div className="p-2">
                                <h3 className="font-semibold">{meter.name}</h3>
                                <p className="text-sm text-gray-600">{meter.location}</p>
                                <div className="mt-2 font-mono font-bold">
                                    {meter.value} {meter.unit}
                                </div>
                                <div className={`text-xs mt-1 capitalize ${meter.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                                    {meter.status}
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
                {userLocation && (
                    <Marker
                        position={userLocation}
                        icon={getUserLocationIcon()}
                        zIndexOffset={1000}
                    >
                        <Popup>You are here</Popup>
                    </Marker>
                )}
                <MyLocationButton onLocationFound={setUserLocation} autoFetch={false} />
            </MapContainer>
        </div>
    );
};

const MyLocationButton = ({ onLocationFound, autoFetch = false }: { onLocationFound: (loc: [number, number]) => void, autoFetch?: boolean }) => {
    const map = useMap();
    const [loading, setLoading] = useState(false);
    const [hasAutoFetched, setHasAutoFetched] = useState(false);

    const handleLocationClick = () => {
        if (navigator.geolocation) {
            setLoading(true);
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    map.flyTo([lat, lng], 15);
                    onLocationFound([lat, lng]);
                    setLoading(false);
                },
                (error) => {
                    console.error("Error getting location:", error);
                    // Don't alert on auto-fetch failure to avoid annoying the user
                    if (!autoFetch) {
                        alert("Could not get your location.");
                    }
                    setLoading(false);
                },
                { enableHighAccuracy: true }
            );
        } else {
            if (!autoFetch) {
                alert("Geolocation is not supported by this browser.");
            }
        }
    };

    useEffect(() => {
        if (autoFetch && !hasAutoFetched) {
            handleLocationClick();
            setHasAutoFetched(true);
        }
    }, [autoFetch, hasAutoFetched]);

    return (
        <button
            onClick={handleLocationClick}
            disabled={loading}
            className="absolute top-4 right-4 z-[5000] bg-white dark:bg-gray-800 p-2 rounded-lg shadow-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700 disabled:opacity-50"
            title="My Location"
        >
            <Locate className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
    );
};

export default EquipmentMap;
