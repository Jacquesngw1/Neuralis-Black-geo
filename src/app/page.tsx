import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <h1>Neuralis Black Geo</h1>
      <p>Next.js 15 SaaS starter ready for local dev, CI, and Vercel.</p>
      <p>
        Test the API route by sending a POST request to{" "}
        <code className={styles.code}>/api/audit</code>.
      </p>
    </main>
  );
}
