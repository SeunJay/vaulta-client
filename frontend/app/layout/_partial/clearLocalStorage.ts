export const clearLocalStorage = () => {
    const theme = localStorage.getItem("theme"); // ✅ save theme first

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("isAuthenticated");

    const persistRoot = localStorage.getItem("persist:root");
    if (persistRoot) {
        console.log('Clearing persisted state from localStorage');
        const parsed = JSON.parse(persistRoot);

        // Remove only auth-related persisted state
        delete parsed.auth;
        delete parsed.dashboard;
        delete parsed.fx;
        delete parsed.kyb;
        delete parsed.settings;
        delete parsed.swap;

        // Keep all other slices intact
        localStorage.setItem("persist:root", JSON.stringify(parsed));
    }

    if (theme) {
        localStorage.setItem("theme", theme); // ✅ restore theme
    }
};
