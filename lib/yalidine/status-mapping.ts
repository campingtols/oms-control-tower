export type NormalizedStatus =
    | 'CREATED' | 'PRINTED' | 'PICKED' | 'PACKED' | 'HANDED_OVER'
    | 'IN_TRANSIT' | 'AT_CENTER' | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'DELIVERY_FAILED' | 'STOPDESK' | 'WAITING_CUSTOMER'
    | 'RETURNING' | 'RETURNED_TO_SELLER'
    | 'RETURN_RECEIVED_OK' | 'RETURN_RECEIVED_DAMAGED';

export const RAW_STATUS_MAP: Record<string, NormalizedStatus> = {
    // Positive / Active
    "En préparation": "CREATED",
    "Expédié": "IN_TRANSIT",
    "Reçu à Wilaya": "AT_CENTER",
    "Sorti en livraison": "OUT_FOR_DELIVERY",
    "Livré": "DELIVERED",
    "Encaissé": "DELIVERED",
    "Vers Wilaya": "IN_TRANSIT",

    // Stopdesk / Waiting
    "Au bureau": "STOPDESK",
    "En attente du client": "STOPDESK", // Can also be WAITING_CUSTOMER

    // Exceptions
    "Echoué": "DELIVERY_FAILED",
    "Tentative échouée": "DELIVERY_FAILED",
    "Refusé": "DELIVERY_FAILED",
    "Annulé": "RETURNING",
    "Retour vers vendeur": "RETURNING",
    "Retourné au vendeur": "RETURNED_TO_SELLER",

    // Internal
    "Archivé": "RETURNED_TO_SELLER", // Or Delivered, depends on context
};

export const REASON_MAP: Record<string, string> = {
    "Client absent": "UNREACHABLE",
    "Client injoignable": "UNREACHABLE",
    "Adresse erronée": "ADDRESS_ISSUE",
    "Refus de commande": "REFUSED",
    "Manque d'argent": "NO_CASH",
    "Reporté": "POSTPONED",
    "Endommagé": "DAMAGED",
};

export function normalizeYalidineStatus(rawValidation: string, rawReason?: string): NormalizedStatus {
    // Basic normalization
    // Yalidine statuses are messy strings sometimes.
    const status = RAW_STATUS_MAP[rawValidation] || 'IN_TRANSIT'; // Default risky? No, better default to generic transit or check text

    return status as NormalizedStatus;
}
