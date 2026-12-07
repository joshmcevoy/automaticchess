import { useParams, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import styles from "./style/EngineView.module.css";
import { loadBot, type Bot } from "./api/bots";
import { loadGames, type Game } from "./api/games";
import { API_URL, PROJ_NAME } from "./config";
import Pagination from "./Pagination";

function EngineView() {
    const { id } = useParams();

    const [params, setParams] = useSearchParams();

    const pageNum = Number(params.get("page"));
    const page = Number.isNaN(pageNum) ? 0 : pageNum;

    const offset = Math.max(0, page - 1);
    const resultsPerPage = 20;

    const [botData, setBotData] = useState<Bot | null>(null)
    const [recentGames, setRecentGames] = useState<Game[] | null>(null);
    const [totalRecentGames, setTotalRecentGames] = useState(0);

    const [wins, setWins] = useState(0);
    const [draws, setDraws] = useState(0);
    const [losses, setLosses] = useState(0);

    useEffect(() => {
        if (!id) return;
        let ignore = false;

        loadBot({ botId: Number(id) })
            .then(bot => {
                if (bot === null) return;

                if (!ignore) {
                    setBotData(bot);
                }
            })
            .catch(console.error)

        loadGames({ botId: Number(id), limit: 20, offset: (offset ?? 0) * resultsPerPage })
            .then(data => {
                if (data === null || data.games === null) return;
                if (ignore) return;

                const games = data.games;
                const gamesTotal = data.total;

                setRecentGames(games.toReversed());
                setTotalRecentGames(gamesTotal);

                const winCount = games.filter(
                    game => game.winner?.playerid === botData?.playerid
                ).length;

                const winCountTest = games.filter(
                    game => game.winner?.playerid === botData?.playerid
                );

                console.log(winCountTest);

                const drawCount = games.filter(
                    game => game.isDraw == true
                ).length;

                const lossCount = games.length - (winCount + drawCount);

                console.log(winCount);
                console.log(drawCount);
                setWins(winCount);
                setDraws(drawCount);
                setLosses(lossCount);
            })
            .catch(console.error)

        return () => {
            ignore = true;
        };
    }, [id, offset]);

    function timestampToMonthYear(timestamp: string) {
        return new Intl.DateTimeFormat("en-US", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(parseInt(timestamp) * 1000));
    }

    function recentGamesTable(recentGames?: Game[]) {
        if (recentGames === undefined) return;

        return (
            <>
                <table className={styles.rgTable}>
                    <tr className={styles.rgRow}>
                        <th className={styles.rgHeader}>Engines</th>
                        <th className={styles.rgHeader}>Result</th>
                        <th className={styles.rgHeader}>Moves</th>
                        <th className={styles.rgHeader}>Played</th>
                    </tr>
                    {recentGames.map(({ white, black, winner, ongoing, isDraw, timestamp, moves }) => (
                        <tr className={styles.rgRow}>
                            <td className={styles.rgTableData}>{black.name} v {white.name}</td>
                            <td className={styles.rgTableData}>
                                {winner?.playerid == null ? (
                                    <>
                                        {isDraw == true && ongoing == false ? (
                                            <div>DRAW</div>
                                        ) : (
                                            <div>Ongoing</div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <div className={styles.result}>{winner.playerid === black.playerid ? "1" : "0"}</div>
                                        <div className={styles.result}>{winner.playerid === white.playerid ? "1" : "0"}</div>
                                    </>
                                )}
                            </td>
                            <td className={styles.rgTableData}>{moves.length}</td>
                            <td className={styles.rgTableData}>{new Date(timestamp * 1000).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </table>
            </>
        );
    }

    return (
        <>
            <title>{botData ? `${botData.name} - ${PROJ_NAME}` : PROJ_NAME}</title>
            <div>
                <div className={styles.engineId}>
                    <img className={styles.engineImg} src={`${API_URL}${botData?.profilepicture}`} width="100" height="100" />
                    <div className={styles.engineDetails}>
                        <h2>{ botData?.name }</h2>
                        <p>Open source chess engine</p>
                        <p>In game - Playing since { timestampToMonthYear(botData?.joindate ?? "0") }</p>
                    </div>
                </div>
                <hr></hr>
                <div className={styles.statistics}>
                    <table>
                        <tr>
                            <td>
                                <p className={styles.desc}>Ladder ranking</p>
                                <h3>1</h3>
                                <p className={styles.desc}>Peak rank: 1</p>
                            </td>
                            <td>
                                <p className={styles.desc}>Games played</p>
                                <h3>{ recentGames?.length }</h3>
                                <p className={styles.desc}>All rated games</p>
                            </td>
                            <td>
                                <p className={styles.desc}>Ladder rating</p>
                                <h3>3,256</h3>
                                <p className={styles.desc}>Peak rank: 2,890</p>
                            </td>
                            <td>
                                <p className={styles.desc}>Ladder rating</p>
                                <h3>3,256</h3>
                                <p className={styles.desc}>Peak rank: 2,890</p>
                            </td>
                        </tr>
                    </table>
                </div>
                <hr></hr>
                <div className={styles.gameDetail}>
                    <div className={styles.recentGames}>
                        <Pagination
                            title="Recent Games"
                            data={recentGames}
                            dataCount={totalRecentGames}
                            renderTable={(recentGames) => recentGamesTable(recentGames)}
                        />

                    </div>

                    <div className={styles.engineExtraDetail}>
                        <p className={styles.headingText}>Record</p>
                        <div className={styles.wldRatio}>
                            <div className={styles.winSegment} style={{
                                width: `${totalRecentGames > 0 ? (wins / totalRecentGames) * 100 : 0}%`
                            }} />
                            <div className={styles.drawSegment} style={{
                                width: `${totalRecentGames > 0 ? (draws / totalRecentGames) * 100 : 0}%`
                            }} />
                            <div className={styles.lossSegment} style={{
                                width: `${totalRecentGames > 0 ? (losses / totalRecentGames) * 100 : 0}%`
                            }} />
                        </div>
                        <table style={{ paddingTop: "23px" }}>
                            <tr>
                                <td>
                                    <h4>{ wins }</h4>
                                    <p className={styles.statisticDesc}>Wins</p>
                                </td>
                                <td>
                                    <h4>{ draws }</h4>
                                    <p className={styles.statisticDesc}>Draws</p>
                                </td>
                                <td>
                                    <h4>{ losses }</h4>
                                    <p className={styles.statisticDesc}>Losses</p>
                                </td>
                            </tr>
                        </table>
                        <hr></hr>
                        <p className={styles.headingText}>About</p>
                        <p className={styles.engineAbout}>{ botData?.description }</p>
                        <table></table>
                    </div>
                </div>
            </div>
        </>
    );
}

export default EngineView;
