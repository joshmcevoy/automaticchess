import { useState } from 'react';
import styles from "./Chessboard.module.css";
import ResultsPane from './ResultsPane.tsx';
import { type Game } from '../api/games.ts';
import { type Board, parseFEN } from './Board.ts';
import { useGameSocket } from './useGameSocket.ts';

function Square({ isDark, row, col, board, width, height }: {
    isDark: boolean;
    row: number;
    col: number;
    board: Board;
    width: number;
    height: number;
}) {
    const piece = board.Pieces[row]?.[col];

    const isUpperCase = (str: string) => str === str.toUpperCase();

    return (
        <div style={{ width: width, height: height }} className={isDark ? styles.squareD : styles.squareL}>
            {piece != null ? (
                <img
                    src={`/pieces/${isUpperCase(piece) ? "w" : "b"}${piece.toLowerCase()}.png`}
                    width={ width } height={ height }
                />
            ): ""}

        </div>
    );
}

type ChessboardOptions = {
    game: Game | null;
    setGame?: React.Dispatch<React.SetStateAction<Game | null>>;
    width?: number;
    height?: number;
    hideResults?: boolean;
}

function Chessboard({ game, setGame, width = 90, height = 90, hideResults=false }: ChessboardOptions) {
    const [board, setBoard] = useState<Board>(parseFEN);
    const [resultsPaneDismissed, setresultsPaneDismissed] = useState(false);

    const resultsPaneVisible = (game?.ongoing ?? false) === false && !hideResults && !resultsPaneDismissed;

    const gameId = game !== null ? game.gameid : null;
    const [gameOngoingOnRender] = useState(game?.ongoing ?? false); // was the game in play when the page was loaded?

    // receive each board move
    useGameSocket({
        gameId: gameId,
        setBoard: setBoard,
        setGame: setGame
    });

    return (
        <div style={{ position: "relative" }}>
            {resultsPaneVisible && game &&
                <ResultsPane
                    game={game}
                    onClose={() => setresultsPaneDismissed(true)}
                    liveGame={gameOngoingOnRender}
                />
            }
            <div style={{ gridTemplateColumns: `repeat(8, ${width}px)` }} className={styles.chessboard}>
                {Array.from({ length: 64 }, (_, index) => {
                    const row = Math.floor(index / 8);
                    const col = index % 8;

                    return <Square
                        row={row}
                        col={col}
                        key={index}
                        isDark={(row + col) % 2 === 1}
                        board={board}
                        width={width}
                        height={height}
                        />;
                })}
            </div>
        </div>
    )
}

export default Chessboard;
