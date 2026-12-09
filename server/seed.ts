import { db, initSchema } from './db.ts';
import { VARANASI_ATTRACTIONS, VARANASI_DESTINATION } from './seedData.ts';

export function seedDatabase(): void {
  initSchema();

  const insertLang = db.prepare(`
    INSERT OR IGNORE INTO languages (code, name, native_name, is_active)
    VALUES (?, ?, ?, 1)
  `);
  insertLang.run('en', 'English', 'English');
  insertLang.run('hi', 'Hindi', 'हिन्दी');

  let destRow = db
    .prepare('SELECT id FROM destinations WHERE slug = ?')
    .get(VARANASI_DESTINATION.slug) as { id: number } | undefined;

  if (!destRow) {
    const res = db
      .prepare(`
        INSERT INTO destinations (name, slug, state, country, tagline, description, latitude, longitude, hero_image, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `)
      .run(
        VARANASI_DESTINATION.name,
        VARANASI_DESTINATION.slug,
        VARANASI_DESTINATION.state,
        VARANASI_DESTINATION.country,
        VARANASI_DESTINATION.tagline,
        VARANASI_DESTINATION.description,
        VARANASI_DESTINATION.latitude,
        VARANASI_DESTINATION.longitude,
        VARANASI_DESTINATION.hero_image
      );
    destRow = { id: Number(res.lastInsertRowid) };
  }

  const existingAttractions = db
    .prepare('SELECT COUNT(*) as count FROM attractions WHERE destination_id = ?')
    .get(destRow.id) as { count: number };

  if (existingAttractions.count === 0) {
    const insertAttraction = db.prepare(`
      INSERT INTO attractions (
        destination_id, slug, name, category, short_description,
        latitude, longitude, estimated_duration_mins, estimated_cost_inr,
        opening_hours, budget_tier, best_time_of_day, image_url,
        record_status, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertDetail = db.prepare(`
      INSERT OR IGNORE INTO attraction_details (
        attraction_id, language_code, name_localized, description,
        historical_background, cultural_significance, interesting_facts,
        audio_narration_text, translation_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMedia = db.prepare(`
      INSERT INTO media (attraction_id, media_type, title, url, language_code, attribution, is_verified)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of VARANASI_ATTRACTIONS) {
      const res = insertAttraction.run(
        destRow.id,
        item.slug,
        item.name,
        item.category,
        item.short_description,
        item.latitude,
        item.longitude,
        item.estimated_duration_mins,
        item.estimated_cost_inr,
        item.opening_hours,
        item.budget_tier,
        item.best_time_of_day,
        item.image_url,
        item.record_status,
        item.is_featured
      );
      const attractionId = Number(res.lastInsertRowid);

      insertDetail.run(
        attractionId,
        'en',
        item.en.name_localized,
        item.en.description,
        item.en.historical_background,
        item.en.cultural_significance,
        item.en.interesting_facts,
        item.en.audio_narration_text,
        item.en.translation_verified
      );

      if (item.hi) {
        insertDetail.run(
          attractionId,
          'hi',
          item.hi.name_localized,
          item.hi.description,
          item.hi.historical_background,
          item.hi.cultural_significance,
          item.hi.interesting_facts,
          item.hi.audio_narration_text,
          item.hi.translation_verified
        );
      }

      insertMedia.run(
        attractionId,
        'image',
        item.name,
        item.image_url,
        'en',
        'TourTales Editorial Archive',
        1
      );

      if (item.video) {
        insertMedia.run(
          attractionId,
          'video',
          item.video.title,
          item.video.url,
          'en',
          item.video.attribution,
          item.video.is_verified
        );
      }
    }
  }
}
