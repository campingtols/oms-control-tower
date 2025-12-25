'use client'

import { useState, useRef, useEffect } from "react";
import { processScan, PackResult } from "@/actions/warehouse";
import { cn } from "@/lib/utils";

export default function PackingStation() {
    const [input, setInput] = useState("");
    const [status, setStatus] = useState<"IDLE" | "LOADING" | "ERROR" | "SUCCESS">("IDLE");
    const [message, setMessage] = useState("Ready to scan tracking...");
    const [step, setStep] = useState<'TRACKING' | 'SKU'>('TRACKING');
    const [currentShipment, setCurrentShipment] = useState<any>(null);

    const inputRef = useRef<HTMLInputElement>(null);

    // Auto-focus
    useEffect(() => {
        inputRef.current?.focus();
    }, [status, step]);

    const handleScan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        setStatus("LOADING");
        try {
            const result = await processScan(input, step, { shipmentId: currentShipment?.id });

            if (result.success) {
                setStatus("SUCCESS");
                setMessage(result.message || "OK");

                if (result.nextStep === 'SCAN_SKU') {
                    setStep('SKU');
                    setCurrentShipment(result.shipment);
                    setMessage("Scan Product: " + result.shipment.order.sku);
                } else if (result.nextStep === 'COMPLETE') {
                    setStep('TRACKING');
                    setCurrentShipment(null);
                    // setMessage("Packed! Ready for next.");
                }
            } else {
                setStatus("ERROR");
                setMessage(result.message || "Error");
            }
        } catch (err) {
            setStatus("ERROR");
            setMessage("System Error");
        }

        setInput(""); // Clear input for next scan
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold mb-4">Packing Station</h2>

                <div className={cn(
                    "p-4 rounded-lg text-center text-lg font-medium mb-6 transition-colors",
                    status === 'IDLE' && "bg-gray-100 text-gray-600",
                    status === 'LOADING' && "bg-blue-100 text-blue-700",
                    status === 'SUCCESS' && "bg-green-100 text-green-700",
                    status === 'ERROR' && "bg-red-100 text-red-700",
                )}>
                    {message}
                </div>

                <form onSubmit={handleScan} className="flex gap-4">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={step === 'TRACKING' ? "Scan Tracking Label..." : "Scan Product SKU..."}
                        className="flex-1 p-4 text-xl border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                        autoFocus
                    />
                </form>

                <div className="mt-8 grid grid-cols-2 gap-8">
                    <div className="p-4 border border-dashed border-gray-300 rounded-lg">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase">Current Order</h3>
                        {currentShipment ? (
                            <div className="mt-2 space-y-2">
                                <div className="text-2xl font-bold">{currentShipment.order.sku}</div>
                                <div className="text-gray-600">{currentShipment.order.product_name}</div>
                                <div className="text-sm text-gray-400">Qty: {currentShipment.order.qty}</div>
                            </div>
                        ) : (
                            <div className="mt-2 text-gray-400 italic">Waiting for scan...</div>
                        )}
                    </div>

                    <div className="p-4 border border-dashed border-gray-300 rounded-lg">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase">Customer</h3>
                        {currentShipment ? (
                            <div className="mt-2 space-y-1">
                                <div className="font-medium">{currentShipment.order.customer_name}</div>
                                <div className="text-gray-500">{currentShipment.order.wilaya} / {currentShipment.order.commune}</div>
                            </div>
                        ) : (
                            <div className="mt-2 text-gray-400 italic">Waiting for scan...</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
