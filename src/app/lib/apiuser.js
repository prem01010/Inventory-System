// apiuser.js
export async function getUsers() {
    const res = await fetch("/api/users", {
        headers: {
            "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
    });
    if (!res.ok) throw new Error("Failed to fetch users");
    return res.json();
}

export async function createUser(user) {
    const res = await fetch("/api/users", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}` // ✅
        },
        body: JSON.stringify(user),
    });
    if (!res.ok) throw new Error("Failed to create user");
    return res.json();
}

export async function updateUser(id, user) {
    const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}` // ✅
        },
        body: JSON.stringify(user),
    });
    if (!res.ok) throw new Error("Failed to update user");
    return res.json();
}

export async function deleteUser(id) {
    const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${localStorage.getItem("token")}` // ✅
        },
    });
    if (!res.ok) throw new Error("Failed to delete user");
    return res.json();
}
