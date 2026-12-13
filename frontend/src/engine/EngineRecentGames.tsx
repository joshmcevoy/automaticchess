import styles from "./EngineView.module.css";
import Pagination from "../components/Pagination";
import { type Game } from "../api/games";
import GameTable from "../components/GameTable";
import { API_URL } from "../config";

function EngineRecentGames({ recentGames, totalGames }: {recentGames: Game[] | null, totalGames: number | null}) {

    function getGameStatus(game: Game) {
        if (game.ongoing) {
            return (
                <div className="ongoing">
                    <div className="ongoingBubble"></div>
                    Ongoing
                </div>
            );
        }

        if (game.isDraw) {
            return (<div>Draw</div>);
        }

        if (game.winner === null) return null;

        return (
            <>
                <div>{game.winner.playerid === game.white.playerid ? "1" : "0"}</div>
                <div>{game.winner.playerid === game.black.playerid ? "1" : "0"}</div>
            </>
        );
    }

    const recentGamesTableRows = (recentGames ?? []).map((game) => ({
        id: game.id,
        linkto: `/game/${game.gameid}`,
        cells: [
            <div className={"playerinfocell"}>
                <div>
                    <img src={`${API_URL}${game.white.profilepicture}`} />
                    <p>{game.white.name}</p>
                </div>
                <div>
                    <img src={`${API_URL}${game.black.profilepicture}`} />
                    <p>{game.black.name}</p>
                </div>
            </div>,

            getGameStatus(game),

            Math.ceil(game.moves.length / 2),

            new Date(game.timestamp * 1000).toLocaleDateString()
        ]
    }));

    return (
        <div className={styles.recentGames}>
            <Pagination
                title="Recent Games"
                data={recentGames}
                subtitle={`${totalGames} games`}
                dataCount={totalGames ?? 0}
                renderTable={() => (
                    <GameTable
                        headers={["Engines", "Results", "Moves", "Date"]}
                        rows={recentGamesTableRows}
                    />
                )}
            />
        </div>
    );
}

export default EngineRecentGames;
