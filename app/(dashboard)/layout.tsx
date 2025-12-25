import Link from "next/link";
import { Package, Truck, Barcode, Home, Settings, AlertCircle, FileText } from "lucide-react";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-800">Control Tower</h1>
                </div>
                <nav className="flex-1 p-4 space-y-1">
                    <NavItem href="/" icon={<Home size={20} />} label="Dashboard" />
                    <NavItem href="/warehouse/print" icon={<Package size={20} />} label="Print Queue" />
                    <NavItem href="/warehouse/pack" icon={<Barcode size={20} />} label="Packing Station" />
                    <NavItem href="/warehouse/dispatch" icon={<Truck size={20} />} label="Dispatch" />
                    <NavItem href="/warehouse/returns" icon={<AlertCircle size={20} />} label="Returns" />
                    <NavItem href="/tickets" icon={<FileText size={20} />} label="Tickets" />
                    <NavItem href="/settings" icon={<Settings size={20} />} label="Settings" />
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <header className="bg-white border-b border-gray-200 p-4 flex justify-between items-center md:hidden">
                    <span className="font-bold">Control Tower</span>
                    {/* Mobile menu trigger would go here */}
                </header>
                <div className="p-4 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}

function NavItem({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 px-3 py-2 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
        >
            {icon}
            <span>{label}</span>
        </Link>
    );
}
