import { GoogleGenAI, Type } from '@google/genai';
import { db } from './db.ts';

export interface ItineraryGenerationInput {
  destinationId: number;
  days: number;
  budget: 'low' | 'medium' | 'high';
  interests: string[];
  pace: 'relaxed' | 'moderate' | 'fast';
  groupSize: number;
  travelDate?: string;
}

interface AttractionCandidate {
  id: number;
  slug: string;
  name: string;
  category: string;
  short_description: string;
  latitude: number | null;
  longitude: number | null;
  estimated_duration_mins: number;
  estimated_cost_inr: string;
  opening_hours: string;
  budget_tier: 'low' | 'medium' | 'high';
  best_time_of_day: 'sunrise' | 'morning' | 'afternoon' | 'evening' | 'anytime';
  image_url: string;
  record_status: 'verified' | 'sample';
  is_featured: number;
}

export interface ScheduledStop {
  attractionId: number;
  dayNumber: number;
  orderIndex: number;
  timeSlot: string;
  aiReason: string;
  customNote: string;
}

export interface GeneratedItineraryPlan {
  title: string;
  summary: string;
  aiEnhanced: boolean;
  stops: ScheduledStop[];
}

const INTEREST_TO_CATEGORIES: Record<string, string[]> = {
  spirituality: ['Religious and spiritual', 'Ghats and riverfront'],
  history: ['Historical', 'Architecture'],
  culture: ['Cultural', 'Ghats and riverfront'],
  food: ['Food and local experiences'],
  architecture: ['Architecture', 'Historical'],
  'local experiences': ['Food and local experiences', 'Ghats and riverfront', 'Cultural'],
};

const PACE_CONFIG: Record<'relaxed' | 'moderate' | 'fast', { targetPerDay: number; maxMinsPerDay: number }> = {
  relaxed: { targetPerDay: 2, maxMinsPerDay: 220 },
  moderate: { targetPerDay: 3, maxMinsPerDay: 340 },
  fast: { targetPerDay: 4, maxMinsPerDay: 460 },
};

const TIME_SLOTS_BY_PERIOD: Record<string, string[]> = {
  sunrise: ['06:00 AM – 07:30 AM', '06:15 AM – 07:30 AM'],
  morning: ['08:30 AM – 10:30 AM', '09:30 AM – 11:30 AM', '10:30 AM – 12:00 PM'],
  afternoon: ['01:30 PM – 03:00 PM', '03:00 PM – 04:30 PM', '03:30 PM – 05:00 PM'],
  evening: ['05:30 PM – 07:00 PM', '06:00 PM – 07:30 PM'],
  anytime: ['11:00 AM – 12:15 PM', '02:00 PM – 03:30 PM', '04:00 PM – 05:15 PM'],
};

function scoreAttraction(
  attr: AttractionCandidate,
  normalizedInterests: string[],
  budget: 'low' | 'medium' | 'high'
): number {
  let score = 10;

  // Interest match
  let matchedCategories = 0;
  for (const interest of normalizedInterests) {
    const mapped = INTEREST_TO_CATEGORIES[interest] || [];
    if (mapped.includes(attr.category)) {
      score += 35;
      matchedCategories += 1;
    }
  }
  if (matchedCategories > 1) {
    score += 10;
  }

  // Record quality & prominence
  if (attr.record_status === 'verified') score += 12;
  if (attr.is_featured === 1) score += 16;

  // Budget suitability
  if (budget === 'low') {
    if (attr.budget_tier === 'low') score += 18;
    else if (attr.budget_tier === 'medium') score -= 8;
    else score -= 20;
  } else if (budget === 'medium') {
    if (attr.budget_tier === 'low' || attr.budget_tier === 'medium') score += 10;
  } else {
    score += 6;
  }

  return score;
}

function defaultReasonFor(attr: AttractionCandidate, interests: string[]): string {
  const interestStr = interests.length > 0 ? interests.join(', ') : 'cultural discovery';
  return `Selected from verified Varanasi records for ${attr.category.toLowerCase()} alignment with your ${interestStr} preferences (${attr.estimated_duration_mins} min suggested visit).`;
}

function assignSlotTime(
  bestTime: AttractionCandidate['best_time_of_day'],
  indexInDay: number,
  totalInDay: number
): string {
  if (indexInDay === 0 && bestTime === 'sunrise') return TIME_SLOTS_BY_PERIOD.sunrise[0];
  if (indexInDay === totalInDay - 1 && bestTime === 'evening') return TIME_SLOTS_BY_PERIOD.evening[1];

  const defaultDayTimeline = [
    '06:30 AM – 08:00 AM',
    '09:30 AM – 11:15 AM',
    '02:00 PM – 03:45 PM',
    '05:30 PM – 07:15 PM',
    '07:30 PM – 08:45 PM',
  ];
  return defaultDayTimeline[Math.min(indexInDay, defaultDayTimeline.length - 1)];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateHybridItinerary(
  input: ItineraryGenerationInput
): Promise<GeneratedItineraryPlan> {
  const dest = db
    .prepare('SELECT id, name, state FROM destinations WHERE id = ? AND is_active = 1')
    .get(input.destinationId) as { id: number; name: string; state: string } | undefined;

  if (!dest) {
    throw new Error('Selected destination was not found or is inactive.');
  }

  const allAttractions = db
    .prepare(`
      SELECT id, slug, name, category, short_description, latitude, longitude,
             estimated_duration_mins, estimated_cost_inr, opening_hours,
             budget_tier, best_time_of_day, image_url, record_status, is_featured
      FROM attractions
      WHERE destination_id = ?
    `)
    .all(input.destinationId) as unknown as AttractionCandidate[];

  if (allAttractions.length === 0) {
    throw new Error('No attractions available in database for this destination.');
  }

  const normalizedInterests = input.interests.map((i) => i.trim().toLowerCase());

  // Step 1 & 2: Score & rank deterministically
  const ranked = [...allAttractions].sort((a, b) => {
    const scoreDiff =
      scoreAttraction(b, normalizedInterests, input.budget) -
      scoreAttraction(a, normalizedInterests, input.budget);
    if (scoreDiff !== 0) return scoreDiff;
    return a.id - b.id;
  });

  // Step 3 & 4: Arrange into day-wise realistic schedule with zero duplicates
  const paceCfg = PACE_CONFIG[input.pace];
  const usedIds = new Set<number>();
  const dayBuckets: AttractionCandidate[][] = Array.from({ length: input.days }, () => []);

  // First ensure signature evening/sunrise rhythm on Day 1 if matching or high priority
  const periodOrder: Record<string, number> = {
    sunrise: 1,
    morning: 2,
    anytime: 3,
    afternoon: 4,
    evening: 5,
  };

  for (let dayIdx = 0; dayIdx < input.days; dayIdx++) {
    let dayMinutes = 0;
    const bucket = dayBuckets[dayIdx];

    // Pick diverse categories per day where possible
    const dayCategories = new Set<string>();

    for (const candidate of ranked) {
      if (usedIds.has(candidate.id)) continue;
      if (bucket.length >= paceCfg.targetPerDay) break;
      if (dayMinutes + candidate.estimated_duration_mins > paceCfg.maxMinsPerDay && bucket.length >= 2) {
        continue;
      }

      // Encourage variety within a single day if other candidates remain
      const alreadyHasCat = dayCategories.has(candidate.category);
      if (alreadyHasCat && bucket.length < paceCfg.targetPerDay) {
        // Look ahead to see if a different-category top candidate fits
        const alt = ranked.find(
          (other) =>
            !usedIds.has(other.id) &&
            !dayCategories.has(other.category) &&
            dayMinutes + other.estimated_duration_mins <= paceCfg.maxMinsPerDay + 45
        );
        if (alt) {
          bucket.push(alt);
          usedIds.add(alt.id);
          dayCategories.add(alt.category);
          dayMinutes += alt.estimated_duration_mins;
          continue;
        }
      }

      bucket.push(candidate);
      usedIds.add(candidate.id);
      dayCategories.add(candidate.category);
      dayMinutes += candidate.estimated_duration_mins;
    }

    // Sort stops within the day chronologically by best_time_of_day
    bucket.sort((a, b) => (periodOrder[a.best_time_of_day] || 3) - (periodOrder[b.best_time_of_day] || 3));
  }

  const ruleStops: ScheduledStop[] = [];
  const selectedAttractionMap = new Map<number, AttractionCandidate>();

  dayBuckets.forEach((bucket, dayIdx) => {
    bucket.forEach((attr, orderIdx) => {
      selectedAttractionMap.set(attr.id, attr);
      ruleStops.push({
        attractionId: attr.id,
        dayNumber: dayIdx + 1,
        orderIndex: orderIdx + 1,
        timeSlot: assignSlotTime(attr.best_time_of_day, orderIdx, bucket.length),
        aiReason: defaultReasonFor(attr, input.interests),
        customNote: '',
      });
    });
  });

  const interestTitlePart =
    input.interests.length > 0 ? input.interests.slice(0, 2).join(' & ') : 'Cultural Heritage';
  let title = `${input.days}-Day ${dest.name} ${interestTitlePart} Journey`;
  let summary = `A ${input.pace}-paced ${input.days}-day ${dest.name} itinerary curated for ${input.groupSize} ${
    input.groupSize === 1 ? 'traveler' : 'travelers'
  } (${input.budget} budget), combining ${ruleStops.length} verified database landmarks without repeats.`;
  let aiEnhanced = false;

  // Step 5: Optional Gemini personalization (strictly grounded to selected IDs)
  const aiClient = getGeminiClient();
  if (aiClient && ruleStops.length > 0) {
    try {
      const selectedPayload = ruleStops.map((s) => {
        const a = selectedAttractionMap.get(s.attractionId)!;
        return {
          attractionId: a.id,
          dayNumber: s.dayNumber,
          timeSlot: s.timeSlot,
          name: a.name,
          category: a.category,
          shortDescription: a.short_description,
        };
      });

      const prompt = [
        `You are personalizing a travel itinerary for ${dest.name}, ${dest.state}, India.`,
        `Preferences: ${input.days} days, ${input.budget} budget, ${input.pace} pace, group size ${input.groupSize}, interests: ${input.interests.join(', ') || 'General Culture'}.`,
        `CRITICAL SAFETY RULES:`,
        `1. Do NOT invent new attractions, prices, opening hours, or coordinates.`,
        `2. Only reference attractionId values from the provided list.`,
        `3. Write concise, accurate explanations tailored to the user's interests and time of day.`,
        `Selected DB attractions:`,
        JSON.stringify(selectedPayload),
      ].join('\n');

      const geminiPromise = aiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a careful cultural travel editor for Varanasi. Only explain the exact database attractions provided. Keep descriptions grounded and under 2 sentences each.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              itineraryTitle: { type: Type.STRING },
              tripSummary: { type: Type.STRING },
              reasons: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    attractionId: { type: Type.INTEGER },
                    whyRecommended: { type: Type.STRING },
                    practicalTip: { type: Type.STRING },
                  },
                  required: ['attractionId', 'whyRecommended'],
                },
              },
            },
            required: ['itineraryTitle', 'tripSummary', 'reasons'],
          },
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Gemini personalization timeout')), 9000)
      );

      const response = await Promise.race([geminiPromise, timeoutPromise]);
      const rawText = (response.text ?? '').trim();
      if (rawText) {
        const parsed = JSON.parse(rawText) as {
          itineraryTitle?: string;
          tripSummary?: string;
          reasons?: Array<{ attractionId?: number; whyRecommended?: string; practicalTip?: string }>;
        };

        if (parsed.itineraryTitle && parsed.itineraryTitle.trim().length > 4) {
          title = parsed.itineraryTitle.trim().slice(0, 120);
        }
        if (parsed.tripSummary && parsed.tripSummary.trim().length > 12) {
          summary = parsed.tripSummary.trim().slice(0, 450);
        }
        if (Array.isArray(parsed.reasons)) {
          const reasonMap = new Map<number, { why: string; tip: string }>();
          for (const r of parsed.reasons) {
            if (
              typeof r.attractionId === 'number' &&
              selectedAttractionMap.has(r.attractionId) &&
              typeof r.whyRecommended === 'string' &&
              r.whyRecommended.trim().length > 5
            ) {
              reasonMap.set(r.attractionId, {
                why: r.whyRecommended.trim().slice(0, 320),
                tip: typeof r.practicalTip === 'string' ? r.practicalTip.trim().slice(0, 180) : '',
              });
            }
          }
          if (reasonMap.size > 0) {
            for (const stop of ruleStops) {
              const found = reasonMap.get(stop.attractionId);
              if (found) {
                stop.aiReason = found.why;
                if (found.tip) stop.customNote = found.tip;
              }
            }
            aiEnhanced = true;
          }
        }
      }
    } catch (err) {
      console.warn('Gemini personalization skipped; using rule-based itinerary:', (err as Error).message);
    }
  }

  return {
    title,
    summary,
    aiEnhanced,
    stops: ruleStops,
  };
}
