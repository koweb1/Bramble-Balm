import { getAdminDb } from "../lib/firebase-admin";

async function main() {
  const started = Date.now();
  const snapshot = await getAdminDb()
    .collection("products")
    .where("active", "==", true)
    .get();

  console.log(
    `OK: read ${snapshot.size} products in ${Date.now() - started} ms`,
  );
}

main().catch((error) => {
  console.error("FAILED:", error);
  process.exit(1);
});
