'use client';

import { createContext, useContext, useState } from 'react';

const ServicesContext = createContext();

export function ServicesProvider({ children }) {
    const [servicesVersion, setServicesVersion] = useState("v1");

    return (
        <ServicesContext.Provider value={{ servicesVersion, setServicesVersion }}>
            {children}
        </ServicesContext.Provider>
    );
}

export function useServices() {
    const context = useContext(ServicesContext);
    if (!context) {
        throw new Error('useServices must be used within ServicesProvider');
    }
    return context;
}