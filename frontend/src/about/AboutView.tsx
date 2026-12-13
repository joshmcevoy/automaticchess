import { PROJ_NAME } from "../config";
import Markdown from "react-markdown";
import aboutMarkdown from './about.md?raw';
import styles from './AboutView.module.css';

function ContentPane() {

    return (
        <div className={styles.contentPane}>
            <h4>Content</h4>
            <hr className={ styles.contentDivider } />
            <p>1. Overview</p>
            <p>2. Technical details</p>
        </div>
    )

}

function AboutView() {

    return (
        <div className={styles.aboutContent}>
            <h1>About { PROJ_NAME }</h1>
            <Markdown>{aboutMarkdown}</Markdown>
        </div>
    )

}

export default AboutView;
