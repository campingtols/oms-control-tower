'use server'

import { createClient } from "@/lib/supabase/server";

export interface PackResult {
    success: boolean;
    message?: string;
    nextStep?: 'SCAN_SKU' | 'COMPLETE';
    shipment?: any;
}

export async function processScan(input: string, currentStep: 'TRACKING' | 'SKU', context?: any): Promise<PackResult> {
    const supabase = await createClient();

    if (currentStep === 'TRACKING') {
        // Find shipment by tracking
        const { data: shipment, error } = await supabase
            .from('shipments')
            .select('*, order:orders(*)')
            .eq('tracking_code', input)
            .single();

        if (error || !shipment) {
            return { success: false, message: "Tracking not found." };
        }

        if (shipment.status === 'PACKED') {
            return { success: false, message: "Already packed!" };
        }

        // Return details and expect SKU scan
        return {
            success: true,
            nextStep: 'SCAN_SKU',
            shipment
        };
    }

    if (currentStep === 'SKU') {
        // Validation logic
        // Check if input matches order SKU
        // context.expectedSku should be passed or re-fetched.
        // For simplicity, assuming we only need to verify correctness.

        // In real app, re-fetch or trust client context (secured).
        // Let's re-fetch for security (if context had ID).
        if (!context?.shipmentId) return { success: false, message: "Session lost." };

        const { data: shipment } = await supabase
            .from('shipments')
            .select('*, order:orders(*)')
            .eq('id', context.shipmentId)
            .single();

        if (!shipment) return { success: false, message: "Shipment not found." };

        const expectedSku = shipment.order.sku;
        // Check fuzzy or exact
        if (!input.includes(expectedSku)) { // Simple check
            return { success: false, message: "Wrong Item! Expected: " + expectedSku };
        }

        // Logic to update status
        await supabase.from('shipments').update({
            status: 'PACKED',
            normalized_status: 'PACKED',
            pack_batch_id: null // Assign to open batch?
        }).eq('id', shipment.id);

        // Update inventory?
        await supabase.from('inventory_movements').insert({
            sku: expectedSku,
            qty_change: -1,
            type: 'STOCK_OUT',
            reference_id: shipment.id,
            description: "Packed order " + shipment.order.external_id
        });

        return { success: true, nextStep: 'COMPLETE', message: "Packed Successfully!" };
    }

    return { success: false, message: "Invalid step" };
}
