import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useIoT } from '../../context/IoTContext';
import { useTheme } from '../../context/ThemeContext';
import { format } from 'date-fns';

const RealTimeChart = () => {
    const { meters } = useIoT();
    const { theme } = useTheme();
    const [data, setData] = useState<any[]>([]);

    // Simulate historical data generation based on current meter values
    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const newPoint: any = {
                time: format(now, 'HH:mm:ss'),
            };

            meters.forEach(meter => {
                newPoint[meter.id] = meter.value;
            });

            setData(prev => {
                const newData = [...prev, newPoint];
                if (newData.length > 20) return newData.slice(newData.length - 20);
                return newData;
            });
        }, 2000); // Update chart every 2 seconds

        return () => clearInterval(interval);
    }, [meters]);

    const electricityMeter = meters.find(m => m.type === 'electricity');
    const waterMeter = meters.find(m => m.type === 'water');

    return (
        <div className="bg-card border border-border rounded-xl p-5 h-[400px] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="font-semibold text-lg">Real-time Consumption</h3>
                    <p className="text-sm text-muted-foreground">Live monitoring of active meters</p>
                </div>
                <div className="flex gap-2">
                    {meters.map((meter, index) => (
                        <div key={meter.id} className="flex items-center gap-2 text-xs">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: index === 0 ? '#3b82f6' : index === 1 ? '#f59e0b' : '#10b981' }}
                            />
                            <span className="text-muted-foreground">{meter.name}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="color0" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="color1" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="color2" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} vertical={false} />
                        <XAxis
                            dataKey="time"
                            stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                                borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                                borderRadius: '0.5rem',
                                color: theme === 'dark' ? '#f3f4f6' : '#111827'
                            }}
                        />
                        {meters.map((meter, index) => (
                            <Area
                                key={meter.id}
                                type="monotone"
                                dataKey={meter.id}
                                stroke={index === 0 ? '#3b82f6' : index === 1 ? '#f59e0b' : '#10b981'}
                                fillOpacity={1}
                                fill={`url(#color${index})`}
                                strokeWidth={2}
                                isAnimationActive={false}
                            />
                        ))}
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default RealTimeChart;
