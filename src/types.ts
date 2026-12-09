export type UserRole = 'tourist' | 'business' | 'admin';
export type AppLang = 'en' | 'hi';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  preferred_language: AppLang;
  city: string;
  business_id?: number | null;
  business_name?: string | null;
  business_type?: 'hotel' | 'cab_agency' | null;
}

export interface Destination {
  id: number;
  name: string;
  slug: string;
  state: string;
  country: string;
  tagline: string;
  description: string;
  latitude: number;
  longitude: number;
  hero_image: string;
  attraction_count?: number;
}

export interface Attraction {
  id: number;
  destination_id: number;
  destination_name?: string;
  destination_slug?: string;
  destination_state?: string;
  slug: string;
  name: string;
  category: string;
  short_description: string;
  display_name?: string;
  display_description?: string;
  has_hindi_translation?: boolean;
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

export interface AttractionDetail {
  id: number;
  attraction_id: number;
  language_code: AppLang;
  name_localized: string;
  description: string;
  historical_background: string;
  cultural_significance: string;
  interesting_facts: string;
  audio_narration_text: string;
  translation_verified: number;
}

export interface MediaItem {
  id: number;
  attraction_id: number;
  media_type: 'image' | 'audio' | 'video';
  title: string;
  url: string;
  language_code: AppLang;
  attribution: string;
  is_verified: number;
}

export interface ReviewItem {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  reviewer_name: string;
}

export interface ItineraryPlace {
  place_id: number;
  day_number: number;
  order_index: number;
  time_slot: string;
  custom_note: string;
  ai_reason: string;
  attraction_id: number;
  attraction_slug: string;
  attraction_name: string;
  category: string;
  short_description: string;
  latitude: number | null;
  longitude: number | null;
  estimated_duration_mins: number;
  estimated_cost_inr: string;
  opening_hours: string;
  image_url: string;
  record_status: 'verified' | 'sample';
}

export interface Itinerary {
  id: number;
  userId?: number | null;
  businessId?: number | null;
  businessName?: string | null;
  businessType?: string | null;
  destinationId: number;
  destinationName: string;
  destinationSlug: string;
  destinationState: string;
  destinationLat: number;
  destinationLng: number;
  title: string;
  summary: string;
  daysCount: number;
  budget: 'low' | 'medium' | 'high';
  pace: 'relaxed' | 'moderate' | 'fast';
  interests: string[];
  groupSize: number;
  travelDate: string;
  customerReference?: string;
  shareToken: string;
  isPublic: boolean;
  isSaved: boolean;
  aiEnhanced: boolean;
  createdAt: string;
  places: ItineraryPlace[];
}

export interface ItinerarySummary {
  id: number;
  title: string;
  summary: string;
  days_count: number;
  budget: string;
  pace: string;
  interests_json: string;
  group_size: number;
  travel_date: string;
  customer_reference?: string;
  share_token: string;
  is_public: number;
  is_saved: number;
  ai_enhanced: number;
  created_at: string;
  destination_name: string;
  stops_count: number;
}
