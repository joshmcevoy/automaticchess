import { useParams, useSearchParams } from "react-router";
import { useEffect, useState } from "react";
import styles from "./EngineView.module.css";
import { loadBot, type Bot } from "../api/bots";
import { loadGames, type Game } from "../api/games";
import EngineHeader from "./EngineHeader";
import { PROJ_NAME } from "../config";
import EngineResults from "./EngineResults";
import EngineRecentGames from "./EngineRecentGames";

function EngineView() {
    const { id } = useParams();

    const [params] = useSearchParams();

    const pageNum = Number(params.get("page"));
    const page = Number.isNaN(pageNum) ? 0 : pageNum;

    const offset = Math.max(0, page - 1);
    const resultsPerPage = 20;

    const [botData, setBotData] = useState<Bot | null>(null)
    const [recentGames, setRecentGames] = useState<Game[] | null>(null);

    useEffect(() => {
        if (!id) return;
        let ignore = false;

        loadBot({ botId: Number(id) })
            .then(bot => {
                if (bot === null) return;

                if (!ignore) {
                    console.log(bot);
                    setBotData(bot);
                }
            })
            .catch(console.error)

        loadGames({
            botId: Number(id),
            limit: 20,
            offset: (offset ?? 0) * resultsPerPage,
            order: "desc"
        })
            .then(data => {
                if (data === null || data.games === null) return;
                if (ignore) return;

                setRecentGames(data.games);
            })
            .catch(console.error)

        return () => {
            ignore = true;
        };
    }, [id, offset]);

    return (
        <>
            <title>{botData ? `${botData.name} - ${PROJ_NAME}` : PROJ_NAME}</title>
            <div>
                <EngineHeader botData={botData} />
                <hr></hr>
                <div className={styles.gameDetail}>
                    <EngineRecentGames recentGames={recentGames} totalGames={botData?.stats.totalGames ?? 0} />
                    <div className={styles.engineExtraDetail}>
                        <EngineResults botData={botData} />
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
