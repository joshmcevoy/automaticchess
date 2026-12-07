export type Cell = string | null;
export type Board = Cell[][];

export function parseFEN(
    fen: string = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
): Board {
    const rows = fen.split(" ")[0]!.split("/");

    return rows.map(row => {
        const cells: (string | null)[] = [];

        for (const char of row) {
            if (/^[1-8]$/.test(char)) {
                cells.push(...Array<null>(Number(char)).fill(null));
            } else {
                cells.push(char);
            }
        }

        return cells;
    });

}

type BoardCoord = { x: number, y: number };

// convert square coordinate (e.g. e2) to board coord
// y coordinate begins from the bottom
function SquareToCoord(square: string): BoardCoord {
    const x: number = square.charCodeAt(0) - 'a'.charCodeAt(0);
    const y: number = 8 - Number(square.slice(1));

    return {x: x, y: y};
}

export function MovePiece(ucimove: string, board: Board): Board {
    const nextBoard: Board = board.map(row => [...row]);

    const from: BoardCoord = SquareToCoord(ucimove.slice(0, 2));
    const to: BoardCoord = SquareToCoord(ucimove.slice(2, 4));

    const piece: Cell = board[from.y][from.x];
    const promotion: string = ucimove[4];

    // promotion
    if (piece && promotion) {
        nextBoard[to.y][to.x] = piece === "P" ? promotion.toUpperCase() : promotion;
    } else {
        nextBoard[to.y][to.x] = board[from.y][from.x];
    }

    // castling
    if (piece?.toLowerCase() === "k" && Math.abs(to.x - from.x) === 2) {
        const kingside: boolean = to.x > from.x;

        const rookFromX: number = kingside ? 7 : 0;
        const rookToX: number = kingside ? to.x - 1 : to.x + 1;

        nextBoard[from.y][rookToX] = board[from.y][rookFromX];
        nextBoard[from.y][rookFromX] = null;
    }

    // en passant
    if (
        piece?.toLowerCase() === "p" &&
        from.x !== to.x &&
        board[to.y][to.x] === null
    ) {
        nextBoard[from.y][to.x] = null;
    }

    nextBoard[from.y][from.x] = null;

    return nextBoard;
}
