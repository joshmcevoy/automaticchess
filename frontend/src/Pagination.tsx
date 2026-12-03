import { useSearchParams, Link } from "react-router";
import styles from './style/GameHistoryView.module.css';

function Pagination<T>({ title, subtitle, data, dataCount, renderTable }: {
    title?: string;
    subtitle?: string;
    data: T[] | null;
    dataCount: number;
    renderTable: (data: T[]) => React.ReactNode
}) {
    const [params, setParams] = useSearchParams();

    if (data == null) return;

    const pageNum = Number(params.get("page"));
    const page = Number.isNaN(pageNum) ? 0 : pageNum;
    const lastPage = Math.ceil(dataCount / data.length);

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
            <div className="pageTitleBanner">
                <div className="left">
                    {title && <h2>{title}</h2>}
                    {subtitle && <h3 className="subtitle">{ subtitle }</h3>}
                </div>
                <div className="right">
                    <p>{ renderPagination() }</p>
                </div>
            </div>

            <div className="games">
                { renderTable(data) }
            </div>
        </>
    );
}

export default Pagination;
