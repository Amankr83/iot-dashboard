import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import MeterList from '../components/meters/MeterList';
import MeterForm from '../components/meters/MeterForm';

const Meters = () => {
    const [isAddOpen, setIsAddOpen] = useState(false);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Meter Management</h1>
                    <p className="text-muted-foreground">
                        Configure and monitor your IoT devices
                    </p>
                </div>
                <button
                    onClick={() => setIsAddOpen(true)}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                >
                    <Plus size={18} />
                    <span>Add New Meter</span>
                </button>
            </div>

            <MeterList />

            <AnimatePresence>
                {isAddOpen && (
                    <MeterForm onClose={() => setIsAddOpen(false)} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Meters;
