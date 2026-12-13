export type Cell = string | null;

type BoardCoord = { x: number, y: number };

// convert square coordinate (e.g. e2) to board coord
// y coordinate begins from the bottom
function SquareToCoord(square: string): BoardCoord | null {

    const file: string | null = /^[a-h]$/.test(square[0]) ? square[0] : null;
    const rank: number | null = /^[1-8]$/.test(square[1]) ? Number(square[1]) : null;

    if (file == null || rank == null || square.length != 2) return null

    const x: number = file.charCodeAt(0) - 'a'.charCodeAt(0);
    const y: number = 8 - rank;

    return {x: x, y: y};
}

type Colour = "w" | "b";

type SideCastlingRights = {
    kingSide: boolean;
    queenSide: boolean;
}

type CastlingRights = {
    w: SideCastlingRights;
    b: SideCastlingRights;
}

export type Pieces = Cell[][];

export type Board = {
    Pieces: Pieces;
    ActiveColour: Colour;
    CastlingRights: CastlingRights;
    EnPassantTarget: BoardCoord | null;
    HalfMoveClock: number;
    FullMove: number;
}

const parseCastlingRights = (field: string): CastlingRights => ({
    w: {
        kingSide: field.includes(""),
        queenSide: field.includes("")
    },
    b: {
        kingSide: field.includes(""),
        queenSide: field.includes("")
    }
});

export function parseFEN(
    fen: string = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
): Board {
    const components = fen.split(" ");

    if (components.length != 6
        || components[0].split("/").length != 8
        || (components[1] !== "w" && components[1] !== "b")) throw new Error("Invalid FEN")

    const rows = fen.split(" ")[0]!.split("/");
    const activeColour: Colour = components[1];
    const castlingRights: CastlingRights = parseCastlingRights(components[2]);
    const enPassantTarget: BoardCoord | null = SquareToCoord(components[3]);
    const halfMoveClock: number = Number(components[4]);
    const fullMove: number = Number(components[5]);

    const Pieces: Pieces = rows.map(row => {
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

    const Board: Board = {
        Pieces: Pieces,
        ActiveColour: activeColour,
        CastlingRights: castlingRights,
        EnPassantTarget: enPassantTarget,
        HalfMoveClock: halfMoveClock,
        FullMove: fullMove
    };

    return Board;
}

export function MovePiece(ucimove: string, board: Board): Board {
    const nextBoard: Board = structuredClone(board);

    const from: BoardCoord = SquareToCoord(ucimove.slice(0, 2))!;
    const to: BoardCoord = SquareToCoord(ucimove.slice(2, 4))!;

    const piece: Cell = board.Pieces[from.y][from.x];
    const promotion: string = ucimove[4];

    // promotion
    if (piece && promotion) {
        nextBoard.Pieces[to.y][to.x] = piece === "P" ? promotion.toUpperCase() : promotion;
    } else {
        nextBoard.Pieces[to.y][to.x] = board.Pieces[from.y][from.x];
    }

    // castling
    if (piece?.toLowerCase() === "k" && Math.abs(to.x - from.x) === 2) {
        const kingside: boolean = to.x > from.x;

        const rookFromX: number = kingside ? 7 : 0;
        const rookToX: number = kingside ? to.x - 1 : to.x + 1;

        nextBoard.Pieces[from.y][rookToX] = board.Pieces[from.y][rookFromX];
        nextBoard.Pieces[from.y][rookFromX] = null;
    }

    // en passant
    if (
        piece?.toLowerCase() === "p" &&
        from.x !== to.x &&
        board.Pieces[to.y][to.x] === null
    ) {
        nextBoard.Pieces[from.y][to.x] = null;
    }

    nextBoard.Pieces[from.y][from.x] = null;

    return nextBoard;
}
