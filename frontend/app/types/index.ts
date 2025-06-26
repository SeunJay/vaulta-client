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

export type RTKMutationTrigger<Arg, Result> = (arg: Arg) => Promise<{
    data: Result;
    error?: unknown;
    meta?: unknown;
}> & {
    unwrap: () => Promise<Result>;
};
