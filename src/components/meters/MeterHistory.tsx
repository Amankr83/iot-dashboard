import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Calendar, Image as ImageIcon } from 'lucide-react';
import type { Meter, ReadingHistory } from '../../types';
import { useIoT } from '../../context/IoTContext';
import { format } from 'date-fns';

interface MeterHistoryProps {
    meter: Meter;
    onClose: () => void;
}

const MeterHistory = ({ meter, onClose }: MeterHistoryProps) => {
    const { verifyReading } = useIoT();
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const history = meter.history || [];
    const sortedHistory = [...history].sort((a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return (
        <>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-card border border-border w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                >
                    <div className="flex items-center justify-between p-6 border-b border-border">
                        <div>
                            <h2 className="text-xl font-semibold">Reading History</h2>
                            <p className="text-sm text-muted-foreground">{meter.name}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6">
                        {sortedHistory.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p>No history available for the last 24 hours.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {sortedHistory.map((item) => (
                                    <div
                                        key={item.id}
                                        className="bg-muted/30 border border-border rounded-lg p-4 flex items-start gap-4 transition-colors hover:bg-muted/50"
                                    >
                                        <div
                                            className="relative w-24 h-24 bg-black/5 rounded-md overflow-hidden flex-shrink-0 cursor-pointer group"
                                            onClick={() => item.imageUrl && setSelectedImage(item.imageUrl)}
                                        >
                                            {item.imageUrl ? (
                                                <>
                                                    <img
                                                        src={item.imageUrl}
                                                        alt="Meter Reading"
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                                        <ImageIcon className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                                    <ImageIcon size={24} />
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-2xl font-bold font-mono">
                                                        {item.value}
                                                    </span>
                                                    <span className="text-sm text-muted-foreground">
                                                        {item.unit}
                                                    </span>
                                                </div>
                                                <span className="text-xs text-muted-foreground">
                                                    {format(new Date(item.timestamp), 'MMM d, h:mm a')}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4 text-sm">
                                                    {item.confidence && (
                                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.confidence > 80 ? 'bg-green-500/10 text-green-500' :
                                                                item.confidence > 50 ? 'bg-yellow-500/10 text-yellow-500' :
                                                                    'bg-red-500/10 text-red-500'
                                                            }`}>
                                                            {item.confidence.toFixed(1)}% Confidence
                                                        </span>
                                                    )}
                                                </div>

                                                {item.verified ? (
                                                    <div className="flex items-center gap-1.5 text-green-500 text-sm font-medium">
                                                        <CheckCircle size={16} />
                                                        Verified
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => verifyReading(meter.id, item.id)}
                                                        className="flex items-center gap-1.5 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                                                    >
                                                        <CheckCircle size={16} />
                                                        Verify Reading
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>

            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4 cursor-pointer"
                        onClick={() => setSelectedImage(null)}
                    >
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute top-4 right-4 text-white/70 hover:text-white p-2"
                        >
                            <X size={32} />
                        </button>
                        <img
                            src={selectedImage}
                            alt="Full size reading"
                            className="max-w-full max-h-full object-contain rounded-lg"
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default MeterHistory;
