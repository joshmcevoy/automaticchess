import { useEffect, useState } from 'react';
import { type Bot, loadBots } from '../api/bots';
import Pagination from '../components/Pagination';
import styles from './EnginesList.module.css';
import { PROJ_NAME, API_URL } from '../config';
import { Link } from 'react-router';

function EngineCard({ engine }: { engine: Bot }) {

    const inGame = (
        <div className="ongoing">
            <div className="ongoingBubble"></div>
            In game
        </div>
    );
    const playingStatus = (engine.stats.ongoingGames ?? 0) > 0 ? inGame : "Not playing"

    return (
        <Link
            to={`/engine/${engine.playerid}`}
        >
            <div className={styles.engineCard}>
                <img src={`${API_URL}${engine.profilepicture}`} />
                <div className={styles.engineName}>
                    <h2>{engine.name}</h2>
                    <p className={"elo"}>{engine.elo}</p>
                </div>
                {playingStatus}
                <div className={styles.engineDesc}>
                    {engine.description}
                </div>
            </div>
        </Link >
    );
}

function EnginesList() {

    const [bots, setBots] = useState<Bot[] | null>(null);
    const [botCount, setBotCount] = useState(0);

    useEffect(() => {
        loadBots()
            .then(data => {
                if (data == null || data.bots == null) return;
                setBots(data.bots);
                setBotCount(data.total);
            })
            .catch(console.error)
    }, [])

    function engineGrid() {
        return (
            <div className={styles.engineGrid}>
                {bots?.map((bot) => (
                    <EngineCard engine={bot} />
                ))}
            </div>
        );
    }

    return (
        <>
            <title>{`Engines - ${PROJ_NAME}`}</title>
            <Pagination
                title={"Engines"}
                subtitle={`${botCount} engines`}
                data={bots}
                dataCount={botCount}
                renderTable={() => engineGrid()}
            />
        </>
    )
}

export default EnginesList;
