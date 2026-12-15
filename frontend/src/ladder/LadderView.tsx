import { useEffect, useState } from 'react';
import styles from './Ladder.module.css';
import { API_URL, PROJ_NAME } from '../config'
import { loadBots, type Bot, type BotStats, type GameResult } from '../api/bots';
import Pagination from '../components/Pagination';
import GameTable from '../components/GameTable';

function Last5Games({ gameResults }: { gameResults: GameResult[] }) {
    return (
        <div className={styles.last5Games}>
            {gameResults.map((game) => (
                <div className={`${styles.resultSquare} ${styles[game.result]}`}></div>
            ))}
        </div>
    );
}

function GamesPlayed({ botStats }: { botStats: BotStats }) {
    return (
        <div className={styles.gamesPlayed}>
            <p>{botStats.completedGames}</p>
            <div className={styles.wld}>
                <p className={styles.win}>{botStats.wins}</p>
                <p> / </p>
                <p className={styles.draw}>{botStats.draws}</p>
                <p> / </p>
                <p className={styles.loss}>{botStats.losses}</p>
            </div>
        </div>
    )
}

function Ladder() {

    const [botCount, setBotCount] = useState(0);
    const [botData, setBotData] = useState<Bot[] | null>(null);

    useEffect(() => {
        loadBots({ sortby: "elo", order: "desc" })
            .then(botData => {
                if (botData === null || botData.bots === null) return;

                setBotCount(botData.total);
                setBotData(botData.bots);
            })
            .catch(console.error)
    }, [])

    const tableRows = (botData ?? []).map((bot) => ({
        id: bot.id,
        linkto: `/engine/${bot.playerid}`,
        cells: [
            <div className={"playerinfocell"}>
                <div>
                    <img src={`${API_URL}${bot.profilepicture}`} />
                    <p>{bot.name}</p>
                    <p className={"elo"} style={{ marginLeft: "10px"}}>{bot.elo}</p>
                </div>
            </div>,

            <GamesPlayed botStats={bot.stats} />,

            `${Math.floor((bot.stats.wins / bot.stats.completedGames) * 100)}%`,

            <Last5Games gameResults={bot.stats.last5Games} />
        ],
    }));

    return (
        <>
            <title>{`Ladder - ${PROJ_NAME}`}</title>
            <Pagination
                title="Ladder"
                data={botData}
                dataCount={botCount}
                renderTable={() => (
                    <GameTable
                        headers={["Engine", "Games Played", "Win Percentage", "Last Five"]}
                        rows={tableRows}
                    />
                )}
            />
        </>
    )
}

export default Ladder
