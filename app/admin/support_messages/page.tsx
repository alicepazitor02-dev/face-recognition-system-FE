"use client";

import { useEffect, useState } from "react";

type SupportMessage = {
  id: number;
  category: string;
  message: string | null;
  created_at: string;
};

export default function SupportMessagesPage() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/admin/support-messages/");

      if (!response.ok) {
        console.error(await response.text());
        throw new Error("Could not load support messages");
      }

      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatCategory = (category: string) => {
    return category.replaceAll("-", " ");
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Support Messages</h1>
      <p className="text-slate-400 mb-8">
        View support requests submitted by users.
      </p>

      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            No support messages found.
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-zinc-900 border-b border-zinc-800">
              <tr>
                <th className="text-left p-4">ID</th>
                <th className="text-left p-4">Category</th>
                <th className="text-left p-4">Message</th>
                <th className="text-left p-4">Created At</th>
              </tr>
            </thead>

            <tbody>
              {messages.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-zinc-800 hover:bg-zinc-900/50"
                >
                  <td className="p-4">{item.id}</td>

                  <td className="p-4 capitalize">
                    {formatCategory(item.category)}
                  </td>

                  <td className="p-4 text-slate-300">
                    {item.message || "-"}
                  </td>

                  <td className="p-4 text-slate-400">
                    {new Date(item.created_at).toLocaleString()}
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