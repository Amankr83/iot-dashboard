import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mic, MicOff, Command, Volume2 } from 'lucide-react';
import { useIoT } from '../../context/IoTContext';

// --- Type Definitions ---
interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onstart: () => void;
    onend: () => void;
}

interface SpeechRecognitionEvent {
    results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
    length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    isFinal: boolean;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message: string;
}

declare global {
    interface Window {
        SpeechRecognition: { new(): SpeechRecognition };
        webkitSpeechRecognition: { new(): SpeechRecognition };
    }
}

// --- Intent Definition ---
type IntentType =
    | 'NAVIGATE'
    | 'QUERY_STATUS'
    | 'QUERY_COUNT'
    | 'ACTION_ADD_METER'
    | 'ACTION_DISMISS_ALERTS'
    | 'SYSTEM_STOP'
    | 'GREETING'
    | 'UNKNOWN';

interface Intent {
    type: IntentType;
    payload?: any;
}

const VoiceAssistant = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [feedback, setFeedback] = useState('');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

    // Debounce state
    const [lastProcessed, setLastProcessed] = useState<string>('');
    const [lastProcessedTime, setLastProcessedTime] = useState<number>(0);

    const navigate = useNavigate();
    const location = useLocation();
    const { meters, alerts, anomalies, addMeter, dismissAnomaly, acknowledgeAlert } = useIoT();

    // --- Text-to-Speech ---
    const speak = useCallback((text: string) => {
        if (!window.speechSynthesis) return;

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    }, []);

    // --- NLU Engine ---
    const analyzeIntent = (command: string): Intent => {
        const lower = command.toLowerCase().trim();
        console.log('Analyzing Intent for:', lower);

        // 1. Navigation
        if (lower.includes('dashboard') || lower.includes('home') || lower.includes('main')) return { type: 'NAVIGATE', payload: '/' };
        if (lower.includes('analytics') || lower.includes('chart') || lower.includes('graph')) return { type: 'NAVIGATE', payload: '/analytics' };
        if (lower.includes('settings') || lower.includes('profile') || lower.includes('config')) return { type: 'NAVIGATE', payload: '/settings' };
        if (lower.includes('meter') || lower.includes('list') || lower.includes('devices')) return { type: 'NAVIGATE', payload: '/meters' };

        // 2. Queries
        if (lower.includes('how many') || lower.includes('count')) {
            if (lower.includes('meter') || lower.includes('device')) return { type: 'QUERY_COUNT', payload: 'meters' };
            if (lower.includes('alert') || lower.includes('warning') || lower.includes('error')) return { type: 'QUERY_COUNT', payload: 'alerts' };
            if (lower.includes('anomaly') || lower.includes('anomalies') || lower.includes('problem')) return { type: 'QUERY_COUNT', payload: 'anomalies' };
        }

        if (lower.includes('status') || lower.includes('overview') || lower.includes('health') || lower.includes('everything ok')) return { type: 'QUERY_STATUS' };

        // Direct status queries
        if (lower.includes('alert') || lower.includes('warning')) return { type: 'QUERY_COUNT', payload: 'alerts' };
        if (lower.includes('anomaly') || lower.includes('anomalies')) return { type: 'QUERY_COUNT', payload: 'anomalies' };

        // 3. Actions
        if (lower.includes('add') || lower.includes('create') || lower.includes('new')) {
            if (lower.includes('gas')) return { type: 'ACTION_ADD_METER', payload: 'gas' };
            if (lower.includes('water')) return { type: 'ACTION_ADD_METER', payload: 'water' };
            if (lower.includes('electric') || lower.includes('power')) return { type: 'ACTION_ADD_METER', payload: 'electricity' };
            if (lower.includes('meter')) return { type: 'ACTION_ADD_METER', payload: 'electricity' }; // Default to electricity
        }

        if ((lower.includes('dismiss') || lower.includes('clear') || lower.includes('acknowledge')) &&
            (lower.includes('alert') || lower.includes('all') || lower.includes('notification'))) {
            return { type: 'ACTION_DISMISS_ALERTS' };
        }

        // 4. System
        if (lower.includes('stop') || lower.includes('cancel') || lower.includes('quiet') || lower.includes('shut up')) return { type: 'SYSTEM_STOP' };

        // 5. Greetings
        if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) return { type: 'GREETING' };

        return { type: 'UNKNOWN' };
    };

    // --- Command Processor ---
    const processCommand = useCallback(async (command: string) => {
        if (!command) return;

        // Debounce: Prevent processing the same command twice within 2 seconds
        const now = Date.now();
        if (command === lastProcessed && (now - lastProcessedTime) < 2000) {
            return;
        }

        setLastProcessed(command);
        setLastProcessedTime(now);

        console.log('Processing:', command);
        const intent = analyzeIntent(command);

        // Stop listening while processing/speaking to avoid loops
        if (recognition) recognition.stop();
        setIsListening(false);

        switch (intent.type) {
            case 'NAVIGATE':
                navigate(intent.payload);
                setFeedback(`Navigating to ${intent.payload === '/' ? 'Dashboard' : intent.payload.replace('/', '')}...`);
                speak(`Opening ${intent.payload === '/' ? 'Dashboard' : intent.payload.replace('/', '')}`);
                break;

            case 'QUERY_COUNT':
                if (intent.payload === 'meters') {
                    const count = meters.length;
                    const text = `You have ${count} active meters.`;
                    setFeedback(text);
                    speak(text);
                } else if (intent.payload === 'alerts') {
                    const count = alerts.length;
                    const text = count === 0 ? "You have no active alerts." : `You have ${count} active alerts.`;
                    setFeedback(text);
                    speak(text);
                } else if (intent.payload === 'anomalies') {
                    const count = anomalies.length;
                    const text = count === 0 ? "No anomalies detected." : `Warning, I found ${count} anomalies.`;
                    setFeedback(text);
                    speak(text);
                }
                break;

            case 'QUERY_STATUS':
                const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
                const statusText = criticalAlerts > 0
                    ? `System status is critical. You have ${criticalAlerts} critical alerts.`
                    : "System status is normal. All meters are online.";
                setFeedback(statusText);
                speak(statusText);
                break;

            case 'ACTION_ADD_METER':
                const type = intent.payload;
                // Add a mock meter
                await addMeter({
                    name: `New ${type} Meter`,
                    type: type,
                    location: 'Voice Added',
                    unit: type === 'gas' ? 'm³' : type === 'water' ? 'L' : 'kWh',
                    value: 0,
                    status: 'active',
                    thresholds: { min: 0, max: 1000 },
                    coordinates: { lat: 40.7128, lng: -74.0060 },
                    group: 'Default',
                    region: 'Default'
                });
                const addText = `I've added a new ${type} meter for you.`;
                setFeedback(addText);
                speak(addText);
                navigate('/meters'); // Go to list to show it
                break;

            case 'ACTION_DISMISS_ALERTS':
                alerts.forEach(a => acknowledgeAlert(a.id));
                const dismissText = "All alerts have been acknowledged.";
                setFeedback(dismissText);
                speak(dismissText);
                break;

            case 'SYSTEM_STOP':
                window.speechSynthesis.cancel();
                setFeedback('Stopped.');
                break;

            case 'GREETING':
                const greeting = "Hello! I am your IoT Assistant. How can I help you?";
                setFeedback(greeting);
                speak(greeting);
                break;

            default:
                setFeedback(`Unknown: "${command}"`);
                speak(`I heard "${command}", but I'm not sure what to do with that.`);
                break;
        }

        // Clear feedback
        setTimeout(() => {
            setTranscript('');
            setFeedback('');
        }, 5000);
    }, [navigate, meters, alerts, anomalies, addMeter, acknowledgeAlert, speak, recognition, lastProcessed, lastProcessedTime]);

    // --- Initialization ---
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (SpeechRecognition) {
            const recognitionInstance = new SpeechRecognition();
            recognitionInstance.continuous = false;
            recognitionInstance.interimResults = true;
            recognitionInstance.lang = 'en-US';

            recognitionInstance.onstart = () => {
                console.log('Voice recognition started');
                setFeedback('Listening...');
                setIsListening(true);
            };

            recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
                const current = event.results[event.results.length - 1];
                const transcriptText = current[0].transcript;
                setTranscript(transcriptText);

                // Eager Matching: Check interim results for specific keywords to speed up response
                const lower = transcriptText.toLowerCase().trim();
                const isFinal = current.isFinal;

                if (!isFinal) {
                    // Quick Navigation Checks
                    if (lower.includes('dashboard') || lower.includes('home') ||
                        lower.includes('analytics') || lower.includes('settings') ||
                        lower.includes('stop listening') || lower.includes('cancel')) {

                        // If we match a command eagerly, stop recognition and process
                        if (recognitionInstance) recognitionInstance.stop();
                        processCommand(transcriptText);
                        return;
                    }
                }

                if (isFinal) {
                    processCommand(transcriptText);
                }
            };

            recognitionInstance.onerror = (event: SpeechRecognitionErrorEvent) => {
                console.error('Speech recognition error', event.error);
                setFeedback(`Error: ${event.error}`);
                setIsListening(false);
            };

            recognitionInstance.onend = () => {
                setIsListening(false);
            };

            setRecognition(recognitionInstance);
        } else {
            setFeedback('Voice control not supported.');
        }
    }, [processCommand]);

    const toggleListening = () => {
        if (!recognition) return;

        if (isListening) {
            recognition.stop();
            setIsListening(false);
        } else {
            try {
                recognition.start();
                setIsListening(true);
            } catch (error) {
                console.error("Failed to start recognition:", error);
            }
        }
    };

    // --- Debug / Simulation ---
    const simulateCommand = (cmd: string) => {
        setFeedback(`Simulating: "${cmd}"`);
        processCommand(cmd);
    };

    if (!recognition) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
            {/* Feedback Popup */}
            {(transcript || feedback || isSpeaking) && (
                <div className="bg-black/90 backdrop-blur-md text-white px-4 py-3 rounded-lg shadow-2xl border border-white/10 mb-2 animate-in fade-in slide-in-from-bottom-2 max-w-sm text-right">
                    <p className="text-sm font-medium flex items-center justify-end gap-2">
                        {transcript || feedback}
                        {isSpeaking && <Volume2 className="w-4 h-4 animate-pulse text-blue-400" />}
                        {isListening && <Mic className="w-4 h-4 animate-pulse text-red-400" />}
                    </p>
                </div>
            )}

            {/* Simulation / Debug Menu (Visible on hover or when not listening) */}
            <div className="group relative">
                <div className="absolute bottom-full right-0 mb-4 hidden group-hover:flex flex-col gap-2 bg-black/90 p-3 rounded-xl border border-white/10 backdrop-blur-md w-48">
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-1">Test Commands</p>
                    <button onClick={() => simulateCommand("Go to Dashboard")} className="text-xs text-left hover:text-blue-400 py-1">Navigate: Dashboard</button>
                    <button onClick={() => simulateCommand("Show me the analytics")} className="text-xs text-left hover:text-blue-400 py-1">Navigate: Analytics</button>
                    <button onClick={() => simulateCommand("What is the system status?")} className="text-xs text-left hover:text-blue-400 py-1">Query: Status</button>
                    <button onClick={() => simulateCommand("How many alerts?")} className="text-xs text-left hover:text-blue-400 py-1">Query: Alerts</button>
                    <button onClick={() => simulateCommand("Add a gas meter")} className="text-xs text-left hover:text-blue-400 py-1">Action: Add Meter</button>
                    <button onClick={() => simulateCommand("Dismiss all alerts")} className="text-xs text-left hover:text-blue-400 py-1">Action: Dismiss Alerts</button>
                </div>

                {/* Floating Action Button */}
                <button
                    onClick={toggleListening}
                    className={`p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 ${isListening
                            ? 'bg-red-500 hover:bg-red-600 animate-pulse ring-4 ring-red-500/30'
                            : isSpeaking
                                ? 'bg-blue-500 hover:bg-blue-600 ring-4 ring-blue-500/30'
                                : 'bg-primary hover:bg-primary/90'
                        }`}
                    title={isListening ? "Stop Listening" : "Voice Control (Hover for Tests)"}
                >
                    {isListening ? (
                        <MicOff className="w-6 h-6 text-white" />
                    ) : (
                        <Mic className="w-6 h-6 text-white" />
                    )}
                </button>
            </div>
        </div>
    );
};

export default VoiceAssistant;
