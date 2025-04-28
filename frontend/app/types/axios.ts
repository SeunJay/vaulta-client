import { AxiosRequestConfig } from "axios";

export interface RetryAxiosRequestConfig extends AxiosRequestConfig {
    _retry?: boolean;
}
