/**
 * explain-playground.js
 * A live, in-browser Postgres playground for the article
 * "Finding Slow Queries with EXPLAIN ANALYZE".
 *
 * Runs real Postgres (PGlite, Postgres compiled to WebAssembly) inside the
 * reader's browser. SQL stays local. The engine downloads from jsDelivr.
 *
 * Two custom elements:
 *
 *   <pg-playground></pg-playground>
 *     The setup panel: dataset size, "Start", progress, "Reset database".
 *     Put one near the top of the article.
 *
 *   <pg-run></pg-run>
 *     Turns the code block right before it into an editable SQL box with a
 *     Run button. Readers without JavaScript (RSS, cross-posts) still see the
 *     plain code block. Optional attributes:
 *       label="Run the fix"   button text (default "Run")
 *       sql="SELECT 1;"       use this SQL instead of the previous code block
 *
 * Usage (Astro .md/.mdx, plain HTML, Next.js, anything):
 *   <script type="module" src="/scripts/explain-playground.js"></script>
 *
 * The database worker starts only after a reader presses Start or Run.
 */

const CONFIG = Object.assign(
  {
    sizes: [
      { rows: 500000, label: 'Standard: 500,000 orders (recommended)' },
      { rows: 200000, label: 'Light: 200,000 orders (phones, older laptops)' },
    ],
    chunk: 50000,
  },
  window.EXPLAIN_PLAYGROUND || {},
);

/* ------------------------------------------------------------------ */
/* Seed data. Fixed data does not guarantee identical planner choices. */
/* ------------------------------------------------------------------ */

const SCHEMA_SQL = `
CREATE TABLE customers (
  id    int PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL
);
CREATE TABLE orders (
  id          bigserial PRIMARY KEY,
  customer_id int NOT NULL,
  status      text NOT NULL,
  total       numeric(10,2) NOT NULL,
  created_at  timestamptz NOT NULL
);
SELECT setseed(0.42);
INSERT INTO customers
SELECT g, 'Customer ' || g, 'customer' || g || '@example.com'
FROM generate_series(1, 50000) g;
`;

const ordersChunkSql = (n) => `
INSERT INTO orders (customer_id, status, total, created_at)
SELECT floor(random() * 50000)::int + 1,
       CASE WHEN random() < 0.9 THEN 'delivered' ELSE 'shipped' END,
       round((random() * 20000)::numeric, 2),
       timestamptz '2026-12-01' - random() * interval '3 years'
FROM generate_series(1, ${n});
`;

/* ------------------------------------------------------------------ */
/* Shared database controller                                          */
/* ------------------------------------------------------------------ */

function createDatabase() {
  const worker = new Worker(
    new URL('./explain-playground-worker.js', import.meta.url),
    {
      type: 'module',
      credentials: 'omit',
    },
  );
  const pending = new Map();
  let nextId = 0;
  const close = () => {
    worker.terminate();
    for (const { reject } of pending.values())
      reject(new Error('Database closed.'));
    pending.clear();
  };
  worker.addEventListener('message', ({ data }) => {
    const request = pending.get(data.id);
    if (!request) return;
    pending.delete(data.id);
    if (data.error) request.reject(new Error(data.error));
    else request.resolve(data.results);
  });
  worker.addEventListener('error', (event) => {
    for (const { reject } of pending.values()) {
      reject(new Error(event.message || 'Could not load the database worker.'));
    }
    close();
  });
  const exec = (sql) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      worker.postMessage({ id, sql });
    });
  return { exec, waitReady: exec(null), close };
}

const ctl = {
  db: null,
  status: 'idle', // idle | loading | ready | error
  message: '',
  progress: 0,
  rows: null,
  starting: null,
  resetting: false,
  queue: Promise.resolve(),
  listeners: new Set(),

  defaultRows() {
    const lowMemory =
      (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
      window.matchMedia('(max-width: 640px)').matches;
    return lowMemory
      ? CONFIG.sizes[CONFIG.sizes.length - 1].rows
      : CONFIG.sizes[0].rows;
  },

  set(patch) {
    Object.assign(this, patch);
    this.listeners.forEach((fn) => fn(this));
  },

  ensure(rows) {
    if (this.db && this.status === 'ready') return Promise.resolve(this.db);
    if (!this.starting)
      this.starting = this.start(
        rows || this.selectedRows || this.defaultRows(),
      ).catch((error) => {
        this.starting = null;
        throw error;
      });
    return this.starting;
  },

  async start(rows) {
    let db;
    try {
      this.set({
        status: 'loading',
        progress: 0,
        rows,
        message: 'Downloading Postgres (about 3 MB)…',
      });
      db = createDatabase();
      await db.waitReady;

      this.set({
        message: 'Creating tables and 50,000 customers…',
        progress: 0.03,
      });
      await db.exec(SCHEMA_SQL);

      for (let done = 0; done < rows; done += CONFIG.chunk) {
        const n = Math.min(CONFIG.chunk, rows - done);
        await db.exec(ordersChunkSql(n));
        const p = (done + n) / rows;
        this.set({
          message: `Adding orders… ${(done + n).toLocaleString()} of ${rows.toLocaleString()}`,
          progress: 0.03 + p * 0.9,
        });
        if (globalThis.scheduler?.yield) await globalThis.scheduler.yield();
        else await new Promise((r) => setTimeout(r, 0));
      }

      this.set({ message: 'Collecting table statistics…', progress: 0.96 });
      await db.exec('ANALYZE;');

      this.db = db;
      this.set({
        status: 'ready',
        progress: 1,
        message: `Ready: ${rows.toLocaleString()} orders and 50,000 customers, running in your browser.`,
      });
      return db;
    } catch (err) {
      db?.close();
      this.set({
        status: 'error',
        message: `Could not start the playground: ${err.message || err}`,
      });
      throw err;
    }
  },

  reset(rows) {
    if (this.resetting || this.status === 'loading') return this.starting;
    this.set({ resetting: true });
    const job = this.queue
      .then(async () => {
        const old = this.db;
        this.db = null;
        this.starting = null;
        this.set({ status: 'idle', message: '' });
        document.dispatchEvent(new CustomEvent('pg-playground:reset'));
        old?.close();
        return this.ensure(rows);
      })
      .finally(() => this.set({ resetting: false }));
    this.queue = job.catch(() => {});
    return job;
  },

  run(sql) {
    // Serialize queries: PGlite is a single connection.
    const job = this.queue.then(async () => {
      const db = await this.ensure();
      const t0 = performance.now();
      const results = await db.exec(sql);
      return { results, ms: performance.now() - t0 };
    });
    this.queue = job.catch(() => {});
    return job;
  },
};

/* ------------------------------------------------------------------ */
/* Rendering helpers                                                   */
/* ------------------------------------------------------------------ */

const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

// Things the article teaches readers to look for get highlighted.
const HIGHLIGHTS = [
  /Seq Scan/g,
  /Rows Removed by Filter: \d{4,}/g,
  /Sort Method: external merge\s+Disk: \d+kB/g,
  /loops=\d{3,}/g,
  /Nested Loop/g,
  /(?:Bitmap )?Index (?:Only )?Scan(?: Backward)?/g,
  /Hash Join/g,
];

function renderPlan(lines) {
  let html = esc(lines.join('\n'));
  html = html.replace(
    /(Execution Time: [\d.]+ ms)/,
    '<strong class="pgp-total">$1</strong>',
  );
  for (const re of HIGHLIGHTS)
    html = html.replace(re, (m) => `<mark>${m}</mark>`);
  return `<pre class="pgp-plan">${html}</pre>`;
}

function renderTable(r) {
  const cols = r.fields.map((f) => f.name);
  const rows = r.rows.slice(0, 20);
  const head = cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('');
  const body = rows
    .map(
      (row) =>
        `<tr>${cols.map((c) => `<td>${esc(row[c] instanceof Date ? row[c].toISOString() : row[c])}</td>`).join('')}</tr>`,
    )
    .join('');
  const more =
    r.rows.length > 20
      ? `<p class="pgp-note">Showing 20 of ${r.rows.length.toLocaleString()} rows.</p>`
      : '';
  return `<div class="pgp-table-wrap"><table class="pgp-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>${more}`;
}

function renderResults(results, ms) {
  const parts = [];
  for (const r of results) {
    if (r.fields.length === 1 && r.fields[0].name === 'QUERY PLAN') {
      parts.push(renderPlan(r.rows.map((x) => x['QUERY PLAN'])));
    } else if (r.fields.length && r.rows.length) {
      parts.push(renderTable(r));
    }
  }
  const affected = results.reduce((n, r) => n + (r.affectedRows || 0), 0);
  const done = affected
    ? `Done: ${affected.toLocaleString()} rows affected in ${fmtMs(ms)}.`
    : `Done in ${fmtMs(ms)}.`;
  if (!parts.length) parts.push(`<p class="pgp-ok">✓ ${done}</p>`);
  else parts.push(`<p class="pgp-note">Ran in ${fmtMs(ms)}.</p>`);
  return parts.join('');
}

// Some highlighters (e.g. Expressive Code) render each line as its own
// element with no newline characters, so rebuild the lines.
function codeText(pre) {
  const lines = pre.querySelectorAll('.ec-line, .line');
  if (lines.length > 1 && !pre.textContent.includes('\n')) {
    return Array.from(lines, (l) => l.textContent).join('\n');
  }
  return pre.textContent;
}

const fmtMs = (ms) =>
  ms >= 1000
    ? `${(ms / 1000).toFixed(1)} s`
    : `${Math.max(1, Math.round(ms))} ms`;

/* ------------------------------------------------------------------ */
/* <pg-playground>: setup panel                                        */
/* ------------------------------------------------------------------ */

class PgPlayground extends HTMLElement {
  connectedCallback() {
    if (this._init) return;
    this._init = true;
    injectStyles();
    const def = ctl.defaultRows();
    ctl.selectedRows = def;
    this.classList.add('pgp', 'pgp-setup');
    this.innerHTML = `
      <div class="pgp-setup-head">
        <span class="pgp-badge">Live playground</span>
        <p class="pgp-setup-text">Run every example in this article against a real Postgres database.
        SQL stays in your browser. The engine downloads from jsDelivr after you start.
        Plans and timings can differ from the examples. Dataset changes take effect after a reset.</p>
      </div>
      <div class="pgp-setup-row">
        <label class="pgp-size">
          <span>Dataset</span>
          <select>${CONFIG.sizes.map((s) => `<option value="${s.rows}" ${s.rows === def ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select>
        </label>
        <button type="button" class="pgp-btn pgp-primary" data-act="start">Start playground</button>
        <button type="button" class="pgp-btn" data-act="reset" hidden>Reset database</button>
      </div>
      <progress class="pgp-progress" max="1" value="0" aria-label="Database setup progress" hidden></progress>
      <p class="pgp-status" role="status" aria-live="polite"></p>`;

    this.$select = this.querySelector('select');
    this.$start = this.querySelector('[data-act="start"]');
    this.$reset = this.querySelector('[data-act="reset"]');
    this.$progress = this.querySelector('.pgp-progress');
    this.$status = this.querySelector('.pgp-status');

    this.$select.addEventListener(
      'change',
      () => (ctl.selectedRows = Number(this.$select.value)),
    );
    this.$start.addEventListener('click', () =>
      ctl.ensure(Number(this.$select.value)).catch(() => {}),
    );
    this.$reset.addEventListener('click', () =>
      ctl.reset(Number(this.$select.value)).catch(() => {}),
    );

    this._update = (c) => this.update(c);
    ctl.listeners.add(this._update);
    this.update(ctl);
  }

  disconnectedCallback() {
    ctl.listeners.delete(this._update);
  }

  update(c) {
    const loading = c.status === 'loading';
    this.$start.hidden = c.status === 'ready';
    this.$start.disabled = loading;
    this.$start.textContent =
      c.status === 'error'
        ? 'Try again'
        : loading
          ? 'Starting…'
          : 'Start playground';
    this.$reset.hidden = c.status !== 'ready';
    this.$reset.disabled = c.resetting;
    this.$select.disabled = loading;
    this.$progress.hidden = !loading;
    this.$progress.value = c.progress;
    this.$status.textContent =
      c.message || 'Takes about 5–10 seconds to set up.';
    this.$status.classList.toggle('pgp-error', c.status === 'error');
    this.$status.classList.toggle('pgp-ready', c.status === 'ready');
  }
}

/* ------------------------------------------------------------------ */
/* <pg-run>: runnable SQL box                                          */
/* ------------------------------------------------------------------ */

class PgRun extends HTMLElement {
  connectedCallback() {
    if (this._init) return;
    this._init = true;
    injectStyles();

    let sql = this.getAttribute('sql');
    if (!sql) {
      // Markdown renderers often wrap <pg-run> in a <p>; look past it.
      let anchor = this;
      if (
        !this.previousElementSibling &&
        this.parentElement &&
        this.parentElement.matches('p')
      ) {
        anchor = this.parentElement;
      }
      const prev = anchor.previousElementSibling;
      const pre =
        prev && (prev.matches('pre') ? prev : prev.querySelector('pre'));
      if (pre) {
        sql = codeText(pre).replace(/\s+$/, '');
        prev.classList.add('pgp-replaced'); // hide the code block (or its wrapper)
      }
    }
    this.original = (sql || '').trim();
    const label = this.getAttribute('label') || 'Run';

    this.classList.add('pgp', 'pgp-run');
    this.innerHTML = `
      <textarea class="pgp-sql" spellcheck="false" aria-label="SQL to run"></textarea>
      <div class="pgp-run-row">
        <button type="button" class="pgp-btn pgp-primary" data-act="run"><span aria-hidden="true">▶</span> ${esc(label)}</button>
        <button type="button" class="pgp-btn pgp-ghost" data-act="restore" hidden>Undo my edits</button>
        <span class="pgp-run-status" role="status" aria-live="polite"></span>
      </div>
      <div class="pgp-out" role="region" aria-label="Query results"></div>`;

    this.$sql = this.querySelector('textarea');
    this.$run = this.querySelector('[data-act="run"]');
    this.$restore = this.querySelector('[data-act="restore"]');
    this.$status = this.querySelector('.pgp-run-status');
    this.$out = this.querySelector('.pgp-out');

    this.$sql.value = this.original;
    this.fit();
    this.$sql.addEventListener('input', () => {
      this.fit();
      this.$restore.hidden = this.$sql.value.trim() === this.original;
    });
    this.$sql.addEventListener('keydown', (e) => {
      if (!e.isComposing && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        this.run();
      }
    });
    this.$restore.addEventListener('click', () => {
      this.$sql.value = this.original;
      this.$restore.hidden = true;
      this.fit();
    });
    this.$run.addEventListener('click', () => this.run());

    this._onReset = () => {
      this.$out.innerHTML = '';
      this.$status.textContent = '';
    };
    document.addEventListener('pg-playground:reset', this._onReset);
  }

  disconnectedCallback() {
    document.removeEventListener('pg-playground:reset', this._onReset);
  }

  fit() {
    this.$sql.style.height = 'auto';
    this.$sql.style.height = `${this.$sql.scrollHeight + 2}px`;
  }

  async run() {
    if (this.$run.disabled) return;
    const sql = this.$sql.value.trim();
    if (!sql) return;
    this.$run.disabled = true;
    this.$out.innerHTML = '';
    this.$out.setAttribute('aria-busy', 'true');
    this.$status.textContent =
      ctl.status === 'ready' ? 'Running…' : 'Starting the playground first…';
    try {
      const { results, ms } = await ctl.run(sql);
      this.$out.innerHTML = renderResults(results, ms);
      this.$status.textContent = 'Query complete.';
    } catch (err) {
      this.$status.textContent = '';
      this.$out.innerHTML = `<p class="pgp-error">${esc(err.message || err)}</p>`;
    } finally {
      this.$run.disabled = false;
      this.$out.setAttribute('aria-busy', 'false');
    }
  }
}

/* ------------------------------------------------------------------ */
/* Styles. Override any --pgp-* variable from your site's CSS.         */
/* ------------------------------------------------------------------ */

function injectStyles() {
  if (document.getElementById('pgp-styles')) return;
  const style = document.createElement('style');
  style.id = 'pgp-styles';
  style.textContent = `
  .pgp {
    --pgp-fg: var(--text, #0e1116); --pgp-muted: var(--muted, #5b6472);
    --pgp-bg: var(--surface, #ffffff); --pgp-code-bg: var(--pill, #f6f7f9);
    --pgp-border: var(--border, #d9dde3); --pgp-accent: var(--btn-bg, #0e1116);
    --pgp-accent-fg: var(--btn-text, #ffffff);
    --pgp-mark-bg: var(--amber, #e9a23b); --pgp-mark-fg: #0e1116;
    --pgp-ok: light-dark(#1a7f37, #3fb950); --pgp-err: light-dark(#c62828, #ff7b72);
    --pgp-radius: 10px; --pgp-mono: var(--font-mono, ui-monospace, monospace);
    display: block; min-width: 0; color: var(--pgp-fg); font: inherit; margin: 1rem 0 1.5rem;
  }
  .pgp-replaced { display: none !important; }
  .pgp-setup { border: 1px solid var(--pgp-border); border-radius: var(--pgp-radius); padding: 1rem 1.1rem; background: var(--pgp-bg); }
  .pgp-badge { display: inline-block; font-size: .75rem; font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
    border: 1px solid var(--pgp-border); border-radius: 999px; padding: .15rem .6rem; }
  .pgp-setup-text { margin: .6rem 0 .9rem; color: var(--pgp-muted); }
  .pgp-setup-row { display: flex; flex-wrap: wrap; gap: .6rem; align-items: end; }
  .pgp-size { display: flex; min-width: 0; flex-direction: column; gap: .25rem; font-size: .85rem; color: var(--pgp-muted); flex: 1 1 16rem; }
  .pgp-size select { max-width: 100%; font: inherit; color: var(--pgp-fg); background: var(--pgp-code-bg); border: 1px solid var(--pgp-border);
    border-radius: 8px; padding: .45rem .5rem; }
  .pgp-btn { font: inherit; font-size: .9rem; font-weight: 600; cursor: pointer; border-radius: 8px; padding: .5rem .9rem;
    border: 1px solid var(--pgp-border); background: var(--pgp-bg); color: var(--pgp-fg); }
  .pgp-btn:hover:not(:disabled) { border-color: var(--pgp-fg); }
  .pgp-btn:disabled { opacity: .55; cursor: progress; }
  .pgp-btn:focus-visible, .pgp-sql:focus-visible, .pgp-size select:focus-visible { outline: 2px solid var(--pgp-fg); outline-offset: 2px; }
  .pgp-primary { background: var(--pgp-accent); color: var(--pgp-accent-fg); border-color: var(--pgp-accent); }
  .pgp-ghost { background: transparent; border-color: transparent; color: var(--pgp-muted); font-weight: 500; }
  .pgp-progress { width: 100%; height: 6px; accent-color: var(--pgp-accent); margin-top: .9rem; }
  .pgp-status { margin: .6rem 0 0; font-size: .875rem; color: var(--pgp-muted); }
  .pgp-status.pgp-ready { color: var(--pgp-ok); }
  .pgp-sql { box-sizing: border-box; width: 100%; resize: vertical; min-height: 3rem; font-family: var(--pgp-mono); font-size: .875rem;
    line-height: 1.5; tab-size: 2; color: var(--pgp-fg); background: var(--pgp-code-bg); border: 1px solid var(--pgp-border);
    border-radius: var(--pgp-radius); padding: .8rem 1rem; overflow: auto; }
  .pgp-run-row { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin-top: .5rem; }
  .pgp-run-status { font-size: .85rem; color: var(--pgp-muted); }
  .pgp-out:not(:empty) { margin-top: .6rem; }
  .pgp-plan { margin: 0; font-family: var(--pgp-mono); font-size: .8rem; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere;
    background: var(--pgp-code-bg); border: 1px solid var(--pgp-border); border-left: 3px solid var(--pgp-accent);
    border-radius: var(--pgp-radius); padding: .8rem 1rem; color: var(--pgp-fg); }
  .pgp-plan mark { background: var(--pgp-mark-bg); color: var(--pgp-mark-fg); border-radius: 3px; padding: 0 .15em; }
  .pgp-total { font-weight: 700; }
  .pgp-note { margin: .4rem 0 0; font-size: .8rem; color: var(--pgp-muted); }
  .pgp-ok { margin: 0; font-size: .9rem; color: var(--pgp-ok); }
  .pgp-error { margin: .4rem 0 0; font-size: .9rem; color: var(--pgp-err); white-space: pre-wrap; }
  .pgp-table-wrap { overflow-x: auto; border: 1px solid var(--pgp-border); border-radius: var(--pgp-radius); }
  .pgp-table { border-collapse: collapse; width: 100%; font-family: var(--pgp-mono); font-size: .8rem; }
  .pgp-table th, .pgp-table td { text-align: left; padding: .35rem .7rem; border-bottom: 1px solid var(--pgp-border); white-space: nowrap; }
  .pgp-table th { background: var(--pgp-code-bg); }
  `;
  document.head.appendChild(style);
}

if (!customElements.get('pg-playground'))
  customElements.define('pg-playground', PgPlayground);
if (!customElements.get('pg-run')) customElements.define('pg-run', PgRun);

export { ctl as playground };
