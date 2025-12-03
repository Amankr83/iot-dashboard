import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface AnalyticsChartsProps {
    data: any[];
}

const AnalyticsCharts = ({ data }: AnalyticsChartsProps) => {
    const { theme } = useTheme();

    const chartStyle = {
        backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
        borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
        color: theme === 'dark' ? '#f3f4f6' : '#111827'
    };

    // Calculate cost data
    // Use pre-calculated cost data
    const costData = data.map(d => ({
        name: d.name,
        electricity: d.electricity_cost || 0,
        water: d.water_cost || 0,
        gas: d.gas_cost || 0
    }));

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Consumption Bar Chart */}
            <div className="bg-card border border-border rounded-xl p-5 h-[400px] flex flex-col">
                <h3 className="font-semibold text-lg mb-6">Weekly Consumption</h3>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} vertical={false} />
                            <XAxis dataKey="name" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                            <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                            <Tooltip contentStyle={chartStyle} />
                            <Legend />
                            <Bar dataKey="electricity" fill="#3b82f6" name="Electricity (kWh)" />
                            <Bar dataKey="water" fill="#10b981" name="Water (L)" />
                            <Bar dataKey="gas" fill="#f59e0b" name="Gas (m³)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Cost Analysis Stacked Bar Chart */}
            <div className="bg-card border border-border rounded-xl p-5 h-[400px] flex flex-col">
                <h3 className="font-semibold text-lg mb-6">Cost Analysis ($)</h3>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={costData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} vertical={false} />
                            <XAxis dataKey="name" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                            <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                            <Tooltip contentStyle={chartStyle} formatter={(value: number) => `$${value.toFixed(2)}`} />
                            <Legend />
                            <Bar dataKey="electricity" stackId="a" fill="#3b82f6" name="Electricity" />
                            <Bar dataKey="water" stackId="a" fill="#10b981" name="Water" />
                            <Bar dataKey="gas" stackId="a" fill="#f59e0b" name="Gas" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Efficiency Trends Line Chart */}
            <div className="bg-card border border-border rounded-xl p-5 h-[400px] flex flex-col lg:col-span-2">
                <h3 className="font-semibold text-lg mb-6">Efficiency Trends (%)</h3>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} vertical={false} />
                            <XAxis dataKey="name" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                            <YAxis domain={[0, 100]} stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                            <Tooltip contentStyle={chartStyle} />
                            <Legend />
                            <Line type="monotone" dataKey="efficiency" stroke="#8b5cf6" strokeWidth={3} name="Efficiency Score" dot={{ r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsCharts;
