import React from 'react';
import { useIoT } from '../../context/IoTContext';
import { Brain, AlertTriangle, CheckCircle, X } from 'lucide-react';

const AnomalyWidget = () => {
    const { anomalies, dismissAnomaly } = useIoT();

    if (anomalies.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 p-6">
                <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-8 h-8 text-purple-400 animate-pulse" />
                    <span className="text-lg font-semibold text-white">AI Active</span>
                </div>
                <p className="text-sm font-medium text-center">Monitoring System...</p>
                <p className="text-xs opacity-70 text-center mt-1">No anomalies detected in real-time stream.</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-purple-400" />
                    <h3 className="font-semibold text-white">AI Insights</h3>
                </div>
                <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full border border-purple-500/30">
                    {anomalies.length} Detected
                </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {anomalies.map((anomaly) => (
                    <div
                        key={anomaly.id}
                        className={`relative p-3 rounded-lg border backdrop-blur-sm transition-all hover:scale-[1.02] ${anomaly.severity === 'high'
                            ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20'
                            : 'bg-yellow-500/10 border-yellow-500/30 hover:bg-yellow-500/20'
                            }`}
                    >
                        <button
                            onClick={() => dismissAnomaly(anomaly.id)}
                            className="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-start gap-3">
                            <div className={`mt-1 p-1.5 rounded-full ${anomaly.severity === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                <AlertTriangle className="w-4 h-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-white flex items-center gap-2">
                                    {anomaly.meterName}
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-gray-300 border border-white/10">
                                        {Math.round(anomaly.confidence * 100)}% Confidence
                                    </span>
                                </h4>
                                <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                                    {anomaly.description}
                                </p>
                                <div className="mt-2 flex items-center gap-2 text-[10px] text-gray-400">
                                    <span>{new Date(anomaly.timestamp).toLocaleTimeString()}</span>
                                    <span>•</span>
                                    <span className="uppercase tracking-wider">{anomaly.type}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnomalyWidget;
