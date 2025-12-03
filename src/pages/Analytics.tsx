import React, { useMemo } from 'react';
import { Download, Calendar } from 'lucide-react';
import { format, subDays, isSameDay } from 'date-fns';
import AnalyticsCharts from '../components/analytics/AnalyticsCharts';
import { useIoT } from '../context/IoTContext';

const Analytics = () => {
    const { meters, getRatesForRegion } = useIoT();

    const chartData = useMemo(() => {
        const days = 7;
        const data = [];
        const now = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = subDays(now, i);
            const dayName = format(date, 'EEE'); // Mon, Tue...

            const dayData: any = { name: dayName };

            meters.forEach(meter => {
                // Find reading for this day from history
                const reading = meter.history?.find(r =>
                    isSameDay(new Date(r.timestamp), date)
                );

                // Get rates for this meter's region
                const rates = getRatesForRegion(meter.region);
                const rate = (rates as any)[meter.type] || 0;

                if (reading) {
                    dayData[meter.type] = (dayData[meter.type] || 0) + reading.value;
                    dayData[`${meter.type}_cost`] = (dayData[`${meter.type}_cost`] || 0) + (reading.value * rate);
                } else if (i === 0) {
                    // For today, use current value if no history entry yet
                    dayData[meter.type] = (dayData[meter.type] || 0) + meter.value;
                    dayData[`${meter.type}_cost`] = (dayData[`${meter.type}_cost`] || 0) + (meter.value * rate);
                }
            });

            // Mock efficiency score (80-100%)
            dayData.efficiency = 85 + Math.random() * 15;
            data.push(dayData);
        }
        return data;
    }, [meters, getRatesForRegion]);

    const stats = useMemo(() => {
        let totalConsumption = 0;
        let peakUsage = 0;

        meters.forEach(meter => {
            totalConsumption += meter.value;
            if (meter.value > peakUsage) peakUsage = meter.value;
        });

        return {
            totalConsumption,
            peakUsage,
            efficiency: 94 // Placeholder logic
        };
    }, [meters]);

    const handleExport = () => {
        if (meters.length === 0) {
            alert("No data available to export");
            return;
        }

        // Create CSV headers
        const headers = ["Meter Name", "Type", "Location", "Value", "Unit", "Timestamp", "Status"];

        // Flatten data
        const rows = meters.map(meter => [
            meter.name,
            meter.type,
            meter.location,
            meter.value,
            meter.unit,
            new Date(meter.lastUpdated).toLocaleString(),
            meter.status
        ]);

        // Combine headers and rows
        const csvContent = [
            headers.join(","),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", `iot_analytics_export_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                    <p className="text-muted-foreground">
                        Analyze historical data and performance trends
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="bg-card border border-border text-foreground px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-muted transition-colors">
                        <Calendar size={18} />
                        <span>Last 7 Days</span>
                    </button>
                    <button
                        onClick={handleExport}
                        className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                    >
                        <Download size={18} />
                        <span>Export Report</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-card border border-border rounded-xl p-5">
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Consumption</h3>
                    <p className="text-2xl font-bold">{stats.totalConsumption.toLocaleString()}</p>
                    <span className="text-xs text-green-500 flex items-center mt-1">
                        +12% from last week
                    </span>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Peak Usage</h3>
                    <p className="text-2xl font-bold">{stats.peakUsage.toLocaleString()}</p>
                    <span className="text-xs text-muted-foreground mt-1">
                        Highest recorded value
                    </span>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Efficiency Score</h3>
                    <p className="text-2xl font-bold">{stats.efficiency}%</p>
                    <span className="text-xs text-green-500 flex items-center mt-1">
                        +2% improvement
                    </span>
                </div>
            </div>

            <AnalyticsCharts data={chartData} />
        </div>
    );
};

export default Analytics;
