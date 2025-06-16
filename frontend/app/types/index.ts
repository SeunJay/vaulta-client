export enum APIStatus {
    Success = "success",
    Failed = "failed",
}

export interface BaseAPIResponse {
    message: string;
    status: APIStatus;
}

export interface GenericObject {
    [key: string]: any;
}
