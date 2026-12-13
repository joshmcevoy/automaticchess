import { useState, useEffect } from "react";
import { loadBots, type Bot } from "../api/bots";
import { API_URL } from "../config";
import styles from "./EngineView.module.css";

type EngineHeaderOptions = {
    botData: Bot | null;
}

function EngineHeader({ botData }: EngineHeaderOptions) {

    const [totalBots, setTotalBots] = useState(0);

    useEffect(() => {
        loadBots({ limit: 1 })
            .then(bots => { setTotalBots(bots?.total ?? 0) })
            .catch(console.error)
    }, [])

    const engineProfilePicture = botData
        ? `${API_URL}${botData.profilepicture}`
        : "/assets/ppdefault.png";

    const inGame = (
        <div className="ongoing">
            <div className="ongoingBubble"></div>
            In game
        </div>
    );
    const playingStatus = (botData?.stats.ongoingGames ?? 0) > 0 ? inGame : "Not playing"

    const winRate = Math.round((botData?.stats.wins ?? 0) / (botData?.stats.completedGames ?? 1) * 100);

    function timestampToMonthYear(timestamp: string) {
        return new Intl.DateTimeFormat("en-US", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(parseInt(timestamp) * 1000));
    }

    return (
        <>
            <div className={styles.engineId}>
                <img className={styles.engineImg} src={engineProfilePicture} width="100" height="100" />
                <div className={styles.engineDetails}>
                    <h2>{ botData?.name ?? "Loading" }</h2>
                    <p>Open source chess engine</p>
                    <div className={styles.playingDetails}>
                        {playingStatus}
                        <span>
                            - Playing since {timestampToMonthYear(botData?.joindate ?? "0")}
                        </span>
                    </div>
                </div>
            </div>
            <hr></hr>
            <div className={styles.statistics}>
                <table>
                    <tr>
                        <td>
                            <p className={styles.desc}>Ladder ranking</p>
                            <h3>{ botData?.rank ?? 1 }</h3>
                            <p className={styles.desc}>Of { totalBots } engines</p>
                        </td>
                        <td>
                            <p className={styles.desc}>Games played</p>
                            <h3>{ botData?.stats.completedGames ?? 0 }</h3>
                            <p className={styles.desc}>All rated games</p>
                        </td>
                        <td>
                            <p className={styles.desc}>Elo Rating</p>
                            <h3>{ botData?.elo ?? 1500 }</h3>
                            <p className={styles.desc}>Peak: 2,890</p>
                        </td>
                        <td>
                            <p className={styles.desc}>Win Rate</p>
                            <h3>{winRate}%</h3>
                            <p className={styles.desc}>Of complete games</p>
                        </td>
                    </tr>
                </table>
            </div>
        </>
    );
}

export default EngineHeader;
