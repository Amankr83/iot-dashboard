import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Activity,
    Settings,
    LogOut,
    Menu,
    X,
    Zap,
    User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

const Sidebar = () => {
    const [isOpen, setIsOpen] = useState(true);
    const { logout, user } = useAuth();

    const toggleSidebar = () => setIsOpen(!isOpen);

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Zap, label: 'Meters', path: '/meters' },
        { icon: Activity, label: 'Analytics', path: '/analytics' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <motion.div
            className={cn(
                "h-screen flex flex-col transition-all duration-300 ease-in-out z-50",
                "bg-card/80 backdrop-blur-md border-r border-white/10 shadow-2xl",
                isOpen ? "w-64" : "w-20"
            )}
            initial={false}
            animate={{ width: isOpen ? 256 : 80 }}
        >
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-white/10">
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2 font-bold text-xl text-primary"
                        >
                            <div className="bg-primary/20 p-1.5 rounded-lg">
                                <Zap className="w-5 h-5 text-primary" />
                            </div>
                            <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">IoT Monitor</span>
                        </motion.div>
                    )}
                </AnimatePresence>
                <button
                    onClick={toggleSidebar}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground hover:text-foreground"
                >
                    {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-3 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => cn(
                            "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden",
                            isActive
                                ? "bg-primary/10 text-primary shadow-inner"
                                : "hover:bg-white/5 text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute inset-0 bg-primary/10 rounded-xl"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}
                                <item.icon size={22} className="min-w-[22px] relative z-10" />
                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.span
                                            initial={{ opacity: 0, width: 0 }}
                                            animate={{ opacity: 1, width: 'auto' }}
                                            exit={{ opacity: 0, width: 0 }}
                                            className="whitespace-nowrap overflow-hidden relative z-10 font-medium"
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                                {!isOpen && (
                                    <div className="absolute left-16 bg-popover text-popover-foreground px-3 py-1.5 rounded-md shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap border border-border/50 backdrop-blur-sm">
                                        {item.label}
                                    </div>
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* User Profile & Logout */}
            <div className="p-4 border-t border-white/10 bg-black/5">
                <div className={cn("flex items-center gap-3", isOpen ? "justify-start" : "justify-center")}>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white shadow-lg">
                        <User size={20} />
                    </div>
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: 'auto' }}
                                exit={{ opacity: 0, width: 0 }}
                                className="flex-1 overflow-hidden"
                            >
                                <p className="font-semibold text-sm truncate">{user?.username || 'User'}</p>
                                <p className="text-xs text-muted-foreground truncate capitalize">{user?.role || 'Viewer'}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    {isOpen && (
                        <button
                            onClick={logout}
                            className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-lg transition-colors"
                            title="Logout"
                        >
                            <LogOut size={18} />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default Sidebar;
