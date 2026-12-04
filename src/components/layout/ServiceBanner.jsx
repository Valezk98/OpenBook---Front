import { useEffect, useState } from "react";
import { OPEN_LIBRARY_URL } from "../../api/config";

const FALLBACK_SEARCH_URL = "https://openlibrary.org/search.json";
const CHECK_INTERVAL = 60000;
const CHECK_TIMEOUT = 8000;

const buildStatusUrl = () => {
    const base = OPEN_LIBRARY_URL || FALLBACK_SEARCH_URL;

    try {
        const url = new URL(base);
        url.searchParams.set("q", "openbook");
        url.searchParams.set("limit", "1");
        return url.toString();
    } catch {
        return FALLBACK_SEARCH_URL;
    }
};

export default function ServiceBanner() {

    const [isDown, setIsDown] = useState(false);
    const [checking, setChecking] = useState(false);
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {

        let cancelled = false;

        const runCheck = async () => {

            setChecking(true);

            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT);

            try {
                const response = await fetch(buildStatusUrl(), {
                    signal: controller.signal,
                    cache: "no-store",
                    headers: { Accept: "application/json" }
                });

                if (!cancelled) {
                    setIsDown(!response.ok);
                }
            } catch {
                if (!cancelled) {
                    setIsDown(true);
                }
            } finally {
                clearTimeout(timeout);

                if (!cancelled) {
                    setChecking(false);
                }
            }
        };

        runCheck();

        const interval = setInterval(runCheck, CHECK_INTERVAL);

        return () => {
            cancelled = true;
            clearInterval(interval);
        };

    }, [retryKey]);

    if (!isDown) return null;

    return (
        <div className="service-banner" role="status" aria-live="polite">
            <p className="service-banner__text">
                Open Library está fuera de servicio. La búsqueda y el detalle
                de los libros pueden no estar disponibles en este momento.
            </p>

            <button
                type="button"
                className="service-banner__retry"
                onClick={() => setRetryKey((key) => key + 1)}
                disabled={checking}
            >
                {checking ? "Verificando..." : "Reintentar"}
            </button>
        </div>
    );
}
