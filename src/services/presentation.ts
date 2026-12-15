import { PresentationSchema, type Presentation } from "@/schemas/presentation.js";
import { getToken } from "./auth.js";

const API_BASE = 'http://localhost:3000/api';

interface PresentationRow {
    id: string;
    name: string;
    data: string;
    updated_at?: string;
}

function authHeaders(json = false): Record<string, string> {
    const token = getToken();

    if (!token) throw new Error('Необходима авторизация');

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
        name: row.name,
        updatedAt: row.updated_at
    })

    if (!result.success) throw new Error(`Некорректные данные презентации: ${result.error.issues[0]?.message}`);

    return result.data;
}

async function readError(res: Response): Promise<string> {
    try {
        const body = await res.json();
        return body?.error ?? `Ошибка запроса: ${res.status}`;
    } catch {
        return `Ошибка запроса: ${res.status}`;
    }
}

async function getPresentations(): Promise<Presentation[]> {
    const res = await fetch(`${API_BASE}/presentations`, {
        headers: authHeaders()
    })

    if (!res.ok) throw new Error(await readError(res));

    const rows: PresentationRow[] = await res.json();
    return rows.map(rowToPresentation);
}

async function getPresentation(id: string): Promise<Presentation> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        headers: authHeaders()
    })

    if (!res.ok) throw new Error(await readError(res));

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

    if (putRes.ok) return rowToPresentation(await putRes.json());

    if (putRes.status !== 404) throw new Error(await readError(putRes));

    const postRes = await fetch(`${API_BASE}/presentations`, {
        method: 'POST',
        headers: authHeaders(true),
        body
    });

    if (!postRes.ok) throw new Error(await readError(postRes));

    return rowToPresentation(await postRes.json());
}

async function deletePresentation(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
    })

    if (!res.ok) throw new Error(await readError(res))
}

export {
    getPresentation,
    getPresentations,
    savePresentation,
    deletePresentation
}