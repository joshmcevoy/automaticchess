import styles from "./EngineView.module.css";
import { type Bot } from "../api/bots";

function ResultSegment({ style, count, total }: { style: string, count: number, total: number }) {
    const segmentWidth = total > 0 ? (count / total) * 100 : 33;

    return (
        <div className={style} style={{ width: `${segmentWidth}%`}} />
    )
}

function EngineResults({ botData }: { botData: Bot | null }) {
    const stats = botData?.stats ?? null;

    const completedGames = stats?.completedGames ?? 0;
    const wins = stats?.wins ?? 0;
    const draws = stats?.draws ?? 0;
    const losses = stats?.losses ?? 0;

    return (
        <>
            <p className={styles.headingText}>Record</p>
            <div className={styles.wldRatio}>
                <ResultSegment
                    style={styles.winSegment}
                    count={wins}
                    total={completedGames}
                />
                <ResultSegment
                    style={styles.drawSegment}
                    count={draws}
                    total={completedGames}
                />
                <ResultSegment
                    style={styles.lossSegment}
                    count={losses}
                    total={completedGames}
                />
            </div>
            <table style={{ marginTop: "23px" }}>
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
        </>
    );
}

export default EngineResults;
