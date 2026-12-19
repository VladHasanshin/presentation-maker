import { PresentationSchema, type Presentation } from "@/schemas/presentation.js";
import { getToken } from "./token.js";
import { readError, type ApiError } from './errors.js';

const API_BASE = 'http://localhost:3000/api';

interface PresentationRow {
    id: string;
    name: string;
    data: string;
}

function authHeaders(json = false): Record<string, string> {
    const token = getToken();

    if (!token) {
        const error: ApiError = { status: 401, message: 'Необходима авторизация' };
        throw error;
    }

    const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`
    };

    if (json) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
}

function rowToPresentation(row: PresentationRow): Presentation {
    const data = JSON.parse(row.data);

    const result = PresentationSchema.safeParse({
        ...data,
        id: row.id,
        name: row.name
    })

    if (!result.success) throw new Error(`Некорректные данные презентации: ${result.error.issues[0]?.message}`);

    return result.data;
}

async function getPresentations(): Promise<Presentation[]> {
    const res = await fetch(`${API_BASE}/presentations`, {
        headers: authHeaders()
    })

    if (!res.ok) throw await readError(res);

    const rows: PresentationRow[] = await res.json();
    return rows.map(rowToPresentation);
}

async function getPresentation(id: string): Promise<Presentation> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        headers: authHeaders()
    })

    if (!res.ok) throw await readError(res);

    const row: PresentationRow = await res.json();
    return rowToPresentation(row);
}

async function savePresentation(presentation: Presentation): Promise<Presentation> {
    const body = JSON.stringify({
        name: presentation.name,
        data: JSON.stringify(presentation)
    });

    const putRes = await fetch(`${API_BASE}/presentations/${presentation.id}`, {
        method: 'PUT',
        headers: authHeaders(true),
        body
    });

    if (putRes.ok) {
        const row: PresentationRow = await putRes.json();
        return rowToPresentation(row);
    }

    if (putRes.status !== 404) throw await readError(putRes);

    const postRes = await fetch(`${API_BASE}/presentations`, {
        method: 'POST',
        headers: authHeaders(true),
        body
    });

    if (!postRes.ok) throw await readError(postRes);

    const row: PresentationRow = await postRes.json();
    return rowToPresentation(row);
}

async function deletePresentation(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
    })

    if (!res.ok) throw await readError(res);
}

export {
    getPresentation,
    getPresentations,
    savePresentation,
    deletePresentation
}
