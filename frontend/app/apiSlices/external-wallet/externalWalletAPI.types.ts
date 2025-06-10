import { BaseAPIResponse } from "@/types";

export interface CryptoBeneficiaryPayload {
    wallet_name: string;
    wallet_address: string;
    network: string;
    token: string;
    description?: string;
}
