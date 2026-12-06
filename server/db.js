import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { SEED_MEDICINES } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, '..', 'oshudhchinun.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      brand_bn TEXT NOT NULL,
      brand_en TEXT NOT NULL,
      generic_bn TEXT NOT NULL,
      generic_en TEXT NOT NULL,
      strength_bn TEXT NOT NULL,
      strength_en TEXT NOT NULL,
      dosage_form_bn TEXT NOT NULL,
      pack_size_bn TEXT NOT NULL,
      manufacturer_bn TEXT NOT NULL,
      manufacturer_en TEXT NOT NULL,
      price_range_bn TEXT NOT NULL,
      price_note_bn TEXT NOT NULL,
      indications_bn TEXT NOT NULL,
      dosage_bn TEXT NOT NULL,
      precautions_bn TEXT NOT NULL,
      alternatives_json TEXT NOT NULL,
      keywords TEXT NOT NULL,
      default_schedule_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS saved_meds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      medicine_id INTEGER NOT NULL,
      brand_bn TEXT NOT NULL,
      brand_en TEXT NOT NULL,
      generic_bn TEXT NOT NULL,
      strength_bn TEXT NOT NULL,
      price_range_bn TEXT NOT NULL,
      schedule_json TEXT NOT NULL DEFAULT '["সকাল"]',
      reminder_enabled INTEGER NOT NULL DEFAULT 1,
      reminder_note_bn TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE
    );
  `);

  const upsert = db.prepare(`
    INSERT INTO medicines (
      slug, brand_bn, brand_en, generic_bn, generic_en,
      strength_bn, strength_en, dosage_form_bn, pack_size_bn,
      manufacturer_bn, manufacturer_en, price_range_bn, price_note_bn,
      indications_bn, dosage_bn, precautions_bn,
      alternatives_json, keywords, default_schedule_json
    ) VALUES (
      @slug, @brand_bn, @brand_en, @generic_bn, @generic_en,
      @strength_bn, @strength_en, @dosage_form_bn, @pack_size_bn,
      @manufacturer_bn, @manufacturer_en, @price_range_bn, @price_note_bn,
      @indications_bn, @dosage_bn, @precautions_bn,
      @alternatives_json, @keywords, @default_schedule_json
    )
    ON CONFLICT(slug) DO UPDATE SET
      brand_bn = excluded.brand_bn,
      brand_en = excluded.brand_en,
      generic_bn = excluded.generic_bn,
      generic_en = excluded.generic_en,
      strength_bn = excluded.strength_bn,
      strength_en = excluded.strength_en,
      dosage_form_bn = excluded.dosage_form_bn,
      pack_size_bn = excluded.pack_size_bn,
      manufacturer_bn = excluded.manufacturer_bn,
      manufacturer_en = excluded.manufacturer_en,
      price_range_bn = excluded.price_range_bn,
      price_note_bn = excluded.price_note_bn,
      indications_bn = excluded.indications_bn,
      dosage_bn = excluded.dosage_bn,
      precautions_bn = excluded.precautions_bn,
      alternatives_json = excluded.alternatives_json,
      keywords = excluded.keywords,
      default_schedule_json = excluded.default_schedule_json
  `);

  const insertMany = db.transaction((items) => {
    for (const item of items) {
      upsert.run(item);
    }
  });

  insertMany(SEED_MEDICINES);
}

export function formatMedicineRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    brand_bn: row.brand_bn,
    brand_en: row.brand_en,
    generic_bn: row.generic_bn,
    generic_en: row.generic_en,
    strength_bn: row.strength_bn,
    strength_en: row.strength_en,
    dosage_form_bn: row.dosage_form_bn,
    pack_size_bn: row.pack_size_bn,
    manufacturer_bn: row.manufacturer_bn,
    manufacturer_en: row.manufacturer_en,
    price_range_bn: row.price_range_bn,
    price_note_bn: row.price_note_bn,
    indications_bn: row.indications_bn,
    dosage_bn: row.dosage_bn,
    precautions_bn: row.precautions_bn,
    alternatives: JSON.parse(row.alternatives_json || '[]'),
    default_schedule: JSON.parse(row.default_schedule_json || '["সকাল"]'),
  };
}

export function formatSavedMedRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    medicine_id: row.medicine_id,
    brand_bn: row.brand_bn,
    brand_en: row.brand_en,
    generic_bn: row.generic_bn,
    strength_bn: row.strength_bn,
    price_range_bn: row.price_range_bn,
    schedule: JSON.parse(row.schedule_json || '["সকাল"]'),
    reminder_enabled: Boolean(row.reminder_enabled),
    reminder_note_bn: row.reminder_note_bn || '',
    created_at: row.created_at,
  };
}

export default db;
