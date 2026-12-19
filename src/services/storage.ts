import { getToken } from './token.js';
import { readError, type ApiError } from './errors.js';

const API_BASE = 'http://localhost:3000/api';
const SERVER_BASE = 'http://localhost:3000';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function clientError(message: string): ApiError {
    return { status: 400, message };
}

async function uploadSlideImage(file: File): Promise<string> {
    if (!ALLOWED_TYPES.includes(file.type)) {
        throw clientError('Разрешённые форматы изображений: JPEG, PNG, WEBP');
    }

    if (file.size > MAX_FILE_SIZE) {
        throw clientError('Файл слишком большой. Максимум 5 МБ');
    }

    const token = getToken();
    if (!token) throw clientError('Необходима авторизация');

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/presentations/upload`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: formData
    });

    if (!res.ok) throw await readError(res);

    const data = await res.json() as { url: string };

    // сервер вернул /uploads/presentations/..., а фронт работает на :5173
    return `${SERVER_BASE}${data.url}`;
}

export { uploadSlideImage };
