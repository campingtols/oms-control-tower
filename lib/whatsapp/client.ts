const WHATSAPP_BASE = "https://graph.facebook.com/v19.0";

export class WhatsAppClient {
    private token: string;
    private phoneId: string;

    constructor() {
        this.token = process.env.WHATSAPP_ACCESS_TOKEN || "";
        this.phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
    }

    async sendTemplate(to: string, templateName: string, language: string = "fr", components: any[] = []) {
        const url = WHATSAPP_BASE + "/" + this.phoneId + "/messages";
        const body = {
            messaging_product: "whatsapp",
            to,
            type: "template",
            template: {
                name: templateName,
                language: { code: language },
                components
            }
        };

        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + this.token,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error("WhatsApp API Error: " + JSON.stringify(err));
        }

        return await res.json();
    }
}
