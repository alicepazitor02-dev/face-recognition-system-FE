"use client";

import { useEffect, useState } from "react";

type Floor = {
  id: number;
  floor_number: number;
  floor_name: string;
};

type Permission = Floor;

type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  user_type: string;
  department: string | null;
  access_start_date: string;
  access_end_date: string | null;
  is_active: number;
  permissions: Permission[];
};

export default function ManageUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedFloorIds, setSelectedFloorIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchFloors();
  }, []);

  const fetchUsers = async () => {
    const response = await fetch("http://127.0.0.1:8000/admin/users/");

    if (!response.ok) {
      throw new Error("Could not load users");
    }

    const data = await response.json();
    setUsers(data);
    setLoading(false);
  };

  const fetchFloors = async () => {
    const response = await fetch("http://127.0.0.1:8000/admin/users/floors/");

    if (!response.ok) {
      console.error(await response.text());
      throw new Error("Could not load floors");
    }

    const data = await response.json();
    setFloors(data);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setSelectedFloorIds(user.permissions.map((permission) => permission.id));
  };

  const updateEditingUser = (field: keyof User, value: any) => {
    if (!editingUser) return;

    setEditingUser({
      ...editingUser,
      [field]: value,
    });
  };

  const toggleFloor = (floorId: number) => {
    setSelectedFloorIds((current) =>
      current.includes(floorId)
        ? current.filter((id) => id !== floorId)
        : [...current, floorId]
    );
  };

  const saveUser = async () => {
    if (!editingUser) return;

    setSaving(true);

    try {
      const userResponse = await fetch(
        `http://127.0.0.1:8000/admin/users/${editingUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            first_name: editingUser.first_name,
            last_name: editingUser.last_name,
            email: editingUser.email || null,
            phone: editingUser.phone || null,
            user_type: editingUser.user_type,
            department: editingUser.department || null,
            access_start_date: editingUser.access_start_date,
            access_end_date: editingUser.access_end_date || null,
            is_active: editingUser.is_active,
          }),
        }
      );

      if (!userResponse.ok) {
        console.error(await userResponse.text());
        throw new Error("Could not update user");
      }

      const permissionsResponse = await fetch(
        `http://127.0.0.1:8000/admin/users/${editingUser.id}/permissions`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            floor_ids: selectedFloorIds,
          }),
        }
      );

      if (!permissionsResponse.ok) {
        console.error(await permissionsResponse.text());
        throw new Error("Could not update permissions");
      }

      await fetchUsers();
      setEditingUser(null);
    } catch (error) {
      console.error(error);
      alert("Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Manage Users</h1>
      <p className="text-slate-400 mb-8">
        View, update user data and modify floor permissions.
      </p>

      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading users...</div>
        ) : (
          <table className="w-full">
            <thead className="bg-zinc-900 border-b border-zinc-800">
              <tr>
                <th className="text-left p-4">ID</th>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Email</th>
                <th className="text-left p-4">Type</th>
                <th className="text-left p-4">Active</th>
                <th className="text-left p-4">Floors</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-zinc-800 hover:bg-zinc-900/50"
                >
                  <td className="p-4">{user.id}</td>
                  <td className="p-4">
                    {user.first_name} {user.last_name}
                  </td>
                  <td className="p-4">{user.email ?? "-"}</td>
                  <td className="p-4">{user.user_type}</td>
                  <td className="p-4">{user.is_active ? "Yes" : "No"}</td>
                  <td className="p-4">
                    {user.permissions?.length
                      ? user.permissions
                          .map((permission) => permission.floor_number)
                          .join(", ")
                      : "-"}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => openEditModal(user)}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-6">
          <div className="w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6">
              Edit User #{editingUser.id}
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <input
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.first_name}
                onChange={(e) =>
                  updateEditingUser("first_name", e.target.value)
                }
                placeholder="First name"
              />

              <input
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.last_name}
                onChange={(e) => updateEditingUser("last_name", e.target.value)}
                placeholder="Last name"
              />

              <input
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.email ?? ""}
                onChange={(e) => updateEditingUser("email", e.target.value)}
                placeholder="Email"
              />

              <input
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.phone ?? ""}
                onChange={(e) => updateEditingUser("phone", e.target.value)}
                placeholder="Phone"
              />

              <input
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.user_type}
                onChange={(e) => updateEditingUser("user_type", e.target.value)}
                placeholder="User type"
              />

              <input
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.department ?? ""}
                onChange={(e) =>
                  updateEditingUser("department", e.target.value)
                }
                placeholder="Department"
              />

              <input
                type="date"
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.access_start_date}
                onChange={(e) =>
                  updateEditingUser("access_start_date", e.target.value)
                }
              />

              <input
                type="date"
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.access_end_date ?? ""}
                onChange={(e) =>
                  updateEditingUser("access_end_date", e.target.value || null)
                }
              />

              <select
                className="bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                value={editingUser.is_active}
                onChange={(e) =>
                  updateEditingUser("is_active", Number(e.target.value))
                }
              >
                <option value={1}>Active</option>
                <option value={0}>Inactive</option>
              </select>
            </div>

            <div className="mt-6">
              <p className="text-slate-300 font-semibold mb-3">
                Floor permissions
              </p>

              <div className="grid grid-cols-2 gap-3">
                {floors.map((floor) => (
                  <label
                    key={floor.id}
                    className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-lg p-3"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFloorIds.includes(floor.id)}
                      onChange={() => toggleFloor(floor.id)}
                    />

                    <span>
                      Floor {floor.floor_number} — {floor.floor_name}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={() => setEditingUser(null)}
                className="px-5 py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700"
              >
                Cancel
              </button>

              <button
                onClick={saveUser}
                disabled={saving}
                className="px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}