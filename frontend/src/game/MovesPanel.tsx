import styles from './MovesPanel.module.css';
import type { Game } from '../api/games';

function MovesPanel({ game }: { game: Game | null }) {

    console.log(game);

    const moves = game?.moves ?? [];

    const ongoing = game?.ongoing ?? false;

    function renderMoveRow(row: string[], moveNum: number) {
        const whiteMove = row[0] ?? "";
        const blackMove = row[1] ?? (ongoing ? "" : "-");

        return (
            <div className={styles.movesPanelInner} key={moveNum} style={{ backgroundColor: moveNum % 2 === 1 ? 'var(--colour-background-content)' : 'var(--colour-background-content-secondary)' }}>
                <div className={styles.movesPanelRow}>
                    <div className={styles.movesPanelL}>{moveNum}. {whiteMove}</div>
                    <div className={styles.movesPanelR}>{blackMove}</div>
                </div>
            </div>
        );
    }

    const moveRows: string[][] = Array.from(
        { length: Math.ceil(moves.length / 2) + 1 },
        () => []
    );

    for (const move of moves) {
        moveRows[move.moveNum].push(move.move.slice(2, 4));
    }

    return (
        <div className={styles.movesPanel}>
            <div className={styles.movesPanelCurrentGame}>
                <h2 style={{ margin: "0.83em" }}>Move History</h2>
            </div>
            <div className={styles.movesPlayed}>
                {moveRows.map((row, moveNum) => {
                    if (moveNum === 0) return null;

                    return renderMoveRow(row, moveNum);
                })}
            </div>
        </div>
    )
}

export default MovesPanel
