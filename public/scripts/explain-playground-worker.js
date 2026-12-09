const database =
  import('https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.1/dist/index.js').then(
    ({ PGlite }) => PGlite.create(),
  );

self.addEventListener('message', async ({ data: { id, sql } }) => {
  try {
    const db = await database;
    const results = sql === null ? [] : await db.exec(sql);
    self.postMessage({ id, results });
  } catch (error) {
    self.postMessage({ id, error: error.message || String(error) });
  }
});
