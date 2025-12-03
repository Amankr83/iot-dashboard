import React from 'react';
import { useIoT } from '../context/IoTContext';
import MeterCard from '../components/dashboard/MeterCard';
import RealTimeChart from '../components/dashboard/RealTimeChart';
import AlertsWidget from '../components/dashboard/AlertsWidget';
import EquipmentMap from '../components/dashboard/EquipmentMap';
import AnomalyWidget from '../components/dashboard/AnomalyWidget';

const Dashboard = () => {
    const { meters } = useIoT();

    return (
        <div className="space-y-8 p-2">
            <div className="flex items-center justify-between">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                    Dashboard
                </h1>
            </div>

            {/* Equipment Map */}
            <div className="w-full h-[450px] rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-card/30 backdrop-blur-sm relative group">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/20 pointer-events-none z-10" />
                <EquipmentMap />
            </div>

            {/* Meters Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {meters.map((meter) => (
                    <div key={meter.id} className="h-full">
                        <MeterCard meter={meter} />
                    </div>
                ))}
            </div>

            {/* Charts & Alerts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-card/30 backdrop-blur-sm shadow-xl overflow-hidden p-6">
                    <RealTimeChart />
                </div>
                <div className="space-y-6">
                    <div className="h-[300px] rounded-2xl border border-white/10 bg-card/30 backdrop-blur-sm shadow-xl overflow-hidden">
                        <AnomalyWidget />
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-card/30 backdrop-blur-sm shadow-xl overflow-hidden">
                        <AlertsWidget />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
