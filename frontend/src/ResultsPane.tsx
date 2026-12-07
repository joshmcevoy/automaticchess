import styles from './style/WinnerPane.module.css';
import { type Game } from './api/games.ts';
import { API_URL } from './config.ts';

function ResultsPane({ game, onClose }: { game?: Game; onClose: () => void }) {

    function getResultText() {

        if (game === undefined) { return }

        if (game.isDraw) {
            return (<h2>Game drawn</h2>);
        }

        return (
            <div className={styles.resultText}>
                <img src={`${API_URL}${game.winner!.profilepicture}`} style={{ paddingRight: "5px" }} width="50" height="50" />
                <div className={styles.moveCount}>
                    <h2>{game.winner?.name}</h2>
                    won in<h2>{Math.ceil(game.moves.length / 2)}
                    </h2> moves</div>
            </div>
        );
    }

    return (
        <>
            <div className={styles.boardBlur}></div>
            <div className={styles.winnerPane}>
                <div className={styles.winnerPaneContent}>
                    <p className={styles.closeButton} onClick={onClose}>Close</p>
                    <div className={styles.gameOverBanner}>
                        <h1 className={styles.gameOverText}>Game Over</h1>
                    </div>
                    <div className={styles.winDetails}>
                        { getResultText() }
                    </div>
                </div>
            </div>
        </>
    )

}

export default ResultsPane;
