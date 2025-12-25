'use server'

import { createClient } from "@/lib/supabase/server";
import { generateDispatchManifestExcel } from "@/lib/manifests/generate";

export async function createDispatchBatch(shipmentIds: string[]) {
    const supabase = await createClient();

    // 1. Fetch data for manifest
    const { data: shipments } = await supabase
        .from('shipments')
        .select('*, order:orders(*)')
        .in('id', shipmentIds);

    if (!shipments || shipments.length === 0) return { success: false, message: "No shipments found" };

    // 2. Generate Excel
    // Map to flat structure
    const manifestData = shipments.map(s => ({
        Tracking: s.tracking_code,
        Status: s.status,
        Customer: s.order.customer_name,
        Phone: s.order.phone,
        Wilaya: s.order.wilaya,
        COD: s.order.cod_amount,
        Date: new Date().toISOString()
    }));

    const buffer = generateDispatchManifestExcel(manifestData);

    // 3. Upload (Stub - skipping real storage for MVP speed, using base64 or imaginary URL)
    // const { data: upload } = await supabase.storage.from('manifests').upload(\`dispatch_\${Date.now()}.xlsx\`, buffer);
    // const url = upload?.path ...
    const mockUrl = "#"; // Replace with real URL

    // 4. Create Batch Record
    const { data: batch, error } = await supabase
        .from('dispatch_batches')
        .insert({
            manifest_url: mockUrl,
            carrier: 'YALIDINE'
        })
        .select()
        .single();

    if (error) return { success: false, message: error.message };

    // 5. Update Shipments
    await supabase.from('shipments').update({
        status: 'HANDED_OVER',
        normalized_status: 'HANDED_OVER',
        dispatch_batch_id: batch.id
    }).in('id', shipmentIds);

    return { success: true, batchId: batch.id };
}
