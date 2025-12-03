import React from 'react';
import { QrCode, Shield, Key, Smartphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SecuritySettings = () => {
    const { user } = useAuth();

    return (
        <div className="space-y-8">
            {/* QR Code Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                    <QrCode className="w-5 h-5" />
                    Login QR Code
                </h3>
                <div className="bg-card border border-border rounded-xl p-6 flex flex-col md:flex-row items-center gap-8">
                    <div className="bg-white p-4 rounded-lg">
                        {/* Mock QR Code */}
                        <div className="w-32 h-32 bg-gray-900 pattern-dots" />
                    </div>
                    <div className="flex-1 space-y-2 text-center md:text-left">
                        <p className="font-medium">Your Personal Login Code</p>
                        <p className="text-sm text-muted-foreground">
                            Use this QR code to quickly log in to the dashboard from mobile devices or kiosks.
                            Keep this code private.
                        </p>
                        <div className="pt-2">
                            <code className="bg-muted px-3 py-1 rounded text-xs font-mono select-all">
                                {user?.qrCode || 'No QR Code Generated'}
                            </code>
                        </div>
                        <button className="text-primary text-sm hover:underline mt-2 block">
                            Regenerate Code
                        </button>
                    </div>
                </div>
            </div>

            {/* 2FA Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Two-Factor Authentication
                </h3>
                <div className="bg-card border border-border rounded-xl p-6">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="font-medium">Authenticator App</p>
                            <p className="text-sm text-muted-foreground">
                                Use an app like Google Authenticator or Authy
                            </p>
                        </div>
                        <button className="bg-muted text-foreground px-4 py-2 rounded-lg hover:bg-muted/80 transition-colors">
                            Setup
                        </button>
                    </div>
                </div>
            </div>

            {/* Password Change */}
            <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                    <Key className="w-5 h-5" />
                    Change Password
                </h3>
                <div className="grid gap-4 max-w-xl">
                    <input
                        type="password"
                        placeholder="Current Password"
                        className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                    <input
                        type="password"
                        placeholder="New Password"
                        className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                    <input
                        type="password"
                        placeholder="Confirm New Password"
                        className="w-full bg-background border border-border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                    <div>
                        <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors">
                            Update Password
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SecuritySettings;
