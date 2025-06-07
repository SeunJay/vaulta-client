"use client";

import { getLocalStorageItem } from "@/lib/auth";
import { createContext, useContext, useEffect, useState } from "react";

interface AuthContextProps {
    isAuthenticated: boolean;
    token: string | null;
    updateAuthStatus: (status: boolean) => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setToken] = useState<string | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
        const stored = getLocalStorageItem("isAuthenticated");
        return stored === "true";
    });

    const updateAuthStatus = (status: boolean) => {
        setIsAuthenticated(status);
        localStorage.setItem("isAuthenticated", String(status));
    };

    useEffect(() => {
        const storedToken = getLocalStorageItem("accessToken");
        if (storedToken) {
            setToken(storedToken);
            updateAuthStatus(true);
        } else {
            updateAuthStatus(false);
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
