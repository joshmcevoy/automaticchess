import type { ReactNode } from "react";
import { Link } from "react-router";
import styles from "./style/GameTable.module.css"

type GameTableRow = {
    id: number | string;
    linkto: string;
    cells: ReactNode[];
}

type GameTableOptions = {
    headers: string[];
    rows: GameTableRow[];
}

function GameTable({ headers, rows }: GameTableOptions) {
    return (
        <>
            <table>
                <thead>
                    <tr>
                        {headers.map((header) => (
                            <th>{header}</th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {rows.map((row, index) => (
                        <tr key={row.id} className={ `${styles.gameTableRow} ${index % 2 === 0 ? "rowD" : "rowL"}` }>
                            {row.cells.map((cell, index) => (
                                <td key={index}>
                                    {index === 0
                                        ? (<Link
                                                to={row.linkto}
                                                className={styles.gameTableRowLink}
                                            >
                                                {cell}
                                        </Link>)
                                        : (cell)
                                    }
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}

export default GameTable;
