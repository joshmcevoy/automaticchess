import { Link, useParams } from "react-router";
import { useState, useEffect } from 'react';
import Chessboard from '../chessboard/Chessboard';
import MovesPanel from './MovesPanel';
import styles from './GameView.module.css';
import { loadGame, loadGameLatest, type Game } from "../api/games";
import { type Bot } from "../api/bots";
import { API_URL, PROJ_NAME } from "../config";

function GameView() {

    const { gameId } = useParams();
    const [game, setGame] = useState<Game | null>(null);
    const [white, setWhite] = useState<Bot | null>(null);
    const [black, setBlack] = useState<Bot | null>(null);

    useEffect(() => {
        (
            gameId !== undefined
                ? loadGame({ gameId: Number(gameId) })
                : loadGameLatest({ ongoing: true })
        )
            .then(game => {
                if (game === null) return;

                console.log(`Loaded game id: ${game.gameid}`);
                setGame(game);
                setWhite(game.white);
                setBlack(game.black);
            })
            .catch(console.error);
    }, [gameId])

    const defaultProfilePicture = "/assets/ppdefault.png";

    const blackProfilePicture = game
        ? `${API_URL}${game.black.profilepicture}`
        : defaultProfilePicture;

    const whiteProfilePicture = game
        ? `${API_URL}${game.white.profilepicture}`
        : defaultProfilePicture;

    return (
        <>
            <title>{game ? `${game.white.name} vs ${game.black.name} - ${PROJ_NAME}` : PROJ_NAME}</title>
            <div className={`${styles.playerCard} ${styles.playerBlack}`}>
                <img src={blackProfilePicture} style={{ paddingRight: "5px" }} width="30" height="30" />
                <p className={styles.playerName}>
                    {
                        game && black
                            ? <Link to={`/engine/${black.playerid}`}>{black.name}</Link>
                            : "Loading"
                    }
                </p>
                <p className="elo" title={`${String(black?.elo ?? 1500)} ELO`}>{ black?.elo ?? 1500 }</p>
            </div>
            <div className="boardmovespanel">
                <Chessboard
                    key={game?.gameid ?? 0}
                    game={game}
                    setGame={setGame}
                />
                <MovesPanel game={game} />
            </div>
            <div className={`${styles.playerCard} ${styles.playerWhite}`}>
                <img src={whiteProfilePicture} style={{ paddingRight: "5px" }} width="30" height="30" />
                <p className={ styles.playerName }>
                    {
                        game && white
                            ? <Link to={`/engine/${white.playerid}`}>{white.name}</Link>
                            : "Loading"
                    }
                </p>
                <p className="elo" title={`${String(white?.elo ?? 1500)} ELO`}>{ white?.elo ?? 1500 }</p>
            </div>
        </>
    )
}

export default GameView;
