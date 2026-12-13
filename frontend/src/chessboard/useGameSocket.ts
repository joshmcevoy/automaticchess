import { useEffect, type Dispatch, type SetStateAction } from "react";
import { API_URL_BASE } from "../config";
import { type Game, type Move } from "../api/games";
import { type Board, parseFEN, MovePiece } from "./Board";

type SnapshotUpdate = {
    type: "game.snapshot";
    fen: string;
    ply: number;
    moveData: {
        id: number;
        move: string;
    }[];
};

type MoveUpdate = {
    type: "game.update";
    moveId: number;
    move: string;
    ply: number;
}

type GameOverUpdate = {
    type: "game.over";
    winnerid: number | null;
    isDraw: boolean;
}

type GameSocketMessage =
    | SnapshotUpdate
    | MoveUpdate
    | GameOverUpdate;

type GameSocketOptions = {
    gameId: number | null;
    setBoard: Dispatch<SetStateAction<Board>>;
    setGame?: Dispatch<SetStateAction<Game | null>>;
};

export function useGameSocket({
    gameId,
    setBoard,
    setGame
}: GameSocketOptions) {

    useEffect(() => {
        if (gameId === null) {
            setBoard(parseFEN());
            return;
        }

        let lastPly = 0;

        console.log(`Loading game ${gameId}`);
        const socket = new WebSocket(`ws://${API_URL_BASE}/ws/game/${gameId}`);

        function parseGameSnapshot(update: SnapshotUpdate) {
            const moves: Move[] = (
                update.moveData as Array<{ id: number; move: string }>
            ).map((move, index) => ({
                id: move.id,
                moveNum: Math.ceil((index + 1) / 2),
                move: move.move
            }));

            lastPly = update.ply;
            setBoard(parseFEN(update.fen));

            setGame?.(previous => {
                if (previous === null || previous.gameid !== gameId) return previous;

                return { ...previous, moves };
            });

            return;
        }

        function parseMoveUpdate(update: MoveUpdate) {
            if (update.ply <= lastPly) return;

            if (update.ply !== lastPly + 1) {
                console.log("ERROR: Missed a move. Refresh needed");
                socket.close();
                return;
            }

            lastPly = update.ply;

            setBoard(currentBoard => MovePiece(update.move, currentBoard));

            setGame?.(previous => {
                if (previous === null || previous.gameid !== gameId) return previous;

                const move: Move = {
                    id: update.moveId,
                    moveNum: Math.ceil(update.ply / 2),
                    move: update.move
                };

                return {
                    ...previous,
                    moves: [...previous.moves, move]
                }
            });
        }

        function parseGameOver(update: GameOverUpdate) {
            setGame?.(game => {
                if (game === null) return null;

                const winner =
                    update.winnerid === game.white.playerid ? game.white
                        : update.winnerid === game.black.playerid ? game.black
                            : null;

                const updatedGame = {
                    ...game,
                    winner: winner,
                    ongoing: false,
                    isDraw: update.isDraw
                };

                return updatedGame;
            });
        }

        // new updates are either:
        // snapshot: current board layout & moves upon new load
        // update: new board layout & move
        // gameover: update winner or draw & show results pane
        socket.onmessage = (event) => {
            const update = JSON.parse(event.data) as GameSocketMessage;

            console.log(update);

            switch (update.type) {
                case "game.snapshot":
                    parseGameSnapshot(update);
                    break
                case "game.update":
                    parseMoveUpdate(update);
                    break
                case "game.over":
                    parseGameOver(update);
                    break
            }
        };

        return () => {
            socket.onmessage = null;
            socket.close();
        };

    }, [gameId, setBoard, setGame])
}
