'use client'

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function PrintQueue() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const supabase = createClient();

    // Load orders that need printing
    const load = async () => {
        setLoading(true);
        // Join shipments? Or assume shipments are created when label is created?
        // Start with picking pending orders
        const { data } = await supabase
            .from('shipments')
            .select('*, order:orders(*)')
            .eq('status', 'CREATED')
            .limit(50);

        setOrders(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handlePrint = async (id: string, url: string | null) => {
        // 1. Open URL
        if (url) window.open(url, '_blank');
        else alert("No Label URL");

        // 2. Mark as PRINTED
        await supabase.from('shipments').update({ status: 'PRINTED', normalized_status: 'PRINTED' }).eq('id', id);

        // 3. Refresh
        load();
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Print Queue</h1>

            {loading ? <div>Loading...</div> : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm uppercase">
                            <tr>
                                <th className="p-4">Reference</th>
                                <th className="p-4">Customer</th>
                                <th className="p-4">Product</th>
                                <th className="p-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {orders.map((shipment) => (
                                <tr key={shipment.id} className="hover:bg-gray-50">
                                    <td className="p-4 font-mono">{shipment.tracking_code}</td>
                                    <td className="p-4">{shipment.order.customer_name}</td>
                                    <td className="p-4">
                                        {shipment.order.sku} <span className="text-gray-400">x{shipment.order.qty}</span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button
                                            onClick={() => handlePrint(shipment.id, shipment.label_url)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                                        >
                                            Print Label
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && (
                                <tr><td colSpan={4} className="p-8 text-center text-gray-500">No labels to print.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
