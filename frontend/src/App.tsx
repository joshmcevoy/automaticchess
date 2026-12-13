import { Routes, Route, Link, useLocation } from "react-router";
import GameView from './game/GameView';
import Ladder from "./ladder/LadderView";
import EngineView from "./engine/EngineView";
import EnginesList from "./engineslist/EnginesList";
import GameHistoryView from "./gamehistory/GameHistoryView";
import './style/global.css';
import './style/tables.css';
import AboutView from "./about/AboutView";
import { PROJ_NAME } from "./config";

function App() {
    const curRoute = useLocation();

    return (
        <>
            <div className="maincontent">
                <div className="topbargamecontent">
                    <div className="topbar">
                        <div className="topbarL">
                            <p className="logo">
                                <Link to="/">{ PROJ_NAME }</Link>
                            </p>
                        </div>
                        <div className="topbarR">
                            <ul className="menu">
                                <li className={ curRoute.pathname == "/ladder" ? "menuItem menuItemSelected" : "menuItem" }>
                                    <Link to="/ladder">Ladder</Link>
                                </li>
                                <li className={ curRoute.pathname == "/games" ? "menuItem menuItemSelected" : "menuItem" }>
                                    <Link to="/games">Games</Link>
                                </li>
                                <li className={ curRoute.pathname == "/engines" ? "menuItem menuItemSelected" : "menuItem" }>
                                    <Link to="/engines">Engines</Link>
                                </li>
                                <li className={ curRoute.pathname == "/about" ? "menuItem menuItemSelected" : "menuItem" }>
                                    <Link to="/about">About</Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <Routes>
                        <Route path="/" element={<GameView />} />
                        <Route path="/game/:gameId" element={<GameView />} />
                        <Route path="/ladder" element={<Ladder />} />
                        <Route path="/games" element={<GameHistoryView />} />
                        <Route path="/engine/:id" element={<EngineView />} />
                        <Route path="/engines" element={<EnginesList />} />
                        <Route path="/about" element={<AboutView />} />
                    </Routes>
                </div>
            </div>
        </>
    )
}

export default App
