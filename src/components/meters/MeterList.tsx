import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, Trash2, MoreVertical, AlertTriangle } from 'lucide-react';
import { useIoT } from '../../context/IoTContext';
import type { Meter } from '../../types';
import { cn } from '../../lib/utils';
import MeterForm from './MeterForm';

const MeterList = () => {
    const { meters, deleteMeter, isLoading } = useIoT();
    const [editingMeter, setEditingMeter] = useState<Meter | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    const handleEdit = (meter: Meter) => {
        setEditingMeter(meter);
        setIsFormOpen(true);
    };

    const handleDelete = (id: string) => {
        if (deleteConfirm === id) {
            deleteMeter(id);
            setDeleteConfirm(null);
        } else {
            setDeleteConfirm(id);
            setTimeout(() => setDeleteConfirm(null), 3000);
        }
    };

    return (
        <>
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                            <tr>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Type</th>
                                <th className="px-6 py-4">Location</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Value</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            <AnimatePresence>
                                {meters.map((meter) => (
                                    <motion.tr
                                        key={meter.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="group hover:bg-muted/30 transition-colors"
                                    >
                                        <td className="px-6 py-4 font-medium">{meter.name}</td>
                                        <td className="px-6 py-4 capitalize">
                                            <span className={cn(
                                                "px-2 py-1 rounded-full text-xs font-medium",
                                                meter.type === 'electricity' ? "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" :
                                                    meter.type === 'water' ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                                                        meter.type === 'gas' ? "bg-orange-500/10 text-orange-600 dark:text-orange-400" :
                                                            "bg-red-500/10 text-red-600 dark:text-red-400"
                                            )}>
                                                {meter.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">{meter.location}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className={cn("w-2 h-2 rounded-full",
                                                    meter.status === 'active' ? "bg-green-500" :
                                                        meter.status === 'warning' ? "bg-yellow-500" :
                                                            meter.status === 'critical' ? "bg-red-500" : "bg-gray-500"
                                                )} />
                                                <span className="capitalize">{meter.status}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-mono">
                                            {meter.value.toFixed(1)} <span className="text-muted-foreground text-xs">{meter.unit}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(meter)}
                                                    className="p-2 hover:bg-primary/10 hover:text-primary rounded-md transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(meter.id)}
                                                    className={cn(
                                                        "p-2 rounded-md transition-all flex items-center gap-2",
                                                        deleteConfirm === meter.id
                                                            ? "bg-destructive text-destructive-foreground w-auto px-3"
                                                            : "hover:bg-destructive/10 hover:text-destructive"
                                                    )}
                                                >
                                                    {deleteConfirm === meter.id ? (
                                                        <>
                                                            <AlertTriangle size={16} />
                                                            Confirm
                                                        </>
                                                    ) : (
                                                        <Trash2 size={16} />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
                {isLoading ? (
                    <div className="p-8 space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center justify-between animate-pulse">
                                <div className="h-4 bg-muted rounded w-1/4"></div>
                                <div className="h-4 bg-muted rounded w-1/6"></div>
                                <div className="h-4 bg-muted rounded w-1/6"></div>
                                <div className="h-4 bg-muted rounded w-1/6"></div>
                            </div>
                        ))}
                    </div>
                ) : meters.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                        No meters found. Add one to get started.
                    </div>
                ) : null}
            </div>

            <AnimatePresence>
                {isFormOpen && (
                    <MeterForm
                        meter={editingMeter || undefined}
                        onClose={() => {
                            setIsFormOpen(false);
                            setEditingMeter(null);
                        }}
                    />
                )}
            </AnimatePresence>
        </>
    );
};

export default MeterList;
