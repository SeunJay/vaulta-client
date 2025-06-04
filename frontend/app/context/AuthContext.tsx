"use client";

import { getLocalStorageItem, isTokenValid } from "@/lib/auth";
import { createContext, useContext, useEffect, useState } from "react";

interface AuthContextProps {
    isAuthenticated: boolean;
    token: string | null;
    updateAuthStatus: (status: boolean) => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setToken] = useState<string | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const updateAuthStatus = (status: boolean) => setIsAuthenticated(status);

    useEffect(() => {
        const storedToken = getLocalStorageItem("accessToken");
        if (storedToken) {
            setToken(storedToken);
            setIsAuthenticated(true);
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{ isAuthenticated, token, updateAuthStatus }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within AuthProvider");
    return context;
};
