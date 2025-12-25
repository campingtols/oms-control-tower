export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Control Tower Overview</h1>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <KPICard title="To Print" value="0" />
                <KPICard title="To Pack" value="0" />
                <KPICard title="Ready to Dispatch" value="0" />
                <KPICard title="Delivery Issues" value="0" alert />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
                <div className="text-gray-500 text-center py-8">
                    No recent activity.
                </div>
            </div>
        </div>
    );
}

function KPICard({ title, value, alert }: { title: string; value: string; alert?: boolean }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</h3>
            <div className={`mt-2 text-3xl font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>
                {value}
            </div>
        </div>
    )
}
