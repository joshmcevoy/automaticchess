import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router';
import styles from './style/GameHistoryView.module.css';
import { loadGame, loadGameCount, type Game } from "./loadGame";
import Chessboard from './Chessboard';
import { PROJ_NAME } from './config';

function GameHistoryView() {

    const [gameData, setGameData] = useState<Game[] | null>(null);
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();

    const pageNum = Number(params.get("page"));
    const page = Number.isNaN(pageNum) ? 0 : pageNum;
    const [gameCount, setGameCount] = useState(0);
    const [lastPage, setLastPage] = useState(0);

    const offset = Math.max(0, page - 1);
    const resultsPerPage = 20;

    useEffect(() => {
        console.log(offset);

        const fetchGames = () => {
            loadGame({ limit: resultsPerPage, offset: (offset ?? 0) * resultsPerPage })
                .then(games => {
                    setGameData([...games])
                })
                .catch(console.error);
        };

        fetchGames();

        loadGameCount()
            .then(count => {
                setGameCount(count);
                setLastPage(Math.ceil(count / resultsPerPage))
            })
            .catch(console.error);

        const interval = setInterval(fetchGames, 10000);

        return () => clearInterval(interval);
    }, [offset]);

    function formatTimestamp(timestamp: number): string {
        const date = new Date(timestamp * 1000)

        const day = date.toLocaleDateString('en-AU', { weekday: 'short' })
        const month = date.toLocaleDateString('en-AU', { month: 'short' })

        const hours = date.getHours()
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const period = hours >= 12 ? 'pm' : 'am'
        const hours12 = hours % 12 || 12

        return `${day} ${date.getDate()} ${month} ${hours12}:${minutes}${period}`
    }

    function renderResult(game: Game) {
        if (game.ongoing) {
            return (<>Ongoing</>);
        }

        if (game.isDraw) {
            return (<>Draw</>);
        }

        if (game.winner !== undefined) {
            return (
                <div className={styles.results}>
                    <div>{game.winner.id === game.black.id ? "1" : "0"}</div>
                    <div>{game.winner.id === game.white.id ? "1" : "0"}</div>
                </div>
            )
        }

        return (<>Unknown</>);
    }

    function renderPagination() {
        const start = Math.max(1, page - 2);
        const pages: number[] = Array.from({ length: 5 }, (_, index) => start + index);

        return (
            <>
                {pages.map((pageNum) => {
                    return (
                        <Link to={`?page=${pageNum}`}>
                            <span className={`${styles.pageNum} ${pageNum === Math.max(1, page) ? styles.selected : ""}`}>
                                {pageNum}
                            </span>
                        </Link>
                    );
                })}
                ...
                <Link to={`?page=${lastPage}`}>
                    <span className={`${styles.pageNum} ${lastPage === Math.max(1, page) ? styles.selected : ""}`}>
                        {lastPage}
                    </span>
                </Link>
            </>
        );
    }

    return (
        <>
            <title>{`Games - ${PROJ_NAME}`}</title>
            <div className="pageTitleBanner">
                <div className="left">
                    <h2>Game History</h2>
                    <h3 className="subtitle">{gameCount} games</h3>
                </div>
                <div className="right">
                    <p>{ renderPagination() }</p>
                </div>
            </div>
            <div className="games">
                <table>
                    <tr className={styles.tableHeading}>
                        <th>Board</th>
                        <th>Players</th>
                        <th>Results</th>
                        <th>Moves</th>
                        <th>Date</th>
                    </tr>
                    {gameData?.map((game, index) => (
                        <tr
                            key={game.id}
                            className={index % 2 == 0 ? styles.rowD : styles.rowL}
                            onClick={() => navigate(`/game/${game.gameid}`)}
                        >
                            <td>
                                <Chessboard game={game} setMoveList={undefined} width={15} height={15} hideResults={true} />
                            </td>
                            <td>
                                <div className={styles.players}>
                                    <div>{game.white.name}</div>
                                    <div>{game.black.name}</div>
                                </div>
                            </td>
                            <td>
                                {renderResult(game)}
                            </td>
                            <td>{game.moves.length}</td>
                            <td>{ formatTimestamp(game.timestamp) }</td>
                        </tr>
                    ))}
                </table>
            </div>
        </>
    )
}

export default GameHistoryView;
