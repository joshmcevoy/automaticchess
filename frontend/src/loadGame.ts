import { API_URL } from "./config";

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
    winner: Bot | undefined;
    ongoing: boolean;
    isDraw: boolean;
    timestamp: number;
    moves: Move[];
}

export async function fetchJSON<T>(url: string): Promise<T> {
    const response = await fetch(url);

    if (!response.ok) { throw new Error(`Request to ${url} failed`) }

    return response.json();
}

type gameSelector =
  | { gameid: number; botid?: never }
  | { botid: number; gameid?: never };

type limitSelector = {
    limit?: number;
    offset?: number;
};

type loadGameOptions =
  | (gameSelector & { limit?: never; offset?: never })
  | (limitSelector & { gameid?: never; botid?: never; });

// takes in a botid, gameid, offset and a a limit
// by default with no parameters provided get all games
// if limit set, get 0 - x games or offset to x + offset if offset offset
// if botid set, get games played by that bot
export async function loadGame(options: loadGameOptions = {}): Promise<Game[]> {
    let endpoint = "/api/games";

    if (options.botid !== undefined) {
        endpoint = `/api/games?botid=${options.botid}`;
    }

    if (options.gameid !== undefined) {
        endpoint = `/api/games/${options.gameid}`;

        if (Number.isNaN(options.gameid)) {
            endpoint = "/api/games?latest";
        }
    }

    if (options.limit !== undefined || options.offset !== undefined) {
        const limit = options.limit ?? 0;
        const offset = options.offset ?? 0;

        endpoint = `/api/games?limit=${limit}&offset=${offset}`;

        console.log(endpoint);
    }

    const result: Game[] = await fetchJSON<Game[]>(API_URL + endpoint);

    return result;
}

export async function loadGameCount(): Promise<number> {
    const result = await fetchJSON<{count: number}>(API_URL + "/api/games/count");
    return result.count;
}

export async function loadBot(botid?: number): Promise<Bot[]> {
    let endpoint = "/api/bots";

    if (botid !== undefined) {
        endpoint = `/api/bots/${botid}`;
    }

    return await fetchJSON<Bot[]>(API_URL + endpoint);
}
