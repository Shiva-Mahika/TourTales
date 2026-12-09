import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import QRCode from 'qrcode';
import { db } from './db.ts';
import {
  hashPassword,
  loadUserById,
  optionalAuth,
  requireAuth,
  requireRole,
  safeTimingCompare,
  signAuthToken,
  verifyPassword,
} from './auth.ts';
import { generateHybridItinerary } from './itineraryEngine.ts';

export const apiRouter = express.Router();
apiRouter.use(optionalAuth);

function isValidHttpOrAssetUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

function getBaseUrl(req: Request): string {
  const envAppUrl = process.env.APP_URL?.trim();
  if (envAppUrl && envAppUrl !== 'MY_APP_URL') {
    return envAppUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

function hydrateItinerary(itineraryId: number, includePrivate = false) {
  const row = db
    .prepare(`
      SELECT
        i.*,
        d.name as destination_name,
        d.slug as destination_slug,
        d.state as destination_state,
        d.latitude as destination_lat,
        d.longitude as destination_lng,
        b.business_name as business_name,
        b.business_type as business_type
      FROM itineraries i
      JOIN destinations d ON d.id = i.destination_id
      LEFT JOIN businesses b ON b.id = i.business_id
      WHERE i.id = ?
    `)
    .get(itineraryId) as Record<string, unknown> | undefined;

  if (!row) return null;

  const places = db
    .prepare(`
      SELECT
        ip.id as place_id,
        ip.day_number,
        ip.order_index,
        ip.time_slot,
        ip.custom_note,
        ip.ai_reason,
        a.id as attraction_id,
        a.slug as attraction_slug,
        a.name as attraction_name,
        a.category,
        a.short_description,
        a.latitude,
        a.longitude,
        a.estimated_duration_mins,
        a.estimated_cost_inr,
        a.opening_hours,
        a.image_url,
        a.record_status
      FROM itinerary_places ip
      JOIN attractions a ON a.id = ip.attraction_id
      WHERE ip.itinerary_id = ?
      ORDER BY ip.day_number ASC, ip.order_index ASC
    `)
    .all(itineraryId) as Array<Record<string, unknown>>;

  let interests: string[] = [];
  try {
    interests = JSON.parse(String(row.interests_json || '[]')) as string[];
  } catch {
    interests = [];
  }

  return {
    id: row.id,
    userId: includePrivate ? row.user_id : undefined,
    businessId: row.business_id,
    businessName: row.business_name || null,
    businessType: row.business_type || null,
    destinationId: row.destination_id,
    destinationName: row.destination_name,
    destinationSlug: row.destination_slug,
    destinationState: row.destination_state,
    destinationLat: row.destination_lat,
    destinationLng: row.destination_lng,
    title: row.title,
    summary: row.summary,
    daysCount: row.days_count,
    budget: row.budget,
    pace: row.pace,
    interests,
    groupSize: row.group_size,
    travelDate: row.travel_date,
    customerReference: includePrivate ? row.customer_reference : undefined,
    shareToken: row.share_token,
    isPublic: Boolean(row.is_public),
    isSaved: Boolean(row.is_saved),
    aiEnhanced: Boolean(row.ai_enhanced),
    createdAt: row.created_at,
    places,
  };
}

/* ==================== AUTH ROUTES ==================== */

apiRouter.get('/auth/me', (req, res) => {
  res.json({ user: req.user || null });
});

apiRouter.get('/auth/admin-status', (_req, res) => {
  const adminCount = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as { count: number }
  ).count;
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  res.json({
    adminClaimed: adminCount > 0,
    envPasscodeConfigured: envPasscode.length > 0,
  });
});

apiRouter.post('/auth/register', (req, res) => {
  const { name, email, password, role, preferredLanguage, city, businessName, businessType, phone, address, description } =
    req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
    return;
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  const normalizedRole = role === 'business' ? 'business' : 'tourist';
  if (normalizedRole === 'business') {
    if (typeof businessName !== 'string' || businessName.trim().length < 2) {
      res.status(400).json({ error: 'Business name is required for hotel or cab agency accounts.' });
      return;
    }
    if (businessType !== 'hotel' && businessType !== 'cab_agency') {
      res.status(400).json({ error: 'Business type must be hotel or cab_agency.' });
      return;
    }
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const lang = preferredLanguage === 'hi' ? 'hi' : 'en';
  const passwordHash = hashPassword(password);

  try {
    db.exec('BEGIN');
    const userRes = db
      .prepare(`
        INSERT INTO users (name, email, password_hash, role, preferred_language, city)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(
        name.trim(),
        normalizedEmail,
        passwordHash,
        normalizedRole,
        lang,
        typeof city === 'string' ? city.trim() : ''
      );
    const userId = Number(userRes.lastInsertRowid);

    if (normalizedRole === 'business') {
      db.prepare(`
        INSERT INTO businesses (user_id, business_name, business_type, phone, address, description, verified)
        VALUES (?, ?, ?, ?, ?, ?, 0)
      `).run(
        userId,
        businessName.trim(),
        businessType,
        typeof phone === 'string' ? phone.trim() : '',
        typeof address === 'string' ? address.trim() : '',
        typeof description === 'string' ? description.trim() : ''
      );
    }
    db.exec('COMMIT');

    const user = loadUserById(userId)!;
    const token = signAuthToken(user.id, user.role);
    res.status(201).json({ token, user });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'Could not complete registration. Please try again.' });
  }
});

apiRouter.post('/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare('SELECT id, password_hash, role, is_active FROM users WHERE email = ?')
    .get(normalizedEmail) as
    | { id: number; password_hash: string; role: 'tourist' | 'business' | 'admin'; is_active: number }
    | undefined;

  if (!row || row.is_active !== 1 || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const user = loadUserById(row.id);
  if (!user) {
    res.status(401).json({ error: 'Account unavailable.' });
    return;
  }
  const token = signAuthToken(user.id, user.role);
  res.json({ token, user });
});

apiRouter.post('/auth/claim-admin', (req, res) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  if (envPasscode.length > 0) {
    res.status(403).json({ error: 'Admin setup is managed via ADMIN_PASSCODE environment variable.' });
    return;
  }

  const adminCount = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as { count: number }
  ).count;
  if (adminCount > 0) {
    res.status(409).json({ error: 'An Admin account has already been claimed.' });
    return;
  }

  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({ error: 'Admin name is required.' });
    return;
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Valid email address is required.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8) {
    res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'That email is already registered.' });
    return;
  }

  const userRes = db
    .prepare(`
      INSERT INTO users (name, email, password_hash, role, preferred_language, city)
      VALUES (?, ?, ?, 'admin', 'en', 'Varanasi')
    `)
    .run(name.trim(), normalizedEmail, hashPassword(password));

  const user = loadUserById(Number(userRes.lastInsertRowid))!;
  const token = signAuthToken(user.id, 'admin');
  res.status(201).json({ token, user });
});

apiRouter.post('/auth/admin-passcode-login', (req, res) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  if (!envPasscode) {
    res.status(400).json({ error: 'ADMIN_PASSCODE is not configured on the server.' });
    return;
  }
  const { passcode, email } = req.body || {};
  if (typeof passcode !== 'string' || !safeTimingCompare(passcode, envPasscode)) {
    res.status(401).json({ error: 'Invalid admin passcode.' });
    return;
  }

  const adminEmail =
    typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? email.trim().toLowerCase()
      : 'admin@tourtales.local';

  let adminRow = db
    .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
    .get() as { id: number } | undefined;

  if (!adminRow) {
    const inserted = db
      .prepare(`
        INSERT INTO users (name, email, password_hash, role, preferred_language, city)
        VALUES ('Platform Administrator', ?, ?, 'admin', 'en', 'Varanasi')
      `)
      .run(adminEmail, hashPassword(crypto.randomBytes(16).toString('hex')));
    adminRow = { id: Number(inserted.lastInsertRowid) };
  }

  const user = loadUserById(adminRow.id)!;
  const token = signAuthToken(user.id, 'admin');
  res.json({ token, user });
});

apiRouter.patch('/auth/profile', requireAuth, (req, res) => {
  const { name, city, preferredLanguage, businessName, businessType, phone, address, description } = req.body || {};
  const userId = req.user!.id;

  if (typeof name === 'string' && name.trim().length >= 2) {
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name.trim(), userId);
  }
  if (typeof city === 'string') {
    db.prepare('UPDATE users SET city = ? WHERE id = ?').run(city.trim(), userId);
  }
  if (preferredLanguage === 'en' || preferredLanguage === 'hi') {
    db.prepare('UPDATE users SET preferred_language = ? WHERE id = ?').run(preferredLanguage, userId);
  }

  if (req.user!.role === 'business' && req.user!.business_id) {
    if (typeof businessName === 'string' && businessName.trim().length >= 2) {
      db.prepare('UPDATE businesses SET business_name = ? WHERE id = ?').run(
        businessName.trim(),
        req.user!.business_id
      );
    }
    if (businessType === 'hotel' || businessType === 'cab_agency') {
      db.prepare('UPDATE businesses SET business_type = ? WHERE id = ?').run(
        businessType,
        req.user!.business_id
      );
    }
    if (typeof phone === 'string') {
      db.prepare('UPDATE businesses SET phone = ? WHERE id = ?').run(phone.trim(), req.user!.business_id);
    }
    if (typeof address === 'string') {
      db.prepare('UPDATE businesses SET address = ? WHERE id = ?').run(address.trim(), req.user!.business_id);
    }
    if (typeof description === 'string') {
      db.prepare('UPDATE businesses SET description = ? WHERE id = ?').run(
        description.trim(),
        req.user!.business_id
      );
    }
  }

  res.json({ user: loadUserById(userId) });
});

/* ==================== PUBLIC DISCOVERY ROUTES ==================== */

apiRouter.get('/destinations', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT d.*, COUNT(a.id) as attraction_count
      FROM destinations d
      LEFT JOIN attractions a ON a.destination_id = d.id
      WHERE d.is_active = 1
      GROUP BY d.id
      ORDER BY d.id ASC
    `)
    .all();
  res.json({ destinations: rows });
});

apiRouter.get('/attractions', (req, res) => {
  const destinationSlug = typeof req.query.destinationSlug === 'string' ? req.query.destinationSlug.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
  const featured = req.query.featured === '1';
  const lang = req.query.lang === 'hi' ? 'hi' : 'en';

  let sql = `
    SELECT
      a.*,
      d.name as destination_name,
      d.slug as destination_slug,
      en.name_localized as en_name,
      en.description as en_description,
      hi.name_localized as hi_name,
      hi.description as hi_description,
      hi.translation_verified as hi_verified
    FROM attractions a
    JOIN destinations d ON d.id = a.destination_id
    LEFT JOIN attraction_details en ON en.attraction_id = a.id AND en.language_code = 'en'
    LEFT JOIN attraction_details hi ON hi.attraction_id = a.id AND hi.language_code = 'hi'
    WHERE d.is_active = 1
  `;
  const params: Array<string | number> = [];

  if (destinationSlug) {
    sql += ' AND d.slug = ?';
    params.push(destinationSlug);
  }
  if (category && category !== 'All') {
    sql += ' AND a.category = ?';
    params.push(category);
  }
  if (featured) {
    sql += ' AND a.is_featured = 1';
  }
  if (search) {
    sql += ' AND (LOWER(a.name) LIKE ? OR LOWER(a.short_description) LIKE ? OR LOWER(a.category) LIKE ?)';
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern);
  }

  sql += ' ORDER BY a.is_featured DESC, a.id ASC';

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  const formatted = rows.map((r) => ({
    ...r,
    display_name: lang === 'hi' && r.hi_name ? r.hi_name : r.en_name || r.name,
    display_description: lang === 'hi' && r.hi_description ? r.hi_description : r.en_description || r.short_description,
    has_hindi_translation: Boolean(r.hi_name),
  }));

  res.json({ attractions: formatted });
});

apiRouter.get('/attractions/:idOrSlug', (req, res) => {
  const param = req.params.idOrSlug;
  const isNumeric = /^\d+$/.test(param);

  const attraction = db
    .prepare(`
      SELECT a.*, d.name as destination_name, d.slug as destination_slug, d.state as destination_state
      FROM attractions a
      JOIN destinations d ON d.id = a.destination_id
      WHERE ${isNumeric ? 'a.id = ?' : 'a.slug = ?'}
    `)
    .get(isNumeric ? Number(param) : param) as Record<string, unknown> | undefined;

  if (!attraction) {
    res.status(404).json({ error: 'Attraction not found.' });
    return;
  }

  const attractionId = Number(attraction.id);
  const detailsRows = db
    .prepare('SELECT * FROM attraction_details WHERE attraction_id = ?')
    .all(attractionId) as Array<Record<string, unknown>>;

  const detailsByLang: Record<string, Record<string, unknown>> = {};
  for (const d of detailsRows) {
    detailsByLang[String(d.language_code)] = d;
  }

  const mediaRows = db
    .prepare('SELECT * FROM media WHERE attraction_id = ? ORDER BY media_type ASC, id ASC')
    .all(attractionId);

  const reviews = db
    .prepare(`
      SELECT r.id, r.rating, r.comment, r.created_at, u.name as reviewer_name
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.attraction_id = ?
      ORDER BY r.created_at DESC
    `)
    .all(attractionId);

  res.json({
    attraction,
    details: detailsByLang,
    supportedLanguages: Object.keys(detailsByLang),
    media: mediaRows,
    reviews,
  });
});

apiRouter.post('/attractions/:id/reviews', requireAuth, (req, res) => {
  const attractionId = Number(req.params.id);
  if (!Number.isInteger(attractionId) || attractionId <= 0) {
    res.status(400).json({ error: 'Invalid attraction ID.' });
    return;
  }

  const exists = db.prepare('SELECT id FROM attractions WHERE id = ?').get(attractionId);
  if (!exists) {
    res.status(404).json({ error: 'Attraction not found.' });
    return;
  }

  const { rating, comment } = req.body || {};
  const numRating = Number(rating);
  if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    return;
  }
  if (typeof comment !== 'string' || comment.trim().length < 5) {
    res.status(400).json({ error: 'Please write a brief review (at least 5 characters).' });
    return;
  }

  db.prepare('INSERT INTO reviews (attraction_id, user_id, rating, comment) VALUES (?, ?, ?, ?)').run(
    attractionId,
    req.user!.id,
    numRating,
    comment.trim().slice(0, 600)
  );

  const reviews = db
    .prepare(`
      SELECT r.id, r.rating, r.comment, r.created_at, u.name as reviewer_name
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.attraction_id = ?
      ORDER BY r.created_at DESC
    `)
    .all(attractionId);

  res.status(201).json({ reviews });
});

apiRouter.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({ error: 'Name is required.' });
    return;
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Valid email is required.' });
    return;
  }
  if (typeof subject !== 'string' || subject.trim().length < 3) {
    res.status(400).json({ error: 'Subject is required.' });
    return;
  }
  if (typeof message !== 'string' || message.trim().length < 10) {
    res.status(400).json({ error: 'Message must be at least 10 characters.' });
    return;
  }

  db.prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)').run(
    name.trim().slice(0, 120),
    email.trim().toLowerCase(),
    subject.trim().slice(0, 180),
    message.trim().slice(0, 2000)
  );

  res.status(201).json({ ok: true, message: 'Your message has been recorded.' });
});

/* ==================== ITINERARY & PLANNER ROUTES ==================== */

apiRouter.post('/itineraries/generate', async (req, res) => {
  const { destinationId, destinationSlug, days, budget, interests, pace, groupSize, travelDate, customerReference } =
    req.body || {};

  let resolvedDestId = Number(destinationId);
  if ((!resolvedDestId || !Number.isInteger(resolvedDestId)) && typeof destinationSlug === 'string') {
    const dest = db
      .prepare('SELECT id FROM destinations WHERE slug = ? AND is_active = 1')
      .get(destinationSlug.trim()) as { id: number } | undefined;
    if (dest) resolvedDestId = dest.id;
  }
  if (!resolvedDestId || !Number.isInteger(resolvedDestId)) {
    const firstDest = db.prepare('SELECT id FROM destinations WHERE is_active = 1 ORDER BY id ASC LIMIT 1').get() as
      | { id: number }
      | undefined;
    if (firstDest) resolvedDestId = firstDest.id;
  }

  const numDays = Number(days);
  if (!Number.isInteger(numDays) || numDays < 1 || numDays > 5) {
    res.status(400).json({ error: 'Number of days must be between 1 and 5.' });
    return;
  }

  const normalizedBudget =
    budget === 'low' || budget === 'medium' || budget === 'high' ? budget : null;
  if (!normalizedBudget) {
    res.status(400).json({ error: 'Budget must be low, medium, or high.' });
    return;
  }

  const normalizedPace =
    pace === 'relaxed' || pace === 'moderate' || pace === 'fast' ? pace : null;
  if (!normalizedPace) {
    res.status(400).json({ error: 'Travel pace must be relaxed, moderate, or fast.' });
    return;
  }

  const numGroup = Number(groupSize || 2);
  if (!Number.isInteger(numGroup) || numGroup < 1 || numGroup > 50) {
    res.status(400).json({ error: 'Group size must be between 1 and 50.' });
    return;
  }

  const cleanInterests = Array.isArray(interests)
    ? interests.filter((i): i is string => typeof i === 'string' && i.trim().length > 0).slice(0, 8)
    : [];

  if (cleanInterests.length === 0) {
    res.status(400).json({ error: 'Please select at least one travel interest.' });
    return;
  }

  const cleanDate = typeof travelDate === 'string' ? travelDate.trim().slice(0, 32) : '';
  const cleanCustomerRef =
    req.user?.role === 'business' && typeof customerReference === 'string'
      ? customerReference.trim().slice(0, 120)
      : '';

  try {
    const generated = await generateHybridItinerary({
      destinationId: resolvedDestId,
      days: numDays,
      budget: normalizedBudget,
      interests: cleanInterests,
      pace: normalizedPace,
      groupSize: numGroup,
      travelDate: cleanDate,
    });

    const shareToken = crypto.randomBytes(18).toString('base64url');
    const userId = req.user ? req.user.id : null;
    const businessId = req.user?.role === 'business' ? req.user.business_id || null : null;
    const isSaved = businessId ? 1 : 0;

    db.exec('BEGIN');
    const prefRes = db
      .prepare(`
        INSERT INTO preferences (user_id, destination_id, days, budget, interests_json, pace, group_size, travel_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        userId,
        resolvedDestId,
        numDays,
        normalizedBudget,
        JSON.stringify(cleanInterests),
        normalizedPace,
        numGroup,
        cleanDate
      );

    const itinRes = db
      .prepare(`
        INSERT INTO itineraries (
          user_id, business_id, destination_id, preference_id, title, summary,
          days_count, budget, pace, interests_json, group_size, travel_date,
          customer_reference, share_token, is_public, is_saved, ai_enhanced
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
      `)
      .run(
        userId,
        businessId,
        resolvedDestId,
        Number(prefRes.lastInsertRowid),
        generated.title,
        generated.summary,
        numDays,
        normalizedBudget,
        normalizedPace,
        JSON.stringify(cleanInterests),
        numGroup,
        cleanDate,
        cleanCustomerRef,
        shareToken,
        isSaved,
        generated.aiEnhanced ? 1 : 0
      );

    const itineraryId = Number(itinRes.lastInsertRowid);
    const insertPlace = db.prepare(`
      INSERT INTO itinerary_places (itinerary_id, attraction_id, day_number, order_index, time_slot, custom_note, ai_reason)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const stop of generated.stops) {
      insertPlace.run(
        itineraryId,
        stop.attractionId,
        stop.dayNumber,
        stop.orderIndex,
        stop.timeSlot,
        stop.customNote,
        stop.aiReason
      );
    }
    db.exec('COMMIT');

    const itinerary = hydrateItinerary(itineraryId, true);
    res.status(201).json({ itinerary });
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore if no transaction active
    }
    res.status(500).json({ error: (err as Error).message || 'Failed to generate itinerary.' });
  }
});

apiRouter.get('/itineraries/mine', requireAuth, (req, res) => {
  const rows = db
    .prepare(`
      SELECT
        i.id, i.title, i.summary, i.days_count, i.budget, i.pace, i.interests_json,
        i.group_size, i.travel_date, i.customer_reference, i.share_token,
        i.is_public, i.is_saved, i.ai_enhanced, i.created_at,
        d.name as destination_name,
        (SELECT COUNT(*) FROM itinerary_places ip WHERE ip.itinerary_id = i.id) as stops_count
      FROM itineraries i
      JOIN destinations d ON d.id = i.destination_id
      WHERE i.user_id = ? OR (i.business_id IS NOT NULL AND i.business_id = ?)
      ORDER BY i.created_at DESC, i.id DESC
    `)
    .all(req.user!.id, req.user!.business_id ?? -1);

  res.json({ itineraries: rows });
});

apiRouter.get('/itineraries/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid itinerary ID.' });
    return;
  }

  const meta = db
    .prepare('SELECT id, user_id, business_id FROM itineraries WHERE id = ?')
    .get(id) as { id: number; user_id: number | null; business_id: number | null } | undefined;

  if (!meta) {
    res.status(404).json({ error: 'Itinerary not found.' });
    return;
  }

  const isOwner =
    req.user &&
    (meta.user_id === req.user.id ||
      (meta.business_id && req.user.business_id === meta.business_id) ||
      req.user.role === 'admin');

  if (meta.user_id !== null && !isOwner) {
    res.status(403).json({ error: 'You do not have permission to view this itinerary.' });
    return;
  }

  res.json({ itinerary: hydrateItinerary(id, Boolean(isOwner)) });
});

apiRouter.post('/itineraries/:id/claim', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const meta = db
    .prepare('SELECT id, user_id FROM itineraries WHERE id = ?')
    .get(id) as { id: number; user_id: number | null } | undefined;

  if (!meta) {
    res.status(404).json({ error: 'Itinerary not found.' });
    return;
  }

  if (meta.user_id !== null && meta.user_id !== req.user!.id) {
    res.status(403).json({ error: 'This itinerary belongs to another account.' });
    return;
  }

  db.prepare('UPDATE itineraries SET user_id = ?, is_saved = 1 WHERE id = ?').run(req.user!.id, id);
  res.json({ itinerary: hydrateItinerary(id, true) });
});

apiRouter.patch('/itineraries/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const meta = db
    .prepare('SELECT id, user_id, business_id FROM itineraries WHERE id = ?')
    .get(id) as { id: number; user_id: number | null; business_id: number | null } | undefined;

  if (!meta) {
    res.status(404).json({ error: 'Itinerary not found.' });
    return;
  }

  const isOwner =
    meta.user_id === req.user!.id ||
    (meta.business_id && req.user!.business_id === meta.business_id) ||
    req.user!.role === 'admin';

  if (!isOwner) {
    res.status(403).json({ error: 'Only the itinerary owner can modify this trip.' });
    return;
  }

  const { title, summary, isSaved, isPublic, customerReference, places } = req.body || {};

  if (typeof title === 'string' && title.trim().length >= 3) {
    db.prepare('UPDATE itineraries SET title = ? WHERE id = ?').run(title.trim().slice(0, 140), id);
  }
  if (typeof summary === 'string') {
    db.prepare('UPDATE itineraries SET summary = ? WHERE id = ?').run(summary.trim().slice(0, 600), id);
  }
  if (typeof isSaved === 'boolean') {
    db.prepare('UPDATE itineraries SET is_saved = ? WHERE id = ?').run(isSaved ? 1 : 0, id);
  }
  if (typeof isPublic === 'boolean') {
    db.prepare('UPDATE itineraries SET is_public = ? WHERE id = ?').run(isPublic ? 1 : 0, id);
  }
  if (typeof customerReference === 'string' && req.user!.role === 'business') {
    db.prepare('UPDATE itineraries SET customer_reference = ? WHERE id = ?').run(
      customerReference.trim().slice(0, 120),
      id
    );
  }

  if (Array.isArray(places)) {
    const validAttractions = new Set(
      (db.prepare('SELECT id FROM attractions').all() as Array<{ id: number }>).map((r) => r.id)
    );
    const seenIds = new Set<number>();

    db.exec('BEGIN');
    try {
      db.prepare('DELETE FROM itinerary_places WHERE itinerary_id = ?').run(id);
      const ins = db.prepare(`
        INSERT INTO itinerary_places (itinerary_id, attraction_id, day_number, order_index, time_slot, custom_note, ai_reason)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const p of places) {
        const attrId = Number(p.attractionId);
        const dayNumber = Number(p.dayNumber);
        const orderIndex = Number(p.orderIndex);
        if (!validAttractions.has(attrId) || seenIds.has(attrId)) continue;
        if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 5) continue;
        seenIds.add(attrId);
        ins.run(
          id,
          attrId,
          dayNumber,
          Number.isInteger(orderIndex) ? orderIndex : 1,
          typeof p.timeSlot === 'string' ? p.timeSlot.trim().slice(0, 60) : '',
          typeof p.customNote === 'string' ? p.customNote.trim().slice(0, 240) : '',
          typeof p.aiReason === 'string' ? p.aiReason.trim().slice(0, 320) : ''
        );
      }
      db.exec('COMMIT');
    } catch {
      db.exec('ROLLBACK');
      res.status(400).json({ error: 'Failed to update itinerary places.' });
      return;
    }
  }

  res.json({ itinerary: hydrateItinerary(id, true) });
});

apiRouter.delete('/itineraries/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const meta = db
    .prepare('SELECT id, user_id, business_id FROM itineraries WHERE id = ?')
    .get(id) as { id: number; user_id: number | null; business_id: number | null } | undefined;

  if (!meta) {
    res.status(404).json({ error: 'Itinerary not found.' });
    return;
  }

  const isOwner =
    meta.user_id === req.user!.id ||
    (meta.business_id && req.user!.business_id === meta.business_id) ||
    req.user!.role === 'admin';

  if (!isOwner) {
    res.status(403).json({ error: 'You do not have permission to delete this itinerary.' });
    return;
  }

  db.prepare('DELETE FROM itineraries WHERE id = ?').run(id);
  res.json({ ok: true });
});

apiRouter.get('/itineraries/:id/qr', async (req, res) => {
  const id = Number(req.params.id);
  const row = db
    .prepare('SELECT id, share_token, user_id, business_id, is_public FROM itineraries WHERE id = ?')
    .get(id) as
    | { id: number; share_token: string; user_id: number | null; business_id: number | null; is_public: number }
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Itinerary not found.' });
    return;
  }

  const isOwner =
    req.user &&
    (row.user_id === req.user.id ||
      (row.business_id && req.user.business_id === row.business_id) ||
      req.user.role === 'admin');

  if (!row.is_public && !isOwner && row.user_id !== null) {
    res.status(403).json({ error: 'This itinerary is private.' });
    return;
  }

  const shareUrl = `${getBaseUrl(req)}/share/${row.share_token}`;
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 320,
    margin: 2,
    color: { dark: '#11223A', light: '#FAF8F4' },
  });

  res.json({ shareUrl, shareToken: row.share_token, qrDataUrl });
});

apiRouter.get('/share/:token', async (req, res) => {
  const token = req.params.token.trim();
  const row = db
    .prepare('SELECT id, is_public FROM itineraries WHERE share_token = ?')
    .get(token) as { id: number; is_public: number } | undefined;

  if (!row || row.is_public !== 1) {
    res.status(404).json({ error: 'Shared itinerary not found or has been made private.' });
    return;
  }

  const itinerary = hydrateItinerary(row.id, false);
  const shareUrl = `${getBaseUrl(req)}/share/${token}`;
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 240,
    margin: 2,
    color: { dark: '#11223A', light: '#FAF8F4' },
  });

  res.json({ itinerary, shareUrl, qrDataUrl });
});

/* ==================== BUSINESS ROUTES ==================== */

apiRouter.get('/business/dashboard', requireRole('business', 'admin'), (req, res) => {
  const business = req.user!.business_id
    ? db.prepare('SELECT * FROM businesses WHERE id = ?').get(req.user!.business_id)
    : null;

  const itineraries = req.user!.business_id
    ? db
        .prepare(`
          SELECT
            i.id, i.title, i.days_count, i.budget, i.pace, i.customer_reference,
            i.share_token, i.is_public, i.created_at,
            d.name as destination_name,
            (SELECT COUNT(*) FROM itinerary_places ip WHERE ip.itinerary_id = i.id) as stops_count
          FROM itineraries i
          JOIN destinations d ON d.id = i.destination_id
          WHERE i.business_id = ?
          ORDER BY i.created_at DESC
        `)
        .all(req.user!.business_id)
    : [];

  res.json({ business, itineraries });
});

/* ==================== ADMIN ROUTES ==================== */

apiRouter.get('/admin/overview', requireRole('admin'), (_req, res) => {
  const stats = {
    totalUsers: (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c,
    totalBusinesses: (db.prepare('SELECT COUNT(*) as c FROM businesses').get() as { c: number }).c,
    totalDestinations: (db.prepare('SELECT COUNT(*) as c FROM destinations').get() as { c: number }).c,
    totalAttractions: (db.prepare('SELECT COUNT(*) as c FROM attractions').get() as { c: number }).c,
    verifiedAttractions: (
      db.prepare("SELECT COUNT(*) as c FROM attractions WHERE record_status = 'verified'").get() as { c: number }
    ).c,
    sampleAttractions: (
      db.prepare("SELECT COUNT(*) as c FROM attractions WHERE record_status = 'sample'").get() as { c: number }
    ).c,
    totalItineraries: (db.prepare('SELECT COUNT(*) as c FROM itineraries').get() as { c: number }).c,
    totalReviews: (db.prepare('SELECT COUNT(*) as c FROM reviews').get() as { c: number }).c,
    totalMessages: (db.prepare('SELECT COUNT(*) as c FROM contact_messages').get() as { c: number }).c,
  };

  const users = db
    .prepare(`
      SELECT u.id, u.name, u.email, u.role, u.city, u.is_active, u.created_at,
             b.id as business_id, b.business_name, b.business_type, b.verified as business_verified
      FROM users u
      LEFT JOIN businesses b ON b.user_id = u.id
      ORDER BY u.created_at DESC
    `)
    .all();

  const businesses = db
    .prepare(`
      SELECT b.*, u.name as owner_name, u.email as owner_email
      FROM businesses b
      JOIN users u ON u.id = b.user_id
      ORDER BY b.created_at DESC
    `)
    .all();

  const destinations = db.prepare('SELECT * FROM destinations ORDER BY id ASC').all();
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 30').all();

  res.json({ stats, users, businesses, destinations, messages });
});

apiRouter.patch('/admin/users/:id', requireRole('admin'), (req, res) => {
  const targetId = Number(req.params.id);
  if (!Number.isInteger(targetId)) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }

  const { isActive, role } = req.body || {};
  if (typeof isActive === 'boolean') {
    if (targetId === req.user!.id && !isActive) {
      res.status(400).json({ error: 'You cannot deactivate your own active admin account.' });
      return;
    }
    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, targetId);
  }
  if (role === 'tourist' || role === 'business' || role === 'admin') {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, targetId);
  }

  res.json({ ok: true });
});

apiRouter.patch('/admin/businesses/:id', requireRole('admin'), (req, res) => {
  const businessId = Number(req.params.id);
  const { verified } = req.body || {};
  if (typeof verified === 'boolean') {
    db.prepare('UPDATE businesses SET verified = ? WHERE id = ?').run(verified ? 1 : 0, businessId);
  }
  res.json({ ok: true });
});

apiRouter.post('/admin/destinations', requireRole('admin'), (req, res) => {
  const { name, state, country, tagline, description, latitude, longitude, heroImage } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2 || typeof state !== 'string') {
    res.status(400).json({ error: 'Destination name and state are required.' });
    return;
  }
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    res.status(400).json({ error: 'Valid numeric latitude and longitude are required.' });
    return;
  }

  const slug = slugify(name);
  const cleanHero =
    typeof heroImage === 'string' && isValidHttpOrAssetUrl(heroImage)
      ? heroImage.trim()
      : '/src/assets/images/hero_varanasi_ghats_1796818824533.jpg';

  try {
    const result = db
      .prepare(`
        INSERT INTO destinations (name, slug, state, country, tagline, description, latitude, longitude, hero_image, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `)
      .run(
        name.trim(),
        slug,
        state.trim(),
        typeof country === 'string' && country.trim() ? country.trim() : 'India',
        typeof tagline === 'string' ? tagline.trim() : '',
        typeof description === 'string' ? description.trim() : '',
        lat,
        lng,
        cleanHero
      );
    const dest = db.prepare('SELECT * FROM destinations WHERE id = ?').get(Number(result.lastInsertRowid));
    res.status(201).json({ destination: dest });
  } catch {
    res.status(409).json({ error: 'A destination with that name already exists.' });
  }
});

apiRouter.post('/admin/attractions', requireRole('admin'), (req, res) => {
  const {
    destinationId,
    name,
    category,
    shortDescription,
    latitude,
    longitude,
    estimatedDurationMins,
    estimatedCostInr,
    openingHours,
    budgetTier,
    bestTimeOfDay,
    imageUrl,
    recordStatus,
    isFeatured,
    en,
    hi,
  } = req.body || {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    res.status(400).json({ error: 'Attraction name is required.' });
    return;
  }

  const destId = Number(destinationId) || 1;
  const slug = `${slugify(name)}-${crypto.randomBytes(2).toString('hex')}`;
  const cleanImg =
    typeof imageUrl === 'string' && isValidHttpOrAssetUrl(imageUrl)
      ? imageUrl.trim()
      : '/src/assets/images/kashi_vishwanath_architecture_1796818824119.jpg';

  const lat = latitude !== undefined && latitude !== '' ? Number(latitude) : null;
  const lng = longitude !== undefined && longitude !== '' ? Number(longitude) : null;

  db.exec('BEGIN');
  try {
    const resIns = db
      .prepare(`
        INSERT INTO attractions (
          destination_id, slug, name, category, short_description,
          latitude, longitude, estimated_duration_mins, estimated_cost_inr,
          opening_hours, budget_tier, best_time_of_day, image_url,
          record_status, is_featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        destId,
        slug,
        name.trim(),
        typeof category === 'string' ? category : 'Cultural',
        typeof shortDescription === 'string' ? shortDescription.trim() : '',
        lat !== null && !Number.isNaN(lat) ? lat : null,
        lng !== null && !Number.isNaN(lng) ? lng : null,
        Math.max(15, Number(estimatedDurationMins) || 60),
        typeof estimatedCostInr === 'string' && estimatedCostInr.trim()
          ? estimatedCostInr.trim()
          : 'Unverified — check locally',
        typeof openingHours === 'string' && openingHours.trim()
          ? openingHours.trim()
          : 'Unverified — check locally',
        budgetTier === 'medium' || budgetTier === 'high' ? budgetTier : 'low',
        ['sunrise', 'morning', 'afternoon', 'evening', 'anytime'].includes(bestTimeOfDay)
          ? bestTimeOfDay
          : 'anytime',
        cleanImg,
        recordStatus === 'verified' ? 'verified' : 'sample',
        isFeatured ? 1 : 0
      );

    const attractionId = Number(resIns.lastInsertRowid);

    db.prepare(`
      INSERT INTO attraction_details (
        attraction_id, language_code, name_localized, description,
        historical_background, cultural_significance, interesting_facts,
        audio_narration_text, translation_verified
      ) VALUES (?, 'en', ?, ?, ?, ?, ?, ?, ?)
    `).run(
      attractionId,
      en?.nameLocalized?.trim() || name.trim(),
      en?.description?.trim() || shortDescription || '',
      en?.historicalBackground?.trim() || '',
      en?.culturalSignificance?.trim() || '',
      en?.interestingFacts?.trim() || '',
      en?.audioNarrationText?.trim() || '',
      recordStatus === 'verified' ? 1 : 0
    );

    if (hi?.nameLocalized?.trim()) {
      db.prepare(`
        INSERT INTO attraction_details (
          attraction_id, language_code, name_localized, description,
          historical_background, cultural_significance, interesting_facts,
          audio_narration_text, translation_verified
        ) VALUES (?, 'hi', ?, ?, ?, ?, ?, ?, ?)
      `).run(
        attractionId,
        hi.nameLocalized.trim(),
        hi.description?.trim() || '',
        hi.historicalBackground?.trim() || '',
        hi.culturalSignificance?.trim() || '',
        hi.interestingFacts?.trim() || '',
        hi.audioNarrationText?.trim() || '',
        hi.translationVerified ? 1 : 0
      );
    }

    db.exec('COMMIT');
    res.status(201).json({ id: attractionId, slug });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'Could not create attraction.' });
  }
});

apiRouter.put('/admin/attractions/:id', requireRole('admin'), (req, res) => {
  const attractionId = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM attractions WHERE id = ?').get(attractionId);
  if (!existing) {
    res.status(404).json({ error: 'Attraction not found.' });
    return;
  }

  const {
    name,
    category,
    shortDescription,
    latitude,
    longitude,
    estimatedDurationMins,
    estimatedCostInr,
    openingHours,
    budgetTier,
    bestTimeOfDay,
    imageUrl,
    recordStatus,
    isFeatured,
    en,
    hi,
  } = req.body || {};

  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE attractions SET
        name = COALESCE(?, name),
        category = COALESCE(?, category),
        short_description = COALESCE(?, short_description),
        latitude = ?,
        longitude = ?,
        estimated_duration_mins = COALESCE(?, estimated_duration_mins),
        estimated_cost_inr = COALESCE(?, estimated_cost_inr),
        opening_hours = COALESCE(?, opening_hours),
        budget_tier = COALESCE(?, budget_tier),
        best_time_of_day = COALESCE(?, best_time_of_day),
        image_url = COALESCE(?, image_url),
        record_status = COALESCE(?, record_status),
        is_featured = COALESCE(?, is_featured),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      typeof name === 'string' && name.trim() ? name.trim() : null,
      typeof category === 'string' && category.trim() ? category.trim() : null,
      typeof shortDescription === 'string' ? shortDescription.trim() : null,
      latitude !== undefined && latitude !== '' && !Number.isNaN(Number(latitude)) ? Number(latitude) : null,
      longitude !== undefined && longitude !== '' && !Number.isNaN(Number(longitude)) ? Number(longitude) : null,
      estimatedDurationMins ? Math.max(15, Number(estimatedDurationMins)) : null,
      typeof estimatedCostInr === 'string' ? estimatedCostInr.trim() : null,
      typeof openingHours === 'string' ? openingHours.trim() : null,
      budgetTier === 'low' || budgetTier === 'medium' || budgetTier === 'high' ? budgetTier : null,
      ['sunrise', 'morning', 'afternoon', 'evening', 'anytime'].includes(bestTimeOfDay) ? bestTimeOfDay : null,
      typeof imageUrl === 'string' && isValidHttpOrAssetUrl(imageUrl) ? imageUrl.trim() : null,
      recordStatus === 'verified' || recordStatus === 'sample' ? recordStatus : null,
      typeof isFeatured === 'boolean' ? (isFeatured ? 1 : 0) : null,
      attractionId
    );

    if (en) {
      db.prepare(`
        INSERT INTO attraction_details (
          attraction_id, language_code, name_localized, description,
          historical_background, cultural_significance, interesting_facts,
          audio_narration_text, translation_verified
        ) VALUES (?, 'en', ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(attraction_id, language_code) DO UPDATE SET
          name_localized = excluded.name_localized,
          description = excluded.description,
          historical_background = excluded.historical_background,
          cultural_significance = excluded.cultural_significance,
          interesting_facts = excluded.interesting_facts,
          audio_narration_text = excluded.audio_narration_text,
          translation_verified = excluded.translation_verified
      `).run(
        attractionId,
        en.nameLocalized || name || '',
        en.description || shortDescription || '',
        en.historicalBackground || '',
        en.culturalSignificance || '',
        en.interestingFacts || '',
        en.audioNarrationText || '',
        en.translationVerified ? 1 : 0
      );
    }

    if (hi && (hi.nameLocalized || hi.description || hi.audioNarrationText)) {
      db.prepare(`
        INSERT INTO attraction_details (
          attraction_id, language_code, name_localized, description,
          historical_background, cultural_significance, interesting_facts,
          audio_narration_text, translation_verified
        ) VALUES (?, 'hi', ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(attraction_id, language_code) DO UPDATE SET
          name_localized = excluded.name_localized,
          description = excluded.description,
          historical_background = excluded.historical_background,
          cultural_significance = excluded.cultural_significance,
          interesting_facts = excluded.interesting_facts,
          audio_narration_text = excluded.audio_narration_text,
          translation_verified = excluded.translation_verified
      `).run(
        attractionId,
        hi.nameLocalized || '',
        hi.description || '',
        hi.historicalBackground || '',
        hi.culturalSignificance || '',
        hi.interestingFacts || '',
        hi.audioNarrationText || '',
        hi.translationVerified ? 1 : 0
      );
    }

    db.exec('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'Failed to update attraction details.' });
  }
});

apiRouter.delete('/admin/attractions/:id', requireRole('admin'), (req, res) => {
  const attractionId = Number(req.params.id);
  db.prepare('DELETE FROM attractions WHERE id = ?').run(attractionId);
  res.json({ ok: true });
});

apiRouter.post('/admin/attractions/:id/media', requireRole('admin'), (req, res) => {
  const attractionId = Number(req.params.id);
  const { mediaType, title, url, languageCode, attribution, isVerified } = req.body || {};

  if (mediaType !== 'image' && mediaType !== 'audio' && mediaType !== 'video') {
    res.status(400).json({ error: 'Media type must be image, audio, or video.' });
    return;
  }
  if (typeof url !== 'string' || !isValidHttpOrAssetUrl(url)) {
    res.status(400).json({ error: 'A valid http/https or local asset URL is required.' });
    return;
  }
  if (typeof title !== 'string' || title.trim().length < 2) {
    res.status(400).json({ error: 'Media title is required.' });
    return;
  }

  const ins = db
    .prepare(`
      INSERT INTO media (attraction_id, media_type, title, url, language_code, attribution, is_verified)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      attractionId,
      mediaType,
      title.trim(),
      url.trim(),
      languageCode === 'hi' ? 'hi' : 'en',
      typeof attribution === 'string' ? attribution.trim() : '',
      isVerified ? 1 : 0
    );

  const created = db.prepare('SELECT * FROM media WHERE id = ?').get(Number(ins.lastInsertRowid));
  res.status(201).json({ media: created });
});

apiRouter.delete('/admin/media/:mediaId', requireRole('admin'), (req, res) => {
  const mediaId = Number(req.params.mediaId);
  db.prepare('DELETE FROM media WHERE id = ?').run(mediaId);
  res.json({ ok: true });
});
