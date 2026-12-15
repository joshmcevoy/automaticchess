import { fetchJSON } from "./client.ts";
import { API_URL } from "../config.ts";

const endpoint = "/api/bots";

export type GameResult = {
    gameId: number;
    result: "win" | "loss" | "draw";
}

export type BotStats = {
    totalGames: number;
    completedGames: number;
    wins: number;
    draws: number;
    losses: number;
    ongoingGames: number;
    last5Games: GameResult[];
}

export type Bot = {
    id: number;
    playerid: number;
    name: string;
    path: string;
    profilepicture: string;
    elo: number;
    description: string;
    joindate: string;
    rank: number;
    stats: BotStats;
}

export type BotPage = {
    total: number;
    bots: Bot[] | null;
}

export async function loadBot({ botId }: { botId: number }): Promise<Bot | null> {
    return fetchJSON<Bot>(`${API_URL}${endpoint}/${String(botId)}`);
}

export async function loadBotStats({ botId }: { botId: number }): Promise<BotStats | null> {
    return fetchJSON<BotStats>(`${API_URL}${endpoint}/${String(botId)}/stats`);
}

type loadBotOptions = {
    limit?: number;
    offset?: number;
    order?: "asc" | "desc";
    sortby?: "id" | "elo";
}

export async function loadBots(
    { limit, offset, order, sortby }: loadBotOptions = {}
): Promise<BotPage | null> {
    const params = new URLSearchParams();

    if (limit !== undefined) { params.set("limit", String(limit)); }
    if (offset !== undefined) { params.set("offset", String(offset)); }
    if (order !== undefined) { params.set("order", String(order)); }
    if (sortby !== undefined) { params.set("sortby", String(sortby)); }

    const query = params.toString();
    const reqURL = query
        ? `${API_URL}${endpoint}?${query}`
        : `${API_URL}${endpoint}`;

    return fetchJSON<BotPage>(reqURL);
}
