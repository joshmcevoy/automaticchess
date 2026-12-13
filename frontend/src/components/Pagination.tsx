import { useSearchParams, Link } from "react-router";
import styles from './style/Pagination.module.css';
import Loading from "./Loading";

type PaginationOptions = {
    title?: string;
    subtitle?: string;
    data: T[] | null;
    dataCount: number;
    renderTable: (data: T[]) => React.ReactNode
}

function Pagination<T>({ title, subtitle, data, dataCount, renderTable }: PaginationOptions) {
    const [params] = useSearchParams();

    const pageNum = Number(params.get("page"));
    const page = Number.isNaN(pageNum) ? 0 : pageNum;
    const lastPage = Math.ceil(dataCount / (data?.length ?? 1));

    function renderPagination() {
        if (data === null) return;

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
                    {subtitle && data && <h3 className="subtitle">{ subtitle }</h3>}
                </div>
                <div className="right">
                    <p>{ renderPagination() }</p>
                </div>
            </div>

            <div className="games">
                {
                    data !== null
                        ? renderTable(data)
                        : <Loading />
                }
            </div>
            <div className="pageTitleBanner" style={{ border: "none" }}>
                <div className="left">
                </div>
                <div className="right">
                    <p>{ renderPagination() }</p>
                </div>
            </div>
        </>
    );
}

export default Pagination;
