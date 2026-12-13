import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { loadGames, type Game } from '../api/games';
import Chessboard from '../chessboard/Chessboard';
import Pagination from '../components/Pagination';
import { API_URL } from '../config';
import GameTable from '../components/GameTable';

function GameHistoryView() {

    const [gameData, setGameData] = useState<Game[] | null>(null);
    const [params] = useSearchParams();

    const pageNum = Number(params.get("page"));
    const page = Number.isNaN(pageNum) ? 0 : pageNum;

    const offset = Math.max(0, page - 1);
    const resultsPerPage = 20;

    const [gameCount, setGameCount] = useState(0);

    useEffect(() => {
        const fetchGames = () => {
            loadGames({ limit: resultsPerPage, offset: (offset ?? 0) * resultsPerPage, order: "desc" })
                .then(data => {
                    if (data === null || data.games == null) return;

                    const games = data.games;
                    const totalGames = data.total;

                    setGameData([...games]);
                    setGameCount(totalGames);
                })
                .catch(console.error);
        };

        fetchGames();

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
            return (<>Draw</>);
        }

        if (game.winner !== null) {
            return (
                <div>
                    <div>{game.winner.id === game.black.id ? "1" : "0"}</div>
                    <div>{game.winner.id === game.white.id ? "1" : "0"}</div>
                </div>
            )
        }

        return (<>Unknown</>);
    }

    const tableRows = (gameData ?? []).map((game) => ({
        id: game.id,
        linkto: `/game/${game.gameid}`,
        cells: [
            <Chessboard
                game={game}
                width={15}
                height={15}
                hideResults={true}
            />,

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

            formatTimestamp(game.timestamp)
        ],
    }));


    return (
        <Pagination
            title="Game History"
            subtitle={`${gameCount} games`}
            data={gameData}
            dataCount={gameCount}
            renderTable={() => (
                <GameTable
                    headers={["Board", "Players", "Results", "Moves", "Date"]}
                    rows={tableRows}
                />
            )}
        />

    );

}

export default GameHistoryView;
