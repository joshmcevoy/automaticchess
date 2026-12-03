//import { API_URL } from "../config.ts";
import { fetchJSON } from "./client.ts";
import { type Bot } from "./bots.ts";

const API_URL = "http://127.0.0.1:8000"; //change later
const endpoint = "/api/games";

export type Move = {
    id: number;
    moveNum: number;
    move: string;
}

export type Game = {
    id: number;
    gameid: number;
    white: Bot;
    black: Bot;
    winner: Bot | null;
    ongoing: boolean;
    isDraw: boolean;
    timestamp: number;
    moves: Move[];
}

export type GamePage = {
    total: number;
    games: Game[] | null;
}

export async function loadGame({ gameId }: { gameId: number }): Promise<Game | null> {
    return fetchJSON<Game>(`${API_URL}${endpoint}/${String(gameId)}`);
}

export async function loadGameLatest({ ongoing }: { ongoing?: boolean }): Promise<Game | null> {
    const params = new URLSearchParams();

    if (ongoing !== undefined) { params.set("ongoing", String(ongoing)); }

    const query = params.toString();
    const reqURL = query
        ? `${API_URL}${endpoint}/latest?${query}`
        : `${API_URL}${endpoint}/latest`;

    return fetchJSON<Game>(reqURL);
}


type loadGamesOptions = {
    botId?: number;
    limit?: number;
    offset?: number;
    order?: "asc" | "desc";
};

export async function loadGames(
    { botId, limit, offset, order }: loadGamesOptions = {}
): Promise<GamePage | null> {
    const params = new URLSearchParams();

    if (botId !== undefined) { params.set("botid", String(botId)); }
    if (limit !== undefined) { params.set("limit", String(limit)); }
    if (offset !== undefined) { params.set("offset", String(offset)); }
    if (order !== undefined) { params.set("order", String(order)); }

    const query = params.toString();
    const reqURL = query
        ? `${API_URL}${endpoint}?${query}`
        : `${API_URL}${endpoint}`;

    console.log(reqURL);
    console.log("hellooooo")

    return fetchJSON<GamePage>(reqURL);
}
