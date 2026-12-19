import { logout } from "@/services/auth";
import { isApiError, toUserMessage } from "@/services/errors";
import { useAppDispatch } from "@/store/hooks"
import { showToast } from "@/store/slices/uiSlice";
import { useCallback } from "react"
import { useNavigate } from "react-router-dom";

function useApiError() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    
    const handleApiError = useCallback((error: unknown, fallback?: string) => {
        if (isApiError(error) && error.status === 401) {
            logout();
            dispatch(showToast({ message: 'Сессия истекла. Войдите снова', type: 'error' }));
            navigate('/login', { replace: true });
            return;
        }
        dispatch(showToast({ message: toUserMessage(error, fallback), type: 'error' }))
    }, [dispatch, navigate])

    return handleApiError;
}

export { useApiError }