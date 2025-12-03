import React, { useState, useEffect } from 'react';
import { Bell, Mail, Smartphone, AlertTriangle } from 'lucide-react';

interface NotificationPreference {
    id: string;
    label: string;
    description: string;
    enabled: boolean;
}

const NotificationSettings = () => {
    const [preferences, setPreferences] = useState<NotificationPreference[]>([
        {
            id: 'email_alerts',
            label: 'Email Alerts',
            description: 'Receive critical alerts via email',
            enabled: true
        },
        {
            id: 'push_notifications',
            label: 'Push Notifications',
            description: 'Receive real-time updates on your device',
            enabled: true
        },
        {
            id: 'daily_digest',
            label: 'Daily Digest',
            description: 'Get a daily summary of meter usage',
            enabled: false
        },
        {
            id: 'maintenance_updates',
            label: 'Maintenance Updates',
            description: 'Notify when meters need maintenance',
            enabled: true
        }
    ]);

    useEffect(() => {
        const saved = localStorage.getItem('notification_preferences');
        if (saved) {
            setPreferences(JSON.parse(saved));
        }
    }, []);

    const togglePreference = (id: string) => {
        const newPreferences = preferences.map(p =>
            p.id === id ? { ...p, enabled: !p.enabled } : p
        );
        setPreferences(newPreferences);
        localStorage.setItem('notification_preferences', JSON.stringify(newPreferences));
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Bell size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-medium">Notification Preferences</h3>
                    <p className="text-sm text-muted-foreground">Manage how you receive alerts and updates</p>
                </div>
            </div>

            <div className="space-y-4">
                {preferences.map((pref) => (
                    <div key={pref.id} className="flex items-start justify-between p-4 border border-border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                        <div className="flex gap-3">
                            <div className="mt-1 text-muted-foreground">
                                {pref.id.includes('email') && <Mail size={18} />}
                                {pref.id.includes('push') && <Smartphone size={18} />}
                                {pref.id.includes('maintenance') && <AlertTriangle size={18} />}
                                {pref.id.includes('digest') && <Bell size={18} />}
                            </div>
                            <div>
                                <p className="font-medium">{pref.label}</p>
                                <p className="text-sm text-muted-foreground">{pref.description}</p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={pref.enabled}
                                onChange={() => togglePreference(pref.id)}
                            />
                            <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NotificationSettings;
