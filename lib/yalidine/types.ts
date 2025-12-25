export interface YalidineParcel {
    tracking: string;
    firstname: string;
    lastname: string;
    phone: string;
    address: string;
    wilaya_id: number;
    commune_id: number;
    stop_desk_id?: number | null;
    is_stopdesk: boolean;
    product_list: string;
    price: number;
    freeshipping: boolean;
    status?: string; // Often null in parcel creation response, but present in "get"
    label_url?: string;
}

export interface YalidineHistory {
    tracking: string;
    status: string; // "En préparation", "Expédié", etc.
    reason?: string; // "Client absent", etc.
    date: string; // "2024-05-01 10:00:00"
    center?: string;
    wilaya_name?: string;
}

export interface YalidineCenter {
    center_id: number;
    name: string;
    address: string;
    phone: string;
    wilaya_id: number;
    commune_id: number;
}

export interface YalidineWilaya {
    id: number;
    name: string;
}

export interface YalidineCommune {
    id: number;
    name: string;
    wilaya_id: number;
    has_stop_desk: boolean;
}
