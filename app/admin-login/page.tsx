"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const response = await fetch("http://127.0.0.1:8000/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            if (!response.ok) {
                throw new Error("Invalid email or password");
            }

            const data = await response.json();

            localStorage.setItem("admin_token", data.access_token);
            localStorage.setItem("admin_email", data.admin.email);

            router.push("/admin/access_logs");
        } catch (err: any) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center bg-black text-white">
            <form
                onSubmit={handleLogin}
                className="w-full max-w-md bg-gray-900 border border-slate-800 rounded-2xl p-8 shadow-xl"
            >
                <h1 className="text-2xl font-bold mb-2">Admin Login</h1>
                <p className="text-slate-400 mb-6">
                    Sign in to access the administration panel.
                </p>

                {error && (
                    <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500 text-red-300 p-3">
                        {error}
                    </div>
                )}

                <label className="block mb-2 text-sm text-slate-300">
                    Email
                </label>
                <input
                    type="email"
                    className="w-full mb-4 px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-blue-500"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label className="block mb-2 text-sm text-slate-300">
                    Password
                </label>
                <input
                    type="password"
                    className="w-full mb-6 px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 outline-none focus:border-blue-500"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-60 font-semibold"
                >
                    {loading ? "Signing in..." : "Login"}
                </button>
            </form>
        </main>
    );
}