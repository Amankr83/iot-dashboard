import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Droplets, Flame, Thermometer, ArrowUp, ArrowDown, Activity, History } from 'lucide-react';
import type { Meter } from '../../types';
import { cn } from '../../lib/utils';
import MeterHistory from '../meters/MeterHistory';

interface MeterCardProps {
    meter: Meter;
}

const MeterCard = ({ meter }: MeterCardProps) => {
    const [showHistory, setShowHistory] = useState(false);
    const getIcon = () => {
        switch (meter.type) {
            case 'electricity': return <Zap className="w-5 h-5 text-yellow-500" />;
            case 'water': return <Droplets className="w-5 h-5 text-blue-500" />;
            case 'gas': return <Flame className="w-5 h-5 text-orange-500" />;
            case 'temperature': return <Thermometer className="w-5 h-5 text-red-500" />;
            default: return <Activity className="w-5 h-5 text-gray-500" />;
        }
    };

    const getStatusColor = () => {
        switch (meter.status) {
            case 'active': return 'bg-green-500';
            case 'warning': return 'bg-yellow-500';
            case 'critical': return 'bg-red-500';
            case 'offline': return 'bg-gray-500';
            default: return 'bg-gray-500';
        }
    };

    // Calculate percentage of threshold (for progress bar)
    const percentage = Math.min(100, Math.max(0,
        ((meter.value - meter.thresholds.min) / (meter.thresholds.max - meter.thresholds.min)) * 100
    ));

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -5 }}
            className="bg-card/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg hover:shadow-xl hover:bg-card/50 transition-all duration-300 relative overflow-hidden group"
        >
            {/* Status Indicator */}
            <div className={cn("absolute top-0 left-0 w-1 h-full", getStatusColor())} />

            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-lg">
                        {getIcon()}
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-foreground">{meter.name}</h3>
                        <p className="text-xs text-muted-foreground">{meter.location}</p>
                    </div>
                </div>
                <div className={cn("w-2 h-2 rounded-full animate-pulse", getStatusColor())} />
            </div>

            <div className="flex items-end gap-2 mb-2">
                <motion.span
                    key={meter.value}
                    initial={{ opacity: 0.5, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-bold text-foreground"
                >
                    {meter.value.toFixed(1)}
                </motion.span>
                <span className="text-sm text-muted-foreground mb-1">{meter.unit}</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mb-3">
                <motion.div
                    className={cn("h-full rounded-full transition-colors",
                        percentage > 90 ? "bg-red-500" : percentage > 75 ? "bg-yellow-500" : "bg-primary"
                    )}
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            <div className="flex justify-between items-center text-xs text-muted-foreground mt-4 pt-3 border-t border-border">
                <div className="flex gap-3">
                    <span>Min: {meter.thresholds.min}</span>
                    <span>Max: {meter.thresholds.max}</span>
                </div>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setShowHistory(true);
                    }}
                    className="p-1.5 hover:bg-muted rounded-md text-muted-foreground hover:text-foreground transition-colors"
                    title="View History"
                >
                    <History size={16} />
                </button>
            </div>

            <AnimatePresence>
                {showHistory && (
                    <MeterHistory
                        meter={meter}
                        onClose={() => setShowHistory(false)}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default MeterCard;
