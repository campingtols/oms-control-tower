export default function ReturnsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Returns Intake</h1>
            <div className="bg-white p-8 rounded-xl border border-gray-200 text-center">
                <h2 className="text-lg font-semibold mb-2">Scan Returned Parcel</h2>
                <p className="text-gray-500 mb-6">Scan tracking label to process return.</p>
                <input
                    type="text"
                    placeholder="Scan Tracking..."
                    className="p-4 border border-gray-300 rounded-lg w-full max-w-md mx-auto block"
                    disabled
                />
                <p className="mt-4 text-sm text-gray-400">(Logic implemented in backend, waiting for integration)</p>
            </div>
        </div>
    );
}
