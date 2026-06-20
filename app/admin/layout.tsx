"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("admin_token");

        if (!token) {
            router.replace("/admin-login");
            return;
        }

        setCheckingAuth(false);
    }, [router]);

    if (checkingAuth) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                Checking admin session...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white flex">
            <aside className="w-64 bg-zinc-950 border-r border-zinc-800 p-6">
                <h1 className="text-xl font-bold mb-8">Admin Panel</h1>

                <nav className="space-y-2">
                    <button
                        onClick={() => router.push("/admin/access_logs")}
                        className="block w-full text-left px-4 py-3 rounded-lg hover:bg-zinc-900"
                    >
                        Access Logs
                    </button>

                    <button
                        onClick={() => router.push("/admin/create_user")}
                        className="block w-full text-left px-4 py-3 rounded-lg hover:bg-zinc-900"
                    >
                        Create User
                    </button>

                     <button
                        onClick={() => router.push("/admin/manage_users")}
                       className="block w-full text-left px-4 py-3 rounded-lg hover:bg-zinc-900"
                    >
                        Manage Users
                    </button>
                    <button
                        onClick={() => router.push("/admin/support_messages")}
                        className="block w-full text-left px-4 py-3 rounded-lg hover:bg-zinc-900">
                        Support Requests
                    </button>

                </nav>

                <button
                    onClick={() => {
                        localStorage.removeItem("admin_token");
                        localStorage.removeItem("admin_email");
                        router.replace("/admin-login");
                    }}
                    className="mt-10 w-full px-4 py-3 rounded-lg bg-red-600 hover:bg-red-700"
                >
                    Logout
                </button>
            </aside>

            <main className="flex-1 p-8">
                {children}
            </main>
        </div>
    );
}