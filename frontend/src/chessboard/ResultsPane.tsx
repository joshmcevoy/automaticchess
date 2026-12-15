import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import styles from './ResultsPane.module.css';
import { type Game } from '../api/games.ts';
import { API_URL } from '../config.ts';
import { loadGameLatest } from '../api/games.ts';

function ResultsPane({ game, onClose, liveGame = false }: { game?: Game; onClose: () => void; liveGame?: boolean }) {

    function getResultText() {
        if (game === undefined) { return }

        if (game.isDraw) {
            return (<h2>Game drawn</h2>);
        }

        return (
            <div className={styles.resultText}>
                <img src={`${API_URL}${game.winner!.profilepicture}`} style={{ borderRadius: "10%" }} width="50" height="50" />
                <div className={styles.moveCount}>
                    <h2>{game.winner?.name}</h2>
                    won in<h2>{Math.ceil(game.moves.length / 2)}
                    </h2> moves</div>
            </div>
        );
    }

    const [nextGameId, setNextGameId] = useState<number | null>(null);
    useEffect(() => {
        if (!liveGame) return;
        loadGameLatest({ongoing: true})
            .then(game => {
                setNextGameId(game?.gameid ?? null)
            })
            .catch(console.error)
    }, [liveGame])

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
                    {!liveGame &&
                        <Link
                            to={`/game/${nextGameId ?? ""}`}
                            className="buttonDefault"
                            style={{ alignSelf: "center", marginBottom: "15px" }}
                        >
                            <p>Next live game</p>
                        </Link>
                    }
                </div>
            </div>
        </>
    )

}

export default ResultsPane;
