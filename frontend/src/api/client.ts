export async function fetchJSON<T>(url: string): Promise<T | null> {
    const response = await fetch(url);

    if (response.status == 404) return null;

    if (!response.ok) { throw new Error(`Request to ${url} failed`) }

    return response.json();
}
