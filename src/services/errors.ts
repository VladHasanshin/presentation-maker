export interface ApiError {
    status: number;
    message: string
}

export function isApiError(error: unknown): error is ApiError {
    return (
        typeof error === 'object' && error !== null && 
        'status' in error && 'message' in error && 
        typeof (error as ApiError).status === 'number' && typeof (error as ApiError).message === 'string'
    );
}

export type ErrorMessages = Partial<Record<number, string>>;

export function toUserMessage(error: unknown, fallback = "Что-то пошло не так", messages?: ErrorMessages): string {
    if (isApiError(error)) {
        const customMessage = messages?.[error.status];
        if (customMessage !== undefined) return customMessage;

        if (error.status === 0) return 'Нет соединения с сервером';
        if (error.status === 401) return 'Сессия истекла. Войдите снова';
        if (error.status === 403) return 'Нет доступа';
        if (error.status === 404) return 'Не найдено';
        if (error.status >= 500) return 'Ошибка сервера. Попробуйте позже';
        return error.message || fallback; 
    }

    if (error instanceof TypeError) return 'Нет соединения с сервером';
    if (error instanceof Error && error.message) return error.message;
    
    return fallback;
}

export async function readError(res: Response): Promise<ApiError> {
    let message = `Ошибка запроса: ${res.status}`;
    try {
        const body = await res.json();
        if (typeof body?.error === 'string') message = body.error;
    } catch {}
    return { status: res.status, message };
}