"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AccessLog = {
    id: number;
    user_id: number | null;
    first_name: string | null;
    last_name: string | null;
    timestamp: string;
    result: string;
    requested_floor: number | null;
    message: string;
};

export default function AccessLogsPage() {
    const router = useRouter();

    const [logs, setLogs] = useState<AccessLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("admin_token");

        if (!token) {
            router.push("/admin/login");
            return;
        }

        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        try {
            const response = await fetch(
                "http://127.0.0.1:8000/admin/logs"
            );

            if (!response.ok) {
                throw new Error("Could not load logs");
            }

            const data = await response.json();

            setLogs(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (result: string) => {
        switch (result) {
            case "access_granted":
                return "text-green-400";

            case "access_denied":
                return "text-red-400";

            case "unknown_user":
                return "text-yellow-400";

            default:
                return "text-slate-300";
        }
    };

    return (
       
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">
                            Access Logs
                        </h1>

                        <p className="text-slate-400 mt-1">
                            Security audit and access monitoring
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            localStorage.removeItem("admin_token");
                            localStorage.removeItem("admin_email");

                            router.push("/admin/login");
                        }}
                        className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition"
                    >
                        Logout
                    </button>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-slate-400">
                            Loading logs...
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-zinc-900 border-b border-zinc-800">
                                <tr>
                                    <th className="text-left p-4">ID</th>
                                    <th className="text-left p-4">User ID</th>
                                    <th className = "text-left p-4">User Name</th>
                                    <th className="text-left p-4">Floor</th>
                                    <th className="text-left p-4">Result</th>
                                    <th className="text-left p-4">Timestamp</th>
                                    <th className="text-left p-4">Message</th>
                                </tr>
                            </thead>

                            <tbody>
                                {logs.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="border-b border-zinc-800 hover:bg-zinc-900/50"
                                    >
                                        <td className="p-4">
                                            {log.id}
                                        </td>

                                        <td className="p-4">
                                            {log.user_id ?? "Unknown"}
                                        </td>

                                        <td className="p-4">
                                            {log.first_name ?? "Unknown"}
                                        </td>

                                         <td className="p-4">
                                            {log.last_name ?? "Unknown"}
                                        </td>

                                        <td className="p-4">
                                            {log.requested_floor ?? "-"}
                                        </td>

                                        <td
                                            className={`p-4 font-semibold ${getStatusColor(log.result)}`}
                                        >
                                            {log.result}
                                        </td>

                                        <td className="p-4 text-slate-300">
                                            {new Date(
                                                log.timestamp
                                            ).toLocaleString()}
                                        </td>

                                        <td className="p-4 text-slate-300">
                                            {log.message}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        
    );
}