import React from "react";

interface CancelledScreenProps {
  user: { name?: string };
  onDone: () => void;
}

export default function CancelledScreen({ user, onDone }: CancelledScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <h1 className="text-3xl font-bold mb-4">Request Cancelled</h1>

      <p className="text-lg text-gray-300 mb-6">
        {user?.name ? `${user.name}, your request has been cancelled.` : "Your request has been cancelled."}
      </p>

      <p className="text-md text-gray-400 mb-10">
        You can start again at any time.
      </p>

      <button
        onClick={onDone}
        className="px-6 py-3 bg-primary text-white rounded-lg text-lg"
      >
        Done
      </button>
    </div>
  );
}
