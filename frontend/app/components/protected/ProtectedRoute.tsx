// components/ProtectedRoute.tsx
"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useAppDispatch } from "@/redux/hook";
import { updateAuthRedirectPath } from "@/redux/auth/authSlice";

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    const dispatch = useAppDispatch();

    useEffect(() => {
        if (!isAuthenticated) {
            dispatch(updateAuthRedirectPath(pathname));
            router.push("/login");
        }
    }, [isAuthenticated, pathname, router]);

    return <>{children}</>;
};
