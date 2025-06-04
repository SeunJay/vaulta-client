interface JwtPayload {
    user_id?: string;
    email?: string;
    exp: number;
    // add other claims as needed
}

export const getLocalStorageItem = (key: string): string | null => {
    if (typeof window !== "undefined") {
        return localStorage.getItem(key);
    }
    return null;
};

export const decodeToken = (token: string): JwtPayload | null => {
    try {
        return JSON.parse(atob(token.split(".")[1]));
    } catch {
        return null;
    }
};

export const isTokenValid = (token: string): boolean => {
    const decoded = decodeToken(token);
    if (!decoded || !decoded.exp) return false;
    return Date.now() < decoded.exp * 1000;
};
