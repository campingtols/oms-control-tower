import { createClient } from "@/lib/supabase/server";
import { YalidineClient } from "@/lib/yalidine/client";
import { WhatsAppClient } from "@/lib/whatsapp/client";
import { normalizeYalidineStatus, RAW_STATUS_MAP, REASON_MAP } from "@/lib/yalidine/status-mapping";

const STATUS_NOTIFICATIONS: Record<string, string> = {
    'OUT_FOR_DELIVERY': 'shipping_out_for_delivery',
    'STOPDESK': 'shipping_stopdesk_alert',
    'DELIVERY_FAILED': 'shipping_delivery_failed',
    'RETURNING': 'shipping_returning_alert',
    'DELIVERED': 'shipping_delivered_confirmation'
};

export async function syncTracking(trackings: string[]) {
    if (trackings.length === 0) return;

    const supabase = await createClient();
    const yalidine = new YalidineClient();

    // 1. Fetch Histories from Carrier
    // Note: Yalidine API might return object { "TRACK1": [...], "TRACK2": [...] }
    const historiesMap = await yalidine.getHistories(trackings);

    for (const tracking of trackings) {
        const historyList = historiesMap[tracking] || [];
        if (historyList.length === 0) continue;

        // Sort by date desc
        historyList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const latest = historyList[0];

        // Normalize
        const normalized = normalizeYalidineStatus(latest.status, latest.reason);

        // 2. Insert Raw Event (Idempotent via dedupe_key)
        // Dedupe key: tracking + status + date
        const dedupeKey = tracking + "_" + latest.status + "_" + latest.date;

        const { error: eventError } = await supabase.from('carrier_events_raw').insert({
            tracking_code: tracking,
            raw_status: latest.status,
            reason: latest.reason,
            date_status: latest.date,
            center: latest.center,
            dedupe_key: dedupeKey,
            full_payload: latest
        });

        if (eventError && eventError.code !== '23505') { // Ignore unique violation
            console.error("Error inserting event", eventError);
        }

        // 3. Update Shipment if changed
        const { data: shipment } = await supabase
            .from('shipments')
            .select('*')
            .eq('tracking_code', tracking)
            .single();

        if (shipment && shipment.last_carrier_status !== latest.status) {
            // State Transition
            await supabase.from('shipments').update({
                status: normalized, // Or keep internal status separate? using normalized for now
                normalized_status: normalized,
                last_carrier_status: latest.status,
                last_carrier_event_at: latest.date,
                updated_at: new Date().toISOString()
            }).eq('id', shipment.id);

            // 4. Handle Exceptions (Auto-Ticket)
            if (['DELIVERY_FAILED', 'RETURNING', 'RETURNED_TO_SELLER'].includes(normalized)) {
                // Check if ticket exists
                const { data: existingTicket } = await supabase
                    .from('tickets')
                    .select('id')
                    .eq('shipment_id', shipment.id)
                    .single();

                if (!existingTicket) {
                    await supabase.from('tickets').insert({
                        shipment_id: shipment.id,
                        status: 'OPEN',
                        reason: mapReason(latest.reason),
                        notes: "Auto-created from status: " + latest.status
                    });
                }
            }

            // 5. Trigger Notification Job
            const template = STATUS_NOTIFICATIONS[normalized];
            if (template) {
                // Enqueue notification job
                await supabase.from('jobs').insert({
                    type: 'SEND_NOTIFICATION',
                    payload: {
                        shipment_id: shipment.id,
                        template: template,
                        tracking: tracking
                    },
                    status: 'PENDING',
                    run_at: new Date().toISOString() // Immediate
                });
            }
        }
    }
}

export async function sendNotification(payload: any) {
    const supabase = await createClient();
    const whatsapp = new WhatsAppClient();

    const { shipment_id, template } = payload;

    // 1. Fetch Shipment & Order
    const { data: shipment } = await supabase
        .from('shipments')
        .select('*, order:orders(*)')
        .eq('id', shipment_id)
        .single();

    if (!shipment) throw new Error("Shipment not found");

    // 2. Anti-Spam Check
    const { data: logs } = await supabase
        .from('notification_log') // Ensure this table exists in schema! (Added in list but maybe missed in SQL?)
        .select('*')
        .eq('shipment_id', shipment_id)
        .eq('template_name', template)
        .gt('created_at', new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()); // 12h cooldown

    if (logs && logs.length > 0) {
        console.log("Skipping notification (Anti-spam)");
        return;
    }

    // 3. Send
    // Prepare variables based on template
    // Assuming simple templates for now
    const components = [
        {
            type: "body",
            parameters: [
                { type: "text", text: shipment.order.customer_name }, // {{1}}
                { type: "text", text: shipment.tracking_code },       // {{2}}
                { type: "text", text: shipment.order.wilaya }         // {{3}}
            ]
        }
    ];

    await whatsapp.sendTemplate(shipment.order.phone, template, "fr", components);

    // 4. Log
    await supabase.from('notification_log').insert({
        shipment_id: shipment_id,
        template_name: template,
        status: 'SENT',
        sent_to: shipment.order.phone
    });
}

function mapReason(raw?: string): string {
    if (!raw) return 'OTHER';
    return REASON_MAP[raw] || 'OTHER';
}
