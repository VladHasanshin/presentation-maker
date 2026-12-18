import { PresentationSchema, type Presentation } from "@/schemas/presentation.js";
import { getToken } from "./auth.js";

const API_BASE = 'http://localhost:3000/api';

interface PresentationRow {
    id: string;
    name: string;
    data: string;
    version?: number;
}

interface LoadedPresentation {
    presentation: Presentation;
    version: number;
}

class ConflictError extends Error {
    constructor() {
        super('Презентация изменена в другом месте');
        this.name = 'ConflictError';
    }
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
        name: row.name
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

async function getPresentation(id: string): Promise<LoadedPresentation> {
    const res = await fetch(`${API_BASE}/presentations/${id}`, {
        headers: authHeaders()
    })

    if (!res.ok) throw new Error(await readError(res));

    const row: PresentationRow = await res.json();
    return {
        presentation: rowToPresentation(row),
        version: row.version ?? 1
    };
}

async function savePresentation(presentation: Presentation, version: number | null): Promise<LoadedPresentation> {
    const body = JSON.stringify({
        name: presentation.name,
        data: JSON.stringify(presentation),
        version
    });

    if (version !== null) {
        const putRes = await fetch(`${API_BASE}/presentations/${presentation.id}`, {
            method: 'PUT',
            headers: authHeaders(true),
            body
        });

        if (putRes.ok) {
            const row: PresentationRow = await putRes.json();
            return {
                presentation: rowToPresentation(row),
                version: row.version ?? version + 1
            };
        }

        if (putRes.status === 409) throw new ConflictError();
        if (putRes.status !== 404) throw new Error(await readError(putRes));
    }

    const postRes = await fetch(`${API_BASE}/presentations`, {
        method: 'POST',
        headers: authHeaders(true),
        body
    });

    if (!postRes.ok) throw new Error(await readError(postRes));

    const row: PresentationRow = await postRes.json();
    return {
        presentation: rowToPresentation(row),
        version: row.version ?? 1
    };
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
    deletePresentation,
    ConflictError
}
export type { LoadedPresentation };