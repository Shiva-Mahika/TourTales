import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'tourtales.db');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS languages (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      native_name TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('tourist', 'business', 'admin')) DEFAULT 'tourist',
      preferred_language TEXT NOT NULL DEFAULT 'en' REFERENCES languages(code),
      city TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS businesses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      business_name TEXT NOT NULL,
      business_type TEXT NOT NULL CHECK(business_type IN ('hotel', 'cab_agency')),
      phone TEXT DEFAULT '',
      address TEXT DEFAULT '',
      description TEXT DEFAULT '',
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS destinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      state TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'India',
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      hero_image TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attractions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      short_description TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      estimated_duration_mins INTEGER NOT NULL DEFAULT 60,
      estimated_cost_inr TEXT NOT NULL DEFAULT 'Unverified — check locally',
      opening_hours TEXT NOT NULL DEFAULT 'Unverified — check locally',
      budget_tier TEXT NOT NULL CHECK(budget_tier IN ('low', 'medium', 'high')) DEFAULT 'low',
      best_time_of_day TEXT NOT NULL CHECK(best_time_of_day IN ('sunrise', 'morning', 'afternoon', 'evening', 'anytime')) DEFAULT 'anytime',
      image_url TEXT DEFAULT '',
      record_status TEXT NOT NULL CHECK(record_status IN ('verified', 'sample')) DEFAULT 'sample',
      is_featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attraction_details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attraction_id INTEGER NOT NULL REFERENCES attractions(id) ON DELETE CASCADE,
      language_code TEXT NOT NULL REFERENCES languages(code) ON DELETE CASCADE,
      name_localized TEXT NOT NULL,
      description TEXT NOT NULL,
      historical_background TEXT NOT NULL DEFAULT '',
      cultural_significance TEXT NOT NULL DEFAULT '',
      interesting_facts TEXT NOT NULL DEFAULT '',
      audio_narration_text TEXT NOT NULL DEFAULT '',
      translation_verified INTEGER NOT NULL DEFAULT 0,
      UNIQUE(attraction_id, language_code)
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attraction_id INTEGER NOT NULL REFERENCES attractions(id) ON DELETE CASCADE,
      media_type TEXT NOT NULL CHECK(media_type IN ('image', 'audio', 'video')),
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      language_code TEXT NOT NULL DEFAULT 'en' REFERENCES languages(code),
      attribution TEXT DEFAULT '',
      is_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      days INTEGER NOT NULL,
      budget TEXT NOT NULL CHECK(budget IN ('low', 'medium', 'high')),
      interests_json TEXT NOT NULL,
      pace TEXT NOT NULL CHECK(pace IN ('relaxed', 'moderate', 'fast')),
      group_size INTEGER NOT NULL DEFAULT 2,
      travel_date TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS itineraries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      business_id INTEGER REFERENCES businesses(id) ON DELETE SET NULL,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      preference_id INTEGER REFERENCES preferences(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      days_count INTEGER NOT NULL,
      budget TEXT NOT NULL,
      pace TEXT NOT NULL,
      interests_json TEXT NOT NULL,
      group_size INTEGER NOT NULL DEFAULT 2,
      travel_date TEXT DEFAULT '',
      customer_reference TEXT DEFAULT '',
      share_token TEXT NOT NULL UNIQUE,
      is_public INTEGER NOT NULL DEFAULT 1,
      is_saved INTEGER NOT NULL DEFAULT 0,
      ai_enhanced INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS itinerary_places (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      itinerary_id INTEGER NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
      attraction_id INTEGER NOT NULL REFERENCES attractions(id) ON DELETE CASCADE,
      day_number INTEGER NOT NULL,
      order_index INTEGER NOT NULL,
      time_slot TEXT NOT NULL DEFAULT '',
      custom_note TEXT DEFAULT '',
      ai_reason TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attraction_id INTEGER NOT NULL REFERENCES attractions(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_attractions_dest_cat ON attractions(destination_id, category);
    CREATE INDEX IF NOT EXISTS idx_itineraries_user ON itineraries(user_id);
    CREATE INDEX IF NOT EXISTS idx_itineraries_business ON itineraries(business_id);
    CREATE INDEX IF NOT EXISTS idx_itineraries_share ON itineraries(share_token);
    CREATE INDEX IF NOT EXISTS idx_itinerary_places_itin ON itinerary_places(itinerary_id, day_number, order_index);
  `);
}
