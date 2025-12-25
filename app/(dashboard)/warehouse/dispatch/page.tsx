'use client'

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { createDispatchBatch } from "@/actions/dispatch";

export default function DispatchPage() {
    const [shipments, setShipments] = useState<any[]>([]);
    const [selected, setSelected] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const supabase = createClient();

    const load = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('shipments')
            .select('*, order:orders(*)')
            .eq('status', 'PACKED'); // ready to dispatch

        setShipments(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const toggleSelect = (id: string) => {
        if (selected.includes(id)) setSelected(selected.filter(x => x !== id));
        else setSelected([...selected, id]);
    };

    const handleDispatch = async () => {
        if (selected.length === 0) return;
        if (!confirm("Confirm handover to carrier?")) return;

        setProcessing(true);
        const res = await createDispatchBatch(selected);
        if (res.success) {
            alert("Batch Created!");
            setSelected([]);
            load();
        } else {
            alert("Error: " + res.message);
        }
        setProcessing(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Dispatch (Handover)</h1>
                <button
                    disabled={selected.length === 0 || processing}
                    onClick={handleDispatch}
                    className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
                >
                    {processing ? "Generating..." : "Create Manifest & Handover"}
                </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm uppercase">
                        <tr>
                            <th className="p-4 w-10">
                                <input type="checkbox"
                                    onChange={(e) => {
                                        if (e.target.checked) setSelected(shipments.map(s => s.id));
                                        else setSelected([]);
                                    }}
                                    checked={shipments.length > 0 && selected.length === shipments.length}
                                />
                            </th>
                            <th className="p-4">Tracking</th>
                            <th className="p-4">Destination</th>
                            <th className="p-4">Packed At</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {shipments.map(s => (
                            <tr key={s.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => toggleSelect(s.id)}>
                                <td className="p-4"><input type="checkbox" checked={selected.includes(s.id)} readOnly /></td>
                                <td className="p-4 font-mono">{s.tracking_code}</td>
                                <td className="p-4">{s.order.wilaya}</td>
                                <td className="p-4 text-gray-400">{new Date(s.updated_at).toLocaleString()}</td>
                            </tr>
                        ))}
                        {shipments.length === 0 && (
                            <tr><td colSpan={4} className="p-8 text-center text-gray-500">No packed shipments ready for dispatch.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
