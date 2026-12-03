import React from "react";
import styles from "./Trigger.module.scss";

/**
 * Visually hidden live region announcing chip removals. Rendered outside the toggle button so it
 * never becomes part of the trigger's accessible name, and always mounted (an element inserted at
 * the same time as its text is unreliably announced).
 */
const ChipRemovalAnnouncer = ({ message }: { message: string }) => (
  <span role="status" aria-live="polite" aria-atomic="true" className={styles.visuallyHidden}>
    {message}
  </span>
);

export default ChipRemovalAnnouncer;
