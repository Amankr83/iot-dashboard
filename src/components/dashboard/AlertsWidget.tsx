import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info, XCircle, Check } from 'lucide-react';
import { useIoT } from '../../context/IoTContext';
import { cn } from '../../lib/utils';
import { formatDistanceToNow } from 'date-fns';

const AlertsWidget = () => {
    const { alerts, acknowledgeAlert } = useIoT();
    const activeAlerts = alerts.filter(a => !a.acknowledged);

    const getIcon = (severity: string) => {
        switch (severity) {
            case 'critical': return <XCircle className="w-5 h-5 text-red-500" />;
            case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
            case 'info': return <Info className="w-5 h-5 text-blue-500" />;
            default: return <Info className="w-5 h-5" />;
        }
    };

    return (
        <div className="bg-card border border-border rounded-xl p-5 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">System Alerts</h3>
                <span className="bg-destructive/10 text-destructive text-xs font-bold px-2 py-1 rounded-full">
                    {activeAlerts.length} Active
                </span>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                <AnimatePresence mode="popLayout">
                    {activeAlerts.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center justify-center h-full text-muted-foreground py-10"
                        >
                            <CheckCircle className="w-12 h-12 mb-2 opacity-20" />
                            <p>All systems normal</p>
                        </motion.div>
                    ) : (
                        activeAlerts.map((alert) => (
                            <motion.div
                                key={alert.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className={cn(
                                    "p-3 rounded-lg border flex gap-3 items-start group relative overflow-hidden",
                                    alert.severity === 'critical' ? "bg-red-500/5 border-red-500/20" :
                                        alert.severity === 'warning' ? "bg-yellow-500/5 border-yellow-500/20" :
                                            "bg-blue-500/5 border-blue-500/20"
                                )}
                            >
                                <div className="mt-0.5 shrink-0">
                                    {getIcon(alert.severity)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate pr-6">{alert.message}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                                    </p>
                                </div>
                                <button
                                    onClick={() => acknowledgeAlert(alert.id)}
                                    className="absolute right-2 top-2 p-1.5 rounded-full hover:bg-background/50 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all"
                                    title="Acknowledge"
                                >
                                    <Check size={14} />
                                </button>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AlertsWidget;
