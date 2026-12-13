import { PreviewOverlay } from "@/components/Preview/PreviewOverlay.js";
import type { Presentation } from "@/types/presentation.js";
import { getPresentation } from "@/services/presentation.js";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function ViewPage() {
    const { id } = useParams<{ id: string }>();
    const [presentation, setPresentation] = useState<Presentation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!id) return;

        getPresentation(id)
            .then(setPresentation)
            .catch((e: Error) => setError(e.message));
        
    }, [id])

    if (error) return <div>{error}</div>
    if (!presentation) return <div>Загрузка...</div>

    return (
        <PreviewOverlay
            presentation={presentation}
            onClose={() => navigate('/')}
        />
    );
}

export { ViewPage };