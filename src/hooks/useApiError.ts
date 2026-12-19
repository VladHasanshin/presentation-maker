import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/store/hooks.js';
import { showToast } from '@/store/slices/uiSlice.js';
import { isApiError, toUserMessage, type ErrorMessages } from '@/services/errors.js';
import { logout } from '@/services/auth.js';

interface HandleErrorOptions {
    fallback: string;
    mode?: 'toast' | 'inline';
    auth?: boolean;
    messages?: ErrorMessages;
}

type HandleError = (error: unknown, options: HandleErrorOptions) => string | null;

function useApiError(): HandleError {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const handleError = useCallback<HandleError>((error, options) => {
        const message = toUserMessage(error, options.fallback, options.messages);

        if (options.auth !== false && isApiError(error) && error.status === 401) {
            logout();
            dispatch(showToast({ message: 'Сессия истекла. Войдите снова', type: 'error' }));
            navigate('/login', { replace: true });
            return null;
        }

        if ((options.mode ?? 'toast') === 'toast') {
            dispatch(showToast({ message, type: 'error' }));
            return null;
        }

        return message;
    }, [dispatch, navigate]);

    return handleError;
}

export { useApiError };
export type { HandleError, HandleErrorOptions };
