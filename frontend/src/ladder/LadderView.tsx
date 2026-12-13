import { useEffect, useState } from 'react';
import styles from './Ladder.module.css';
import { type BotPage } from '../api/bots';
import { API_URL, PROJ_NAME } from '../config'
import { loadBots, type Bot } from '../api/bots';
import Pagination from '../components/Pagination';
import GameTable from '../components/GameTable';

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
            </div>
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
                        headers={["Engine"]}
                        rows={tableRows}
                    />
                )}
            />
        </>
    )
}

export default Ladder
