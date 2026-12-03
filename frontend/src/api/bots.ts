import { fetchJSON } from "./client.ts";

const API_URL = "http://127.0.0.1:8000"; //change later
const endpoint = "/api/bots";

export type Bot = {
    id: number;
    playerid: number;
    name: string;
    path: string;
    profilepicture: string;
    elo: number;
    description: string;
    joindate: string;
}

export type BotPage = {
    total: number;
    bots: Bot[] | null;
}

export async function loadBot({ botId }: { botId: number }): Promise<Bot | null> {
    return fetchJSON<Bot>(`${API_URL}${endpoint}/${String(botId)}`);
}

type loadBotOptions = {
    limit?: number;
    offset?: number;
    order?: "asc" | "desc";
}

export async function loadBots(
    { limit, offset, order }: loadBotOptions = {}
): Promise<BotPage | null> {
    const params = new URLSearchParams();

    if (limit !== undefined) { params.set("limit", String(limit)); }
    if (offset !== undefined) { params.set("offset", String(offset)); }
    if (order !== undefined) { params.set("order", String(order)); }

    const query = params.toString();
    const reqURL = query
        ? `${API_URL}${endpoint}?${query}`
        : `${API_URL}${endpoint}`;

    return fetchJSON<BotPage>(reqURL);
}
