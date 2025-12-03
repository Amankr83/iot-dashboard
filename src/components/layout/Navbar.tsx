import React from 'react';
import { Bell, Moon, Sun, Search } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useIoT } from '../../context/IoTContext';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const { theme, setTheme } = useTheme();
    const { alerts, isConnected } = useIoT();

    const unreadAlerts = alerts.filter(a => !a.acknowledged).length;

    return (
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center justify-between sticky top-0 z-40">
            {/* Search Bar */}
            <div className="flex items-center gap-2 bg-muted/50 px-3 py-2 rounded-full w-64 border border-transparent focus-within:border-primary/50 transition-all">
                <Search size={18} className="text-muted-foreground" />
                <input
                    type="text"
                    placeholder="Search meters..."
                    className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted-foreground"
                />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
                {/* Connection Status */}
                <div className="flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full bg-muted/50">
                    <div className={cn("w-2 h-2 rounded-full animate-pulse", isConnected ? "bg-green-500" : "bg-red-500")} />
                    {isConnected ? 'Connected' : 'Offline'}
                </div>

                {/* Theme Toggle */}
                <button
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="p-2 rounded-full hover:bg-muted transition-colors relative"
                >
                    <AnimatePresence mode="wait">
                        {theme === 'dark' ? (
                            <motion.div
                                key="moon"
                                initial={{ rotate: -90, opacity: 0 }}
                                animate={{ rotate: 0, opacity: 1 }}
                                exit={{ rotate: 90, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Moon size={20} />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="sun"
                                initial={{ rotate: 90, opacity: 0 }}
                                animate={{ rotate: 0, opacity: 1 }}
                                exit={{ rotate: -90, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <Sun size={20} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </button>

                {/* Notifications */}
                <button className="p-2 rounded-full hover:bg-muted transition-colors relative group">
                    <Bell size={20} />
                    {unreadAlerts > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center rounded-full animate-bounce">
                            {unreadAlerts}
                        </span>
                    )}
                </button>
            </div>
        </header>
    );
};

export default Navbar;
