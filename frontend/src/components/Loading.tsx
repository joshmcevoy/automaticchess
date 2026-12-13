import styles from "./style/Loading.module.css";

function Loading() {
    return (
        <div className={styles.loadingParent}>
            <h3 className={styles.loadingText}>Loading...</h3>
        </div>
    );
}

export default Loading;
