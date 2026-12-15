import { PROJ_NAME } from "../config";
import Markdown from "react-markdown";
import aboutMarkdown from './about.md?raw';
import styles from './AboutView.module.css';

function AboutView() {

    return (
        <div className={styles.aboutContent}>
            <h1>About { PROJ_NAME }</h1>
            <Markdown>{aboutMarkdown}</Markdown>
        </div>
    )

}

export default AboutView;
