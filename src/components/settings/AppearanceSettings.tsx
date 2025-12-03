import React from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';

const AppearanceSettings = () => {
    const { theme, setTheme } = useTheme();

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Monitor size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-medium">Appearance</h3>
                    <p className="text-sm text-muted-foreground">Customize the look and feel of the dashboard</p>
                </div>
            </div>

            <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Theme</h4>
                <div className="grid grid-cols-3 gap-4">
                    <button
                        onClick={() => setTheme('light')}
                        className={cn(
                            "flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all",
                            theme === 'light'
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 hover:bg-muted"
                        )}
                    >
                        <div className="w-full aspect-video rounded-lg bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                            <Sun className="text-orange-500" size={24} />
                        </div>
                        <span className="font-medium">Light</span>
                    </button>

                    <button
                        onClick={() => setTheme('dark')}
                        className={cn(
                            "flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all",
                            theme === 'dark'
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 hover:bg-muted"
                        )}
                    >
                        <div className="w-full aspect-video rounded-lg bg-slate-950 border border-slate-800 shadow-sm flex items-center justify-center">
                            <Moon className="text-blue-400" size={24} />
                        </div>
                        <span className="font-medium">Dark</span>
                    </button>

                    <button
                        onClick={() => setTheme('system')}
                        className={cn(
                            "flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all",
                            theme === 'system'
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50 hover:bg-muted"
                        )}
                    >
                        <div className="w-full aspect-video rounded-lg bg-gradient-to-br from-white to-slate-950 border border-gray-200 dark:border-slate-800 shadow-sm flex items-center justify-center">
                            <Monitor className="text-foreground" size={24} />
                        </div>
                        <span className="font-medium">System</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AppearanceSettings;
