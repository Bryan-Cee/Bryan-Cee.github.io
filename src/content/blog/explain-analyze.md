---
title: 'Finding slow queries with EXPLAIN ANALYZE (and when to ask an AI)'
excerpt: 'Read Postgres query plans, investigate missing indexes and stale statistics, and use AI to help without guessing. Includes a live playground.'
date: 2026-12-09
topic: 'Developer tools'
featured: false
draft: false
playground: true
videoId: '5g_KPD0Jik8'
cover: '../../assets/blog/explain-analyze.svg'
coverAlt: 'Illustrative query inspector: a sequential scan reads 500,000 orders and filters out 499,991 to return nine. Example execution time: 41.506 milliseconds.'
---

Is one page in your app slow, and you can't figure out why? The code looks fine. Nothing changed. But users are waiting, and you're guessing.

Or maybe nothing is slow yet. As your data grows, a query that used to take a few milliseconds can start reading half a million rows just to return nine. One possible cause is a database query doing far more work than it needs to. The good news is that your database can show you the work it did. This post shows you how to use `EXPLAIN ANALYZE`, investigate three common problems it reveals, and ask an AI for help when the output gets too big to read.

**There's a real Postgres database on this page.** It runs in your browser, so you can run every example yourself and watch slow queries get fast.

<pg-playground></pg-playground>

The standard dataset has two tables: `orders` (500,000 rows) and `customers` (50,000 rows). Phones default to a lighter 200,000-order dataset. Run the boxes in order. If things get messy, press **Reset database**.

Postgres downloads from jsDelivr only after you press **Start playground** or **Run**. SQL and sample data stay in the browser. The database uses memory, not a production connection, and disappears when you leave the page.

<p id="article-link-note">Links in this article open in a new tab.</p>

**No JavaScript?** The code examples still appear below. You can run them in a disposable local database using the sample download near the end.

The plans below are example output from the supplied walkthrough, not a performance promise. Row counts, estimates, timings, and even plan choices can differ with the dataset, Postgres version, and machine.

---

## What EXPLAIN ANALYZE actually is

Before a database runs your query, it **makes a plan**: which table to read first, whether to use an index, and how to join tables.

Think of Google Maps. Before you start a journey, it shows you a route and says it'll take 20 minutes. That's the **plan**. Then you actually start the drive, an unexpected traffic jam hits you, and now the journey takes 55 minutes. That's **reality**.

- **`EXPLAIN`** shows you the plan only. It is the database's guess, and the query does not run.
- **`EXPLAIN ANALYZE`** runs the query for real and shows you the plan **plus what actually happened**: how long each step took and how many rows each step produced.

The gap between the guess and reality is where slow queries hide. Put it in front of any query:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total, created_at
FROM orders
WHERE customer_id = 4821;
```

<pg-run></pg-run>

**Before trying this on your own database:** `ANALYZE` executes the query. Use a disposable database for these exercises. The warning below explains what that means for writes.

---

## How to read the output: four things

Here is the first line of what you just ran:

```
Seq Scan on orders  (cost=0.00..10417.00 rows=11 width=23) (actual time=14.329..41.298 rows=9.00 loops=1)
```

The first brackets are the **estimate** (the plan). The second are the **actual** result (reality). Focus on four things:

| What to look at                                                              | What it means                                                                | What to watch for                                |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| **Step name** (`Seq Scan`, `Index Scan`, `Sort`, `Hash Join`, `Nested Loop`) | The kind of work the database did                                            | `Seq Scan` on a big table, `Sort` that uses disk |
| **`actual time=A..B`**                                                       | Average milliseconds per loop until the first row (`A`) and completion (`B`) | Large times or many repetitions                  |
| **`rows`**                                                                   | How many rows the step produced                                              | Estimated rows very different from actual rows   |
| **`loops`**                                                                  | How many times the step ran                                                  | Big numbers. Time is _per loop_, so multiply     |

Loops catch a lot of people. A step with `actual time=0.002..0.002` and `loops=50000` accounts for roughly 0.002 × 50,000 = **100 ms** of repeated work. Times are rounded, so this is an approximation.

**Read from the inside out.** Follow the most indented nodes toward their parents to understand how rows flow through the plan. This is a dependency tree, not a strict timeline. Parent timings include work in their children, so don't add all the node times together. `Execution Time` at the bottom reports server execution time, not your application's full request latency.

The `cost` numbers are planner units, not milliseconds. `Buffers:` lines describe buffer activity, such as cache hits and reads. And actual `rows=9.00` means an average of 9 rows produced per loop, not necessarily every row inspected.

---

## Example 1: The missing index

**The situation:** A "My Orders" page loads one customer's orders. Here's the full output of the query above:

```
Seq Scan on orders  (cost=0.00..10417.00 rows=11 width=23) (actual time=14.329..41.298 rows=9.00 loops=1)
  Filter: (customer_id = 4821)
  Rows Removed by Filter: 499991
  Buffers: shared hit=8333 dirtied=1 written=1
Planning:
  Buffers: shared hit=30
Planning Time: 0.397 ms
Execution Time: 41.506 ms
```

**What it's telling you:**

- `Seq Scan` means the database read the **whole table**, row by row.
- `Rows Removed by Filter: 499991` means it read half a million rows and threw almost all of them away, just to return 9.

41 ms sounds fine, but with millions of rows and many users loading this page at once, it adds up fast.

**The fix:** add an index on the column you filter by.

```sql
CREATE INDEX idx_orders_customer_id ON orders (customer_id);
```

<pg-run label="Run the fix"></pg-run>

Now run the same query again:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total, created_at
FROM orders
WHERE customer_id = 4821;
```

<pg-run></pg-run>

_(From here on, I've hidden the `Buffers` and `Planning` lines to keep things short.)_

```
Bitmap Heap Scan on orders  (cost=4.51..46.95 rows=11 width=23) (actual time=0.095..0.114 rows=9.00 loops=1)
  Recheck Cond: (customer_id = 4821)
  Heap Blocks: exact=9
  ->  Bitmap Index Scan on idx_orders_customer_id  (cost=0.00..4.50 rows=11 width=0) (actual time=0.073..0.074 rows=9.00 loops=1)
        Index Cond: (customer_id = 4821)
Execution Time: 0.144 ms
```

In this example, execution goes from **41 ms to 0.14 ms**, almost 300 times faster. Your measurements will differ. The important change is that the plan no longer scans and filters almost the whole table.

A **Bitmap Index Scan** is an index lookup in two steps: the index finds where the 9 rows live, then the `Bitmap Heap Scan` fetches just those pages.

**Rule of thumb:** `Seq Scan` on a big table + a huge `Rows Removed by Filter` = you're probably missing an index. (On a small table, or when you need most of the rows anyway, a `Seq Scan` can be the fastest option.)

> On a live Postgres server, consider `CREATE INDEX CONCURRENTLY` to avoid blocking normal writes during the build. It takes more work, can wait for transactions, and cannot run inside a transaction block. Check your migration tooling and the <a href="https://www.postgresql.org/docs/18/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY" target="_blank" rel="noopener noreferrer" aria-describedby="article-link-note">operational caveats</a>.

---

## Example 2: The database guessed wrong

**The situation:** Last night, your team imported 50,000 pending orders. This morning, the "pending orders" report is slower than it should be. Simulate the import first:

```sql
INSERT INTO orders (customer_id, status, total, created_at)
SELECT floor(random() * 50000)::int + 1,
       'pending',
       round((random() * 20000)::numeric, 2),
       timestamptz '2026-12-01' - random() * interval '2 days'
FROM generate_series(1, 50000);
```

<pg-run label="Run the import"></pg-run>

Now the report:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT o.id, o.total, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'pending';
```

<pg-run></pg-run>

```
Nested Loop  (cost=0.29..11467.76 rows=1 width=29) (actual time=40.239..189.690 rows=50000.00 loops=1)
  ->  Seq Scan on orders o  (cost=0.00..11459.45 rows=1 width=19) (actual time=40.024..63.530 rows=50000.00 loops=1)
        Filter: (status = 'pending'::text)
        Rows Removed by Filter: 500000
  ->  Index Scan using customers_pkey on customers c  (cost=0.29..8.31 rows=1 width=18) (actual time=0.002..0.002 rows=1.00 loops=50000)
        Index Cond: (id = o.customer_id)
Execution Time: 201.851 ms
```

**What it's telling you:**

- The database **estimated 1** pending order. It **actually found 50,000**.
- Expecting 1, it chose a `Nested Loop`: for each order, look up the customer. That's perfect for 1 row, but `loops=50000` shows it did that lookup fifty thousand times.

The database is working with **old information**. Postgres plans using statistics about each table, like how many rows have each status. When they were collected, there were no pending orders. After a big import, they stay stale until Postgres refreshes them in the background, which isn't always right away.

**The fix:** refresh the statistics yourself.

```sql
ANALYZE orders;
```

<pg-run label="Run the fix"></pg-run>

Run the report again:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT o.id, o.total, c.name
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'pending';
```

<pg-run></pg-run>

```
Hash Join  (cost=1593.00..13179.74 rows=48657 width=29) (actual time=57.802..95.824 rows=50000.00 loops=1)
  Hash Cond: (o.customer_id = c.id)
  ->  Seq Scan on orders o  (cost=0.00..11459.00 rows=48657 width=19) (actual time=34.427..46.475 rows=50000.00 loops=1)
        Filter: (status = 'pending'::text)
        Rows Removed by Filter: 500000
  ->  Hash  (cost=968.00..968.00 rows=50000 width=18) (actual time=23.321..23.324 rows=50000.00 loops=1)
        ->  Seq Scan on customers c  (cost=0.00..968.00 rows=50000 width=18) (actual time=0.029..10.872 rows=50000.00 loops=1)
Execution Time: 102.793 ms
```

The estimate (48,657) is now close to reality. The database switches to a `Hash Join`, loading all customers into memory once instead of looking them up 50,000 times, and the query takes **about half the time**. The gain is modest here because everything fits in memory. On large tables, a plan built on wrong numbers can be many times slower.

**Rule of thumb:** when estimated and actual rows are far apart, check whether statistics are stale, especially after a big import. `ANALYZE` can help, but poor estimates can also come from skewed or correlated data. It samples data and consumes resources, so don't treat it as a guaranteed or cost-free fix.

---

## Example 3: The sort that spilled to disk

**The situation:** An admin page shows the newest orders first.

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total, created_at
FROM orders
ORDER BY created_at DESC;
```

<pg-run></pg-run>

```
Sort  (cost=73804.45..75179.45 rows=550000 width=23) (actual time=545.092..688.876 rows=550000.00 loops=1)
  Sort Key: created_at DESC
  Sort Method: external merge  Disk: 20464kB
  ->  Seq Scan on orders  (cost=0.00..10084.00 rows=550000 width=23) (actual time=0.011..142.089 rows=550000.00 loops=1)
Execution Time: 768.091 ms
```

**What it's telling you:**

- `Sort Method: external merge  Disk: 20464kB` means the sort didn't fit in memory, so Postgres wrote about 20 MB to disk to finish it. Disk is much slower than memory.
- It sorted **550,000 rows** (500,000 if you skipped Example 2). The page only shows 20.

Those counts describe the standard dataset. The light dataset has fewer rows. In PGlite, the `Disk` label refers to PostgreSQL temporary files in its browser-backed filesystem, not a measurement of a production server's storage.

**The fix:** don't ask for rows you don't need, and give the database a shortcut.

```sql
CREATE INDEX idx_orders_created_at ON orders (created_at);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total, created_at
FROM orders
ORDER BY created_at DESC
LIMIT 20;
```

<pg-run label="Run the fix"></pg-run>

```
Limit  (cost=0.42..1.58 rows=20 width=23) (actual time=0.030..0.061 rows=20.00 loops=1)
  ->  Index Scan Backward using idx_orders_created_at on orders  (cost=0.42..31839.32 rows=550000 width=23) (actual time=0.028..0.053 rows=20.00 loops=1)
Execution Time: 0.119 ms
```

In this captured example, execution goes from **768 ms to 0.12 ms**. Postgres reads the newest 20 rows using the index, with no separate sort. `Index Scan Backward` means it reads the ascending index in reverse order.

**Rule of thumb:** when a sort goes to disk, ask _"do I really need all these rows?"_ Raising `work_mem`, the memory each sort can use, also helps, but fix the query first.

---

## ⚠️ One warning: it really runs the query

`EXPLAIN ANALYZE` executes your query. For an `UPDATE`, `DELETE` or `INSERT`, **the change really happens**. Wrap those in a transaction and roll it back:

```sql
BEGIN;
EXPLAIN ANALYZE
UPDATE orders SET status = 'shipped' WHERE id = 99;
ROLLBACK;

SELECT id, status FROM orders WHERE id = 99;
```

<pg-run></pg-run>

The update ran, but the rollback restores order 99's previous status. A rollback protects transactional row changes, not every possible side effect. Keep these exercises in a disposable database. `EXPLAIN ANALYZE` also adds measurement overhead, so it isn't a free way to inspect an expensive query.

---

## When to ask an AI

Real plans can be 50+ lines with five joins and steps inside steps. This is where an AI saves time.

**Ask an AI when:**

- The plan is longer than one screen
- There are three or more joins
- You already fixed the obvious thing, and it's still slow
- You can't tell which step is the real problem

### How to ask so you get a useful answer

Paste a plan with "why is this slow?" and you'll usually get a lecture about indexing. Give context, and ask for a specific _shape_ of answer. Include:

1. **Your database and version** (`SELECT version();` tells you)
2. **The query**
3. **The full `EXPLAIN (ANALYZE, BUFFERS)` output.** Paste all of it, not just the part you think matters.
4. **Table sizes and existing indexes.** In `psql`, `\d orders` shows a table's indexes.

Here is a template you can copy:

```text
I'm using PostgreSQL 17. This query is slow (about 2 seconds).
I want it under 200 ms.

Query:
[paste query]

EXPLAIN (ANALYZE, BUFFERS) output:
[paste full plan]

Table sizes and existing indexes:
[paste]

Please answer in simple English, in 3 short parts:
1. Which step is the slowest, and why, in one or two sentences.
2. The one fix I should try first, with the exact SQL.
3. What I should see in the new plan if the fix worked.
```

**"Simple English, 3 short parts"** keeps it readable. **"The one fix to try first"** stops it listing ten ideas. **"What I should see if it worked"** matters most: it lets you **check the answer yourself**. Apply the fix, rerun `EXPLAIN ANALYZE`, and compare. If the plan didn't change as promised, tell the AI what you saw.

**Try it now:** copy the Example 2 query and its "before" plan from above into the template, and see if your AI of choice spots the stale statistics.

### Before you paste

Plans can include real filter values like emails or names. Queries, schema details, and table names can also reveal sensitive information. Remove or anonymize it before sharing, and follow your company's rules on approved AI tools. Treat suggested SQL as a proposal to review, not a command to run blindly.

---

## Try it at full size

To see real-server behaviour with **2 million orders**, download <a href="/examples/explain-analyze/seed.sql" target="_blank" rel="noopener noreferrer" aria-describedby="article-link-note">the sample <code>seed.sql</code></a> into your current directory. It uses the same schema and data distribution at a larger size. Run it only against a disposable database: the seed drops and recreates its `orders` and `customers` tables.

```bash
docker run --name pg-explain -e POSTGRES_PASSWORD=demo-only -d postgres:18
docker exec -i pg-explain psql -U postgres < seed.sql
docker exec -it pg-explain psql -U postgres
```

Same lessons, bigger numbers, plus steps like `Parallel Seq Scan` and `Gather`, where the server splits work across CPU cores.

The seed disables autovacuum for the demo `orders` table so Example 2 can retain stale statistics until you run `ANALYZE`. Do not copy that setting into production.

---

## Quick cheat sheet

| You see                                                   | It usually means                             | Try this first                                                  |
| --------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| `Seq Scan` on a big table + huge `Rows Removed by Filter` | Missing index                                | Add an index on the filtered column                             |
| Estimated `rows` far from actual `rows`                   | Possibly stale statistics or a poor estimate | Check statistics freshness, then consider `ANALYZE table_name;` |
| High `loops` on an inner step                             | Nested Loop running too many times           | Fix estimates first, then check join indexes                    |
| `Sort Method: external merge  Disk:`                      | Sort too big for memory                      | Add `LIMIT`, add an index on the sort column                    |
| Plan longer than your screen                              | Hard to spot by eye                          | Ask an AI with the template above                               |

---

## Wrapping up

Slow queries feel less mysterious when you ask the database to show its work. A missing index, stale statistics, or a query fetching more rows than the page needs are useful places to investigate. When the plan gets too big to read, an AI can be a second pair of eyes, as long as you give it context, ask for a simple answer, and check the result yourself.

## Further reading

- <a href="https://www.postgresql.org/docs/18/using-explain.html" target="_blank" rel="noopener noreferrer" aria-describedby="article-link-note">PostgreSQL: using EXPLAIN</a>
- <a href="https://www.postgresql.org/docs/18/sql-explain.html" target="_blank" rel="noopener noreferrer" aria-describedby="article-link-note">PostgreSQL: EXPLAIN options and execution caveats</a>
- <a href="https://www.postgresql.org/docs/18/planner-stats.html" target="_blank" rel="noopener noreferrer" aria-describedby="article-link-note">PostgreSQL: statistics used by the planner</a>
- <a href="https://pglite.dev/docs/" target="_blank" rel="noopener noreferrer" aria-describedby="article-link-note">PGlite: browser-based Postgres</a>
