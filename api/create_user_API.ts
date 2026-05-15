
export type EnrollementPayload = {
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
    userType: string;
    department: string;
    access_start: string;
    access_end: string | null;
    access_levels: number[];
    images: string[]; // Base64 encoded images

}

export const createUser = async (payload: EnrollementPayload) => {
    const response = await fetch("http://127.0.0.1:8000/admin/create_user", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
});

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Enrollment failed: ${error}`);
    }

    return await response.json();
};