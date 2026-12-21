const { Pool } = require("pg");
const bcrypt = require("bcryptjs");

const DEFAULT_ADMIN = {
  full_name: "Admin",
  phone: "+998901234567"
};
const MIN_ADMIN_PASSWORD_LENGTH = 10;
// The former built-in default; warn while the admin account still uses it.
const OLD_DEFAULT_PASSWORD = "Admin123";

// The admin password comes only from the ADMIN_PASSWORD env variable. Without it an
// existing admin account is left untouched and no new one is created.
async function ensureAdmin(dbApi, env = process.env) {
  const password = String(env.ADMIN_PASSWORD || "").trim();
  const admin = await dbApi.get("SELECT id, password_hash, is_admin FROM users WHERE phone = ?", [DEFAULT_ADMIN.phone]);
  const hash = String(admin?.password_hash || "");

  if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
    if (password) {
      console.warn(`[admin] ADMIN_PASSWORD rejected: use at least ${MIN_ADMIN_PASSWORD_LENGTH} characters`);
    }
    if (!admin) {
      console.warn("[admin] no admin account: set ADMIN_PASSWORD and restart");
    } else if (hash && (await bcrypt.compare(OLD_DEFAULT_PASSWORD, hash))) {
      console.warn("[admin] SECURITY: admin still has the old public password. Set ADMIN_PASSWORD and restart.");
    }
    return;
  }

  if (admin?.is_admin && hash && (await bcrypt.compare(password, hash))) return;

  await dbApi.run(
    `
      INSERT INTO users (full_name, phone, password_hash, is_admin)
      VALUES (?, ?, ?, TRUE)
      ON CONFLICT (phone) DO UPDATE SET
        password_hash = EXCLUDED.password_hash,
        is_admin = TRUE,
        password_reset_required = FALSE,
        must_change_password = FALSE
    `,
    [DEFAULT_ADMIN.full_name, DEFAULT_ADMIN.phone, await bcrypt.hash(password, 10)]
  );
  // Sign out everyone who used the previous password.
  if (admin) await dbApi.run("UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = ?", [admin.id]);
  console.log(`[admin] admin password set from ADMIN_PASSWORD (phone: ${DEFAULT_ADMIN.phone})`);
}

function toPgSql(sql) {
  // Convert sqlite-style "?" placeholders to Postgres "$1..$n" placeholders.
  // Keeps it minimal so we don't have to rewrite every query.
  let idx = 0;
  let out = "";
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    const prev = i > 0 ? sql[i - 1] : "";

    if (!inDouble && ch === "'" && prev !== "\\") inSingle = !inSingle;
    if (!inSingle && ch === '"' && prev !== "\\") inDouble = !inDouble;

    if (!inSingle && !inDouble && ch === "?") {
      idx += 1;
      out += `$${idx}`;
      continue;
    }
    out += ch;
  }
  return out;
}

function openDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("Missing DATABASE_URL (PostgreSQL connection string)");

  const pool = new Pool({
    connectionString: databaseUrl,
    max: Number(process.env.PG_POOL_MAX || 10)
  });

  // Yozuv (INSERT/UPDATE/DELETE) bajarilganda kesh egalari xabardor bo'lishi uchun kuzatuvchilar.
  // Jadval nomi bo'yicha ishlaydi, shuning uchun yangi yozuv yo'llari qo'shilsa ham kesh avtomatik tozalanadi.
  const writeListeners = [];
  const WRITE_RE = /^\s*(?:WITH[\s\S]*?\)\s*)?(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM|TRUNCATE(?:\s+TABLE)?)\s+"?([a-z_]+)"?/i;
  const notifyWrite = (sql) => {
    if (!writeListeners.length) return;
    const match = WRITE_RE.exec(sql);
    if (!match) return;
    const table = match[1].toLowerCase();
    for (const listener of writeListeners) {
      try {
        listener(table);
      } catch (error) {
        console.error("[db] write listener error:", error);
      }
    }
  };
  const onWrite = (listener) => {
    writeListeners.push(listener);
  };

  const run = async (sql, params = []) => {
    const r = await pool.query(toPgSql(sql), params);
    notifyWrite(sql);
    return r;
  };

  const get = async (sql, params = []) => {
    const r = await pool.query(toPgSql(sql), params);
    notifyWrite(sql);
    return r.rows[0] || null;
  };

  const all = async (sql, params = []) => {
    const r = await pool.query(toPgSql(sql), params);
    notifyWrite(sql);
    return r.rows || [];
  };

  return { pool, run, get, all, onWrite };
}

async function initDb(dbApi) {
  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      full_name TEXT,
      phone TEXT UNIQUE,
      email TEXT UNIQUE,
      google_sub TEXT UNIQUE,
      apple_sub TEXT UNIQUE,
      password_hash TEXT,
      password_reset_required BOOLEAN NOT NULL DEFAULT FALSE,
      must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
      pro_until TIMESTAMPTZ NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Lightweight "migrations" for existing DBs
  await dbApi.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;`);
  await dbApi.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_reset_required BOOLEAN NOT NULL DEFAULT FALSE;`);
  await dbApi.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE;`);
  await dbApi.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT;`);
  await dbApi.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub TEXT;`);
  await dbApi.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS apple_sub TEXT;`);
  await dbApi.run(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT FALSE;`);
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique_idx ON users (LOWER(email)) WHERE email IS NOT NULL;`);
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub_unique_idx ON users (google_sub) WHERE google_sub IS NOT NULL;`);
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS users_apple_sub_unique_idx ON users (apple_sub) WHERE apple_sub IS NOT NULL;`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS promo_requests (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
      screenshot_file_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS promo_codes (
      id BIGSERIAL PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      activated BOOLEAN NOT NULL DEFAULT FALSE,
      expires_at TIMESTAMPTZ NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS test_progress (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      ticket_id TEXT NOT NULL,
      answers TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      score INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, ticket_id)
    );
  `);

  // Biletni oxirgi marta yakunlagandagi natija ("Yakunlash" bosilganda). test_progress bilet ochilganda
  // tozalanadi, shuning uchun oxirgi natija alohida saqlanadi.
  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS ticket_results (
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      ticket_id TEXT NOT NULL,
      correct INTEGER NOT NULL DEFAULT 0,
      wrong INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0,
      finished_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, ticket_id)
    );
  `);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS user_mistakes (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_key TEXT NOT NULL,
      source_kind TEXT NOT NULL,
      source_id TEXT NOT NULL,
      source_title TEXT NOT NULL DEFAULT '',
      question_index INTEGER NOT NULL DEFAULT 0,
      question JSONB NOT NULL,
      wrong_answer INTEGER NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, question_key)
    );
  `);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      revoked BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL
    );
  `);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
      ticket_number INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'COMPLETED',
      questions JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS ticket_number INTEGER NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'COMPLETED';`);
  await dbApi.run(`ALTER TABLE tickets ADD COLUMN IF NOT EXISTS title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb;`);
  await dbApi.run(`ALTER TABLE tickets ADD CONSTRAINT tickets_status_check CHECK (status IN ('DRAFT', 'COMPLETED'));`).catch(() => {});
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS tickets_ticket_number_unique_idx ON tickets (ticket_number);`).catch(() => {});
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS tickets_draft_unique_idx ON tickets ((status)) WHERE status = 'DRAFT';`).catch(() => {});

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS ticket_questions (
      id BIGSERIAL PRIMARY KEY,
      ticket_id TEXT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(question_id),
      UNIQUE(ticket_id, "order")
    );
  `);
  await dbApi.run(`ALTER TABLE ticket_questions ADD COLUMN IF NOT EXISTS ticket_id TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE ticket_questions ADD COLUMN IF NOT EXISTS question_id TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE ticket_questions ADD COLUMN IF NOT EXISTS "order" INTEGER NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE ticket_questions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`);
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS ticket_questions_question_id_unique_idx ON ticket_questions (question_id);`);
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS ticket_questions_ticket_order_unique_idx ON ticket_questions (ticket_id, "order");`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS topics (
      id BIGSERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
      questions JSONB NOT NULL DEFAULT '[]'::jsonb,
      admin_marked BOOLEAN NOT NULL DEFAULT FALSE,
      description TEXT NOT NULL DEFAULT '',
      accent TEXT NOT NULL DEFAULT '#2f6dff',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS slug TEXT;`);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb;`);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS questions JSONB NOT NULL DEFAULT '[]'::jsonb;`);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS admin_marked BOOLEAN NOT NULL DEFAULT FALSE;`);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS accent TEXT NOT NULL DEFAULT '#2f6dff';`);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE topics ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`);
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS topics_slug_unique_idx ON topics (slug);`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS topic_question_bank (
      question_key TEXT PRIMARY KEY,
      topic_id BIGINT NOT NULL,
      topic_slug TEXT NOT NULL DEFAULT '',
      topic_title TEXT NOT NULL,
      question_id TEXT NOT NULL,
      question_index INTEGER NOT NULL DEFAULT 0,
      question JSONB NOT NULL,
      sort_order INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS topic_id BIGINT NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS topic_slug TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS topic_title TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS question_id TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS question_index INTEGER NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS question JSONB NOT NULL DEFAULT '{}'::jsonb;`);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE topic_question_bank ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`);
  await dbApi.run(`CREATE UNIQUE INDEX IF NOT EXISTS topic_question_bank_sort_order_unique_idx ON topic_question_bank (sort_order);`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS custom_tests (
      id BIGSERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      questions JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`ALTER TABLE custom_tests ADD COLUMN IF NOT EXISTS questions JSONB NOT NULL DEFAULT '[]'::jsonb;`);
  await dbApi.run(`ALTER TABLE custom_tests ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS content_versions (
      key TEXT PRIMARY KEY,
      version INTEGER NOT NULL DEFAULT 1,
      published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`INSERT INTO content_versions (key) VALUES ('questions') ON CONFLICT (key) DO NOTHING;`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS content_deletions (
      id BIGSERIAL PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`CREATE INDEX IF NOT EXISTS content_deletions_deleted_at_idx ON content_deletions (deleted_at);`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS video_lessons (
      id BIGSERIAL PRIMARY KEY,
      topic_id BIGINT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      title TEXT NOT NULL DEFAULT '',
      title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      premium_only BOOLEAN NOT NULL DEFAULT FALSE,
      bunny_video_id TEXT NOT NULL DEFAULT '',
      bunny_library_id TEXT NOT NULL DEFAULT '',
      video_status TEXT NOT NULL DEFAULT 'processing',
      video_duration INTEGER NOT NULL DEFAULT 0,
      video_thumbnail TEXT NOT NULL DEFAULT '',
      playback_url TEXT NOT NULL DEFAULT '',
      youtube_url TEXT NOT NULL DEFAULT '',
      youtube_id TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS topic_id BIGINT NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb;`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS premium_only BOOLEAN NOT NULL DEFAULT FALSE;`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS bunny_video_id TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS bunny_library_id TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS video_status TEXT NOT NULL DEFAULT 'processing';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS video_duration INTEGER NOT NULL DEFAULT 0;`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS video_thumbnail TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS playback_url TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS youtube_url TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS youtube_id TEXT NOT NULL DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`);
  await dbApi.run(`UPDATE video_lessons SET youtube_url = '' WHERE youtube_url IS NULL;`);
  await dbApi.run(`UPDATE video_lessons SET youtube_id = '' WHERE youtube_id IS NULL;`);
  await dbApi.run(`ALTER TABLE video_lessons ALTER COLUMN youtube_url SET DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ALTER COLUMN youtube_id SET DEFAULT '';`);
  await dbApi.run(`ALTER TABLE video_lessons ALTER COLUMN youtube_url SET NOT NULL;`);
  await dbApi.run(`ALTER TABLE video_lessons ALTER COLUMN youtube_id SET NOT NULL;`);
  await dbApi.run(`UPDATE video_lessons SET title_i18n = '{}'::jsonb WHERE title_i18n IS NULL;`);
  await dbApi.run(`CREATE INDEX IF NOT EXISTS video_lessons_topic_id_idx ON video_lessons (topic_id);`);

  // Yo'l belgilari (backend/road-signs.js). Nom va izoh 3 tilda JSONB da saqlanadi.
  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS road_signs (
      id BIGSERIAL PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      group_key TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      name_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
      description_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
      image TEXT NOT NULL DEFAULT '',
      source_image TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`CREATE INDEX IF NOT EXISTS road_signs_group_idx ON road_signs (group_key, sort_order);`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS app_settings (
      id BIGINT PRIMARY KEY DEFAULT 1,
      config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await dbApi.run(`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS config_json JSONB NOT NULL DEFAULT '{}'::jsonb;`);
  await dbApi.run(`ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS custom_test_progress (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      custom_test_id BIGINT NOT NULL REFERENCES custom_tests(id) ON DELETE CASCADE,
      answers TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      score INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id, custom_test_id)
    );
  `);
  await dbApi.run(`ALTER TABLE custom_test_progress DROP CONSTRAINT IF EXISTS custom_test_progress_custom_test_id_fkey;`);
  await dbApi.run(`ALTER TABLE custom_test_progress ALTER COLUMN custom_test_id TYPE TEXT USING custom_test_id::TEXT;`);

  await dbApi.run(`
    CREATE TABLE IF NOT EXISTS exam_sessions (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exam_count INTEGER NOT NULL DEFAULT 50,
      duration_seconds INTEGER NOT NULL DEFAULT 3000,
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      score INTEGER NOT NULL DEFAULT 0,
      selection JSONB NOT NULL DEFAULT '[]'::jsonb,
      answers JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(user_id)
    );
  `);

  await ensureAdmin(dbApi);

  await dbApi.run(
    `
      INSERT INTO app_settings (id, config_json)
      VALUES (1, '{}'::jsonb)
      ON CONFLICT (id) DO NOTHING
    `
  );
}

module.exports = { openDb, initDb };
