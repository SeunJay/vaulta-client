import { RetryAxiosRequestConfig } from "@/types/axios";
import { BaseQueryFn, createApi } from "@reduxjs/toolkit/query/react";
import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { toast } from "react-toastify";

// Axios client configuration
export const axiosClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BUSINESS_STG_BASE_API_URL,
    timeout: 10000,
    timeoutErrorMessage: "Request timeout",
});

const frontendBaseUrl =
    process.env.NEXT_PUBLIC_BUSINESS_STG_FRONTEND_BASE_URL || "";

/**
 * Utility to safely get item from localStorage
 */
const getLocalStorageItem = (key: string): string | null => {
    if (typeof window !== "undefined") {
        return localStorage.getItem(key);
    }
    return null;
};

/**
 * Redirects to the frontend base URL and clears localStorage
 */
const redirectToLogin = () => {
    // localStorage.clear();
    // window.location.href = frontendBaseUrl;
};

/**
 * Axios base query function for RTK Query
 */
const axiosBaseQuery =
    (): BaseQueryFn<
        AxiosRequestConfig,
        unknown,
        { status?: number; data?: any }
    > =>
    async ({ url, method, data, params }) => {
        try {
            const accessToken = getLocalStorageItem("accessToken");

            const result = await axiosClient({
                url,
                method,
                data,
                params,
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            return { data: result.data };
        } catch (error) {
            const axiosError = error as AxiosError;
            const originalRequest =
                axiosError.config as RetryAxiosRequestConfig;

            const status = axiosError.response?.status;
            const errorData = axiosError.response?.data;

            const accessToken = getLocalStorageItem("accessToken");
            const refreshToken = getLocalStorageItem("refreshToken");

            // Redirect immediately if access token is missing
            if (!accessToken) {
                redirectToLogin();
                return { error: { status: 401, data: "Unauthorized" } };
            }

            // Handle "access-denied" for non-GET requests
            if (
                originalRequest.method !== "get" &&
                // @ts-ignore
                errorData?.status === "access-denied"
            ) {
                return {
                    error: {
                        status,
                        data: errorData || axiosError.message,
                    },
                };
            }

            // Attempt token retry on 401 (Unauthorized)
            if (status === 401 && window.location.pathname !== "/") {
                try {
                    axiosClient.defaults.headers.common["Authorization"] =
                        `Bearer ${accessToken}`;
                    const retryResult = await axiosClient(originalRequest);
                    return { data: retryResult.data };
                } catch (retryError: any) {
                    const retryStatus = retryError.response?.data?.status;

                    if (retryStatus === "access-denied") {
                        toast.error("Access Denied", {
                            toastId: "access-denied",
                        });
                    } else {
                        redirectToLogin();
                    }

                    return {
                        error: {
                            status: retryError.response?.status,
                            data:
                                retryError.response?.data || retryError.message,
                        },
                    };
                }
            }

            // Fallback error response
            return {
                error: {
                    status,
                    data: errorData || axiosError.message,
                },
            };
        }
    };

// RTK Query API service
export const apiService = createApi({
    baseQuery: axiosBaseQuery(),
    endpoints: () => ({}),
    tagTypes: ["Users", "Wallets"],
});
