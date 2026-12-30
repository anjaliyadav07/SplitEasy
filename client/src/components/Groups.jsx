
import { useEffect, useState } from "react";
import {
  getGroups,
  createGroup,
  deleteGroup,
} from "../api/api";

function Groups({ onSelectGroup }) {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState("");
  const [members, setMembers] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchGroups = async () => {
    try {
      const response = await getGroups();
      setGroups(response.data);
    } catch (err) {
      setError("Unable to load groups.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError("");

    const memberList = members
      .split(",")
      .map((member) => member.trim())
      .filter(Boolean);

    if (memberList.length < 2 || memberList.length > 6) {
      setError("Enter between 2 and 6 member names.");
      return;
    }

    try {
      await createGroup({
        name,
        members: memberList,
      });

      setName("");
      setMembers("");
      fetchGroups();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not create group."
      );
    }
  };

  const handleDeleteGroup = async (id) => {
    if (!window.confirm("Are you sure you want to delete this group?")) {
      return;
    }

    try {
      await deleteGroup(id);
      setGroups((previous) =>
        previous.filter((group) => group._id !== id)
      );
    } catch (err) {
      setError("Could not delete group.");
    }
  };

  if (loading) {
    return <p className="text-gray-400">Loading groups...</p>;
  }

  return (
    <div className="mt-12 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">
        Your Groups
      </h2>

      <form
        onSubmit={handleCreateGroup}
        className="bg-[#151515] border border-gray-800 rounded-xl p-6 mb-8 space-y-4"
      >
        <h3 className="text-xl font-semibold">
          Create a New Group
        </h3>

        <input
          type="text"
          placeholder="Group name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full bg-[#222] border border-gray-700 rounded-lg p-3 text-white"
        />

        <input
          type="text"
          placeholder="Member names (e.g. Aman, Riya, Karan)"
          value={members}
          onChange={(e) => setMembers(e.target.value)}
          required
          className="w-full bg-[#222] border border-gray-700 rounded-lg p-3 text-white"
        />

        <p className="text-gray-500 text-sm">
          Enter 2–6 members, separated by commas.
        </p>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        <button
          type="submit"
          className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-6 py-3 rounded-lg"
        >
          Create Group
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {groups.map((group) => (
          <div
            key={group._id}
            className="bg-[#151515] border border-gray-800 rounded-xl p-5"
          >
            <h3 className="text-xl font-semibold">
              {group.name}
            </h3>

            <p className="text-gray-400 text-sm mt-3">
              {group.members.join(", ")}
            </p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => onSelectGroup(group)}
                className="flex-1 bg-emerald-500 text-black font-semibold py-2 rounded-lg"
              >
                Open Group
              </button>

              <button
                onClick={() => handleDeleteGroup(group._id)}
                className="bg-red-500/20 text-red-400 px-3 rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && (
        <p className="text-gray-500 text-center py-8">
          No groups yet. Create your first group!
        </p>
      )}
    </div>
  );
}

export default Groups;
