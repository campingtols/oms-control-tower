import { YalidineCenter, YalidineCommune, YalidineHistory, YalidineParcel, YalidineWilaya } from "./types";

const API_BASE = "https://api.yalidine.com/v1";

export class YalidineClient {
    private apiId: string;
    private apiToken: string;

    constructor() {
        this.apiId = process.env.YALIDINE_API_ID || "";
        this.apiToken = process.env.YALIDINE_API_TOKEN || "";

        if (!this.apiId || !this.apiToken) {
            console.error("Yalidine API credentials missing");
        }
    }

    private getHeaders() {
        return {
            "X-API-ID": this.apiId,
            "X-API-TOKEN": this.apiToken,
            "Content-Type": "application/json"
        };
    }

    private async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
        const res = await fetch(API_BASE + endpoint, {
            ...options,
            headers: { ...this.getHeaders(), ...options.headers },
        });

        if (!res.ok) {
            throw new Error("Yalidine API Error: " + res.status + " " + res.statusText);
        }

        const data = await res.json();
        return data as T;
    }

    // --- PARCELS ---

    async getParcels(trackings: string[]) {
        const trackingStr = trackings.join(',');
        return this.fetch<any>("/parcels?tracking_ids=" + trackingStr);
    }

    // --- HISTORIES ---

    async getHistories(trackings: string[]): Promise<Record<string, YalidineHistory[]>> {
        const trackingStr = trackings.join(',');
        const data = await this.fetch<any>("/histories?tracking_ids=" + trackingStr);
        return data;
    }

    // --- LOCATIONS ---

    async getCenters(): Promise<YalidineCenter[]> {
        return this.fetch<YalidineCenter[]>("/centers");
    }

    async getWilayas(): Promise<YalidineWilaya[]> {
        return this.fetch<YalidineWilaya[]>("/wilayas");
    }

    async getCommunes(wilayaId?: number): Promise<YalidineCommune[]> {
        const url = wilayaId ? "/communes?wilaya_id=" + wilayaId : "/communes";
        return this.fetch<YalidineCommune[]>(url);
    }
}
