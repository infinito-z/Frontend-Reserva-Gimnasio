/**
 * Gimnasio sobre el que trabajan los repositorios HTTP.
 * Se define al entrar a /g/:gym, antes de pedir cualquier dato.
 */
let currentSlug: string | null = null;

export function setCurrentGym(slug: string | null): void {
    currentSlug = slug;
}

/** Ruta de la API dentro del gimnasio actual. Falla si aún no hay uno. */
export function gymPath(path = ''): string {
    if (!currentSlug) {
        throw new Error('No hay un gimnasio seleccionado');
    }

    return `/gyms/${encodeURIComponent(currentSlug)}${path}`;
}
