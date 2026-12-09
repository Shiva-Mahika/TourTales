export interface SeedAttraction {
  slug: string;
  name: string;
  category:
    | 'Religious and spiritual'
    | 'Historical'
    | 'Cultural'
    | 'Architecture'
    | 'Food and local experiences'
    | 'Ghats and riverfront';
  short_description: string;
  latitude: number;
  longitude: number;
  estimated_duration_mins: number;
  estimated_cost_inr: string;
  opening_hours: string;
  budget_tier: 'low' | 'medium' | 'high';
  best_time_of_day: 'sunrise' | 'morning' | 'afternoon' | 'evening' | 'anytime';
  image_url: string;
  record_status: 'verified' | 'sample';
  is_featured: number;
  en: {
    name_localized: string;
    description: string;
    historical_background: string;
    cultural_significance: string;
    interesting_facts: string;
    audio_narration_text: string;
    translation_verified: number;
  };
  hi?: {
    name_localized: string;
    description: string;
    historical_background: string;
    cultural_significance: string;
    interesting_facts: string;
    audio_narration_text: string;
    translation_verified: number;
  };
  video?: {
    title: string;
    url: string;
    attribution: string;
    is_verified: number;
  };
}

const IMG_HERO_GHATS = '/src/assets/images/hero_varanasi_ghats_1796818824533.jpg';
const IMG_TEMPLE = '/src/assets/images/kashi_vishwanath_architecture_1796818824119.jpg';
const IMG_AARTI = '/src/assets/images/dashashwamedh_evening_aarti_1796818825269.jpg';
const IMG_SARNATH = '/src/assets/images/sarnath_dhamek_stupa_1796818826192.jpg';
const IMG_FORT = '/src/assets/images/ramnagar_fort_riverfront_1796818824550.jpg';
const IMG_FOOD = '/src/assets/images/varanasi_culinary_lanes_1796818826138.jpg';

export const VARANASI_DESTINATION = {
  name: 'Varanasi',
  slug: 'varanasi',
  state: 'Uttar Pradesh',
  country: 'India',
  tagline: 'The Living Riverfront of Kashi',
  description:
    'Set along a sweeping crescent of the Ganga in Uttar Pradesh, Varanasi (ancient Kashi) weaves sacred ghats, classical music lineages, Buddhist heritage at nearby Sarnath, and bustling culinary lanes into one continuous living chronicle.',
  latitude: 25.3176,
  longitude: 82.9739,
  hero_image: IMG_HERO_GHATS,
};

export const VARANASI_ATTRACTIONS: SeedAttraction[] = [
  {
    slug: 'kashi-vishwanath-temple',
    name: 'Kashi Vishwanath Temple',
    category: 'Religious and spiritual',
    short_description:
      'One of the twelve sacred Jyotirlinga shrines dedicated to Lord Shiva, standing near the western bank of the Ganga.',
    latitude: 25.3109,
    longitude: 83.0107,
    estimated_duration_mins: 90,
    estimated_cost_inr: 'Free general darshan; special darshan fees vary — verify on official trust portal',
    opening_hours: 'Early morning to late night with scheduled aarti intervals — verify official trust timings',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 1,
    en: {
      name_localized: 'Shri Kashi Vishwanath Temple',
      description:
        'Located in the historic Vishwanath Gali quarter and connected directly to the riverfront via the Kashi Vishwanath Dham corridor, this revered Shiva shrine anchors spiritual life in Varanasi.',
      historical_background:
        'Mentioned in Puranic texts for centuries, the present temple structure was commissioned in 1780 by Maharani Ahilyabai Holkar of Indore after earlier structures were destroyed. Its spires were later plated with gold donated by Maharaja Ranjit Singh in the 19th century.',
      cultural_significance:
        'Revered as one of the twelve Jyotirlingas across India, pilgrims traditionally bathe in the Ganga before walking up to offer water and bel leaves inside the sanctum.',
      interesting_facts:
        'Phones, cameras, and leather items are not permitted inside the main sanctum perimeter; secure lockers are available near the corridor gates.',
      audio_narration_text:
        'Welcome to Shri Kashi Vishwanath Temple, the spiritual heart of Varanasi. Built in its current form by Maharani Ahilyabai Holkar in 1780, the temple houses one of India’s twelve revered Jyotirlingas. Notice the gold-plated spires above the sanctum, gifted by Maharaja Ranjit Singh, and listen to the rhythmic temple bells echoing down toward the Ganga.',
      translation_verified: 1,
    },
    hi: {
      name_localized: 'श्री काशी विश्वनाथ मंदिर',
      description:
        'विश्वनाथ गली क्षेत्र में स्थित और काशी विश्वनाथ धाम कॉरिडोर से गंगा तट से जुड़ा यह पावन शिव मंदिर वाराणसी की आध्यात्मिक परंपरा का प्रमुख केंद्र है।',
      historical_background:
        'पौराणिक ग्रंथों में सदियों से वर्णित इस मंदिर का वर्तमान स्वरूप 1780 में इंदौर की महारानी अहिल्याबाई होल्कर द्वारा निर्मित कराया गया था। बाद में 19वीं शताब्दी में महाराजा रणजीत सिंह ने इसके शिखर पर स्वर्ण पत्र चढ़वाए।',
      cultural_significance:
        'भारत के बारह ज्योतिर्लिंगों में प्रमुख होने के कारण, श्रद्धालु परंपरागत रूप से गंगा स्नान के बाद जल और बेलपत्र अर्पित करने यहां आते हैं।',
      interesting_facts:
        'मुख्य गर्भगृह परिसर के भीतर मोबाइल फोन, कैमरा और चमड़े की वस्तुएं ले जाना वर्जित है; प्रवेश द्वारों के पास लॉकर की सुविधा उपलब्ध रहती है।',
      audio_narration_text:
        'श्री काशी विश्वनाथ मंदिर में आपका स्वागत है। 1780 में महारानी अहिल्याबाई होल्कर द्वारा निर्मित यह मंदिर भारत के बारह ज्योतिर्लिंगों में से एक है। इसके स्वर्ण शिखर और गंगा की ओर जाती गलियां काशी की जीवंत आस्था को दर्शाती हैं।',
      translation_verified: 1,
    },
    video: {
      title: 'Kashi Vishwanath Dham & Old Kashi Heritage Overview',
      url: 'https://www.youtube.com/watch?v=4vN8v4lP1o0',
      attribution: 'Public cultural documentary reference (verify availability online)',
      is_verified: 0,
    },
  },
  {
    slug: 'dashashwamedh-ghat',
    name: 'Dashashwamedh Ghat',
    category: 'Ghats and riverfront',
    short_description:
      'Varanasi’s central and liveliest riverfront ghat, renowned for its choreographed evening Ganga Aarti.',
    latitude: 25.3068,
    longitude: 83.0104,
    estimated_duration_mins: 90,
    estimated_cost_inr: 'Free public riverfront access; shared or private boat viewing fares vary (unverified)',
    opening_hours: 'Open 24 hours; evening Ganga Aarti takes place around dusk (seasonal timing)',
    budget_tier: 'low',
    best_time_of_day: 'evening',
    image_url: IMG_AARTI,
    record_status: 'verified',
    is_featured: 1,
    en: {
      name_localized: 'Dashashwamedh Ghat',
      description:
        'Steps from Godowlia Crossing lead down to Dashashwamedh Ghat, where pilgrims, priests, flower sellers, and wooden riverboats gather from dawn until the evening fire ceremony.',
      historical_background:
        'According to tradition, Lord Brahma performed the Dasa-Ashwamedha sacrifice here to welcome Lord Shiva. The modern stone ghat was rebuilt in the 18th century under Peshwa Balaji Baji Rao and later renovated by Ahilyabai Holkar.',
      cultural_significance:
        'Every evening at dusk, priests perform the synchronized Ganga Aarti with multi-tiered brass lamps, conch shells, and devotional chants before large crowds on the steps and on moored boats.',
      interesting_facts:
        'Arriving 45–60 minutes before sunset helps secure unobstructed seating along the upper stone balconies or steps.',
      audio_narration_text:
        'You are standing at Dashashwamedh Ghat, the vibrant ceremonial center of the Varanasi riverfront. Rebuilt in the eighteenth century by Peshwa Balaji Baji Rao, these broad stone steps host the daily evening Ganga Aarti, where brass lamps, conch shells, and chants illuminate the twilight waters.',
      translation_verified: 1,
    },
    hi: {
      name_localized: 'दशाश्वमेध घाट',
      description:
        'गोदौलिया चौराहे से कुछ ही दूरी पर स्थित दशाश्वमेध घाट वाराणसी का सबसे जीवंत नदी तट है, जो अपनी संध्या गंगा आरती के लिए विश्व प्रसिद्ध है।',
      historical_background:
        'मान्यता के अनुसार भगवान ब्रह्मा ने यहां दस अश्वमेध यज्ञ किए थे। वर्तमान पक्के घाट का निर्माण 18वीं शताब्दी में पेशवा बालाजी बाजीराव के समय हुआ और बाद में अहिल्याबाई होल्कर ने इसका जीर्णोद्धार कराया।',
      cultural_significance:
        'प्रतिदिन सूर्यास्त के समय यहां पुजारियों द्वारा विशाल पीतल के दीपों, शंखनाद और मंत्रोच्चार के साथ भव्य गंगा आरती की जाती है।',
      interesting_facts:
        'शाम की आरती के लिए सूर्यास्त से लगभग 45 से 60 मिनट पहले पहुंचना बेहतर रहता है ताकि बैठने का उचित स्थान मिल सके।',
      audio_narration_text:
        'दशाश्वमेध घाट पर आपका स्वागत है। अठारहवीं शताब्दी में निर्मित यह घाट अपनी दैनिक संध्या गंगा आरती के लिए प्रसिद्ध है, जहां दीपों की रोशनी और शंख ध्वनि पूरे तट को आलोकित करती है।',
      translation_verified: 1,
    },
  },
  {
    slug: 'assi-ghat',
    name: 'Assi Ghat',
    category: 'Ghats and riverfront',
    short_description:
      'Southernmost major ghat famed for tranquil Subah-e-Banaras sunrise rituals, classical music, and morning boat rides.',
    latitude: 25.2893,
    longitude: 83.0067,
    estimated_duration_mins: 75,
    estimated_cost_inr: 'Free ghat access; morning boat rides priced locally',
    opening_hours: 'Open 24 hours; Subah-e-Banaras program begins around sunrise',
    budget_tier: 'low',
    best_time_of_day: 'sunrise',
    image_url: IMG_HERO_GHATS,
    record_status: 'verified',
    is_featured: 1,
    en: {
      name_localized: 'Assi Ghat',
      description:
        'Marking the confluence of the Assi stream with the Ganga, Assi Ghat offers wide open stone embankments, student cafés, yoga mornings, and calm embarkation for dawn river walks.',
      historical_background:
        'Referenced in classical Sanskrit texts including the Kashi Khanda, Assi Ghat sits at the southern boundary of traditional sacred Varanasi and has long hosted scholars and travelers.',
      cultural_significance:
        'The daily Subah-e-Banaras cultural dawn program pairs Vedic chanting, morning aarti, and Hindustani classical ragas as sunlight breaks over the eastern sandbank.',
      interesting_facts:
        'Many travelers start a morning heritage walk at Assi Ghat and stroll northward along the continuous riverfront ghats toward Dashashwamedh.',
      audio_narration_text:
        'Welcome to Assi Ghat at the southern curve of Varanasi. Here, where the Assi stream meets the Ganga, mornings open with Subah-e-Banaras—a peaceful blend of Vedic chants, morning aarti, and classical ragas as rowboats push off into the dawn mist.',
      translation_verified: 1,
    },
    hi: {
      name_localized: 'अस्सी घाट',
      description:
        'वाराणसी के दक्षिणी छोर पर स्थित अस्सी घाट सुबह-ए-बनारस के प्रातःकालीन सांस्कृतिक कार्यक्रम, योग और शांत नौका विहार के लिए जाना जाता है।',
      historical_background:
        'काशी खंड जैसे प्राचीन ग्रंथों में वर्णित अस्सी घाट अस्सी और गंगा के संगम क्षेत्र का प्रतीक है और सदियों से विद्वानों व यात्रियों का प्रिय स्थल रहा है।',
      cultural_significance:
        'प्रतिदिन सूर्योदय के समय आयोजित सुबह-ए-बनारस में वैदिक मंत्रोच्चार, प्रातः आरती और शास्त्रीय संगीत की प्रस्तुति होती है।',
      interesting_facts:
        'कई यात्री सुबह की सैर अस्सी घाट से शुरू कर नदी किनारे पैदल चलते हुए दशाश्वमेध घाट तक जाते हैं।',
      audio_narration_text:
        'अस्सी घाट पर आपका स्वागत है। अस्सी और गंगा के इस संगम तट पर हर सुबह संगीत, योग और सूर्योदय की सुनहरी किरणों के साथ काशी का शांत स्वरूप दिखाई देता है।',
      translation_verified: 1,
    },
  },
  {
    slug: 'manikarnika-ghat',
    name: 'Manikarnika Ghat',
    category: 'Ghats and riverfront',
    short_description:
      'Ancient cremation ghat holding profound philosophical significance in Hindu traditions of liberation (moksha).',
    latitude: 25.3108,
    longitude: 83.0138,
    estimated_duration_mins: 45,
    estimated_cost_inr: 'Free public access (observe respectfully without photography)',
    opening_hours: 'Open 24 hours',
    budget_tier: 'low',
    best_time_of_day: 'anytime',
    image_url: IMG_HERO_GHATS,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Manikarnika Ghat',
      description:
        'Positioned between Scindia Ghat and Dashashwamedh Ghat, Manikarnika is one of the oldest continuously active cremation grounds in India.',
      historical_background:
        'Mentioned in Gupta-era inscriptions from the 5th century CE, Manikarnika takes its name from mythology associating the nearby stepped well (Manikarnika Kund) with Shiva and Parvati.',
      cultural_significance:
        'In Hindu belief, cremation at Manikarnika represents the completion of the earthly cycle and spiritual liberation. Visitors are expected to observe quietly and refrain from taking photographs.',
      interesting_facts:
        'Near the ghat stands the tilted Ratneshwar Mahadev Temple at Scindia Ghat, partially submerged during monsoon floods.',
      audio_narration_text:
        'Manikarnika Ghat is among the oldest and most philosophically significant ghats in Kashi, referenced in inscriptions as early as the fifth century. Visitors are kindly reminded to remain quiet and avoid photography out of respect for mourning families.',
      translation_verified: 1,
    },
    hi: {
      name_localized: 'मणिकर्णिका घाट',
      description:
        'सिंधिया और दशाश्वमेध घाट के मध्य स्थित मणिकर्णिका घाट हिंदू परंपरा में मोक्ष और जीवन-चक्र की गहन दार्शनिक मान्यता से जुड़ा प्राचीन महाश्मशान है।',
      historical_background:
        'पांचवीं शताब्दी के गुप्तकालीन अभिलेखों में भी इसका उल्लेख मिलता है। पास स्थित मणिकर्णिका कुंड से जुड़ी पौराणिक कथाओं के कारण इसका यह नाम पड़ा।',
      cultural_significance:
        'श्रद्धालुओं के लिए यह स्थल जीवन की नश्वरता और आध्यात्मिक मुक्ति का प्रतीक है। यहां शोक संतप्त परिवारों के सम्मान में फोटोग्राफी से बचना आवश्यक है।',
      interesting_facts:
        'इसके पास ही सिंधिया घाट पर झुका हुआ रत्नेश्वर महादेव मंदिर स्थित है, जो मानसून में आंशिक रूप से जलमग्न हो जाता है।',
      audio_narration_text:
        'मणिकर्णिका घाट काशी के प्राचीनतम घाटों में से एक है। यहां आकर शोक संतप्त परिवारों की मर्यादा का सम्मान करते हुए शांत भाव से अवलोकन करें और कैमरा बंद रखें।',
      translation_verified: 1,
    },
  },
  {
    slug: 'sankat-mochan-hanuman-temple',
    name: 'Sankat Mochan Hanuman Temple',
    category: 'Religious and spiritual',
    short_description:
      'Serene woodland temple complex established in honor of Lord Hanuman and associated with poet-saint Tulsidas.',
    latitude: 25.282,
    longitude: 82.9998,
    estimated_duration_mins: 60,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Morning and evening darshan hours; exact schedule unverified — check at gate',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Sankat Mochan Hanuman Temple',
      description:
        'Shaded by mature trees near Banaras Hindu University, Sankat Mochan Temple draws devotees daily for peaceful prayer and Tuesday/Saturday recitations.',
      historical_background:
        'Tradition credits 16th-century poet-saint Goswami Tulsidas, author of the Ramcharitmanas, with establishing worship at this site; the modern shrine layout took shape in the early 20th century with support from Pandit Madan Mohan Malaviya.',
      cultural_significance:
        'Each spring, the temple courtyard hosts the celebrated Sankat Mochan Sangeet Samaroh, an all-night classical music and dance festival welcoming India’s finest vocalists and instrumentalists.',
      interesting_facts:
        'Photography and mobile devices are restricted inside the sanctum courtyard; besan laddoo prasad is offered by devotees.',
      audio_narration_text:
        'Welcome to Sankat Mochan Hanuman Temple, founded in the spiritual lineage of poet-saint Tulsidas. Beyond daily devotion, this courtyard is famous across India for the annual Sankat Mochan Sangeet Samaroh classical music festival.',
      translation_verified: 1,
    },
  },
  {
    slug: 'durga-kund-temple',
    name: 'Durga Kund Temple',
    category: 'Religious and spiritual',
    short_description:
      'Eighteenth-century Nagara-style red sandstone temple dedicated to Goddess Durga beside a historic stepped tank.',
    latitude: 25.2886,
    longitude: 82.9991,
    estimated_duration_mins: 45,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Morning to night (midday break may apply — unverified)',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Durga Kund Temple',
      description:
        'Built in vivid ochre-red stone alongside the rectangular Durga Kund water tank, this temple exemplifies North Indian multi-tiered shikhara architecture.',
      historical_background:
        'Commissioned in the 18th century by the Queen of Natore (Bengal), the temple overlooks a sacred stepped pond traditionally connected to the river’s old water channels.',
      cultural_significance:
        'The shrine attracts major devotional gatherings during Navratri and Tuesday evenings, and stands just steps away from Tulsi Manas Temple.',
      interesting_facts:
        'The stepped stone water tank adjacent to the temple reflects the carved red spire at dusk.',
      audio_narration_text:
        'Durga Kund Temple was built in the eighteenth century by the Queen of Natore. Its distinctive red ochre stonework and stepped pond make it one of southern Varanasi’s most recognizable architectural shrines.',
      translation_verified: 1,
    },
  },
  {
    slug: 'tulsi-manas-temple',
    name: 'Tulsi Manas Temple',
    category: 'Cultural',
    short_description:
      'White marble temple inscribed with verses from the Ramcharitmanas, marking where Tulsidas composed the epic.',
    latitude: 25.2869,
    longitude: 82.9999,
    estimated_duration_mins: 45,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Morning and evening hours — verify midday closure locally',
    budget_tier: 'low',
    best_time_of_day: 'afternoon',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Tulsi Manas Temple',
      description:
        'Constructed in 1964 in white marble set within landscaped gardens, Tulsi Manas Temple preserves the verses of Goswami Tulsidas’s Awadhi Ramayana.',
      historical_background:
        'Built by the Sureka family and inaugurated in 1964, the temple stands near the spot where Goswami Tulsidas is believed to have written the Ramcharitmanas in the 16th century.',
      cultural_significance:
        'Its interior marble walls are engraved with couplets and scenes from the Ramcharitmanas, serving as both a place of reflection and an architectural literary archive.',
      interesting_facts:
        'The upper floor features small traditional diorama displays depicting episodes from the epic.',
      audio_narration_text:
        'Inside Tulsi Manas Temple, every marble wall doubles as a readable manuscript, displaying engraved verses from Goswami Tulsidas’s sixteenth-century Ramcharitmanas.',
      translation_verified: 1,
    },
  },
  {
    slug: 'banaras-hindu-university',
    name: 'Banaras Hindu University (BHU) Campus',
    category: 'Architecture',
    short_description:
      'Sprawling crescent-shaped university campus founded in 1916 with Indo-Gothic and traditional Indian stone architecture.',
    latitude: 25.2677,
    longitude: 82.9913,
    estimated_duration_mins: 90,
    estimated_cost_inr: 'Free campus access',
    opening_hours: 'Daytime campus access',
    budget_tier: 'low',
    best_time_of_day: 'afternoon',
    image_url: IMG_FORT,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Banaras Hindu University',
      description:
        'Covering over 1,300 acres in southern Varanasi, BHU’s tree-lined avenues, circular layout, and ornate sandstone academic buildings offer a calm contrast to the old city lanes.',
      historical_background:
        'Founded in 1916 by Pandit Madan Mohan Malaviya with support from Maharaja Prabhu Narayan Singh of Benares and Dr. Annie Besant, BHU became one of Asia’s largest residential universities.',
      cultural_significance:
        'A hub of Sanskrit studies, Indian classical music, fine arts, and modern sciences, the campus also houses Bharat Kala Bhavan and the New Vishwanath Temple.',
      interesting_facts:
        'The campus streets are laid out in concentric semicircular arcs radiating from the central amphitheater ground.',
      audio_narration_text:
        'Founded in 1916 by Pandit Madan Mohan Malaviya, Banaras Hindu University blends classical Indian architectural motifs with shaded tree-lined avenues, housing both the Bharat Kala Bhavan museum and New Vishwanath Temple.',
      translation_verified: 1,
    },
  },
  {
    slug: 'bharat-kala-bhavan',
    name: 'Bharat Kala Bhavan Museum',
    category: 'Cultural',
    short_description:
      'Renowned university museum inside BHU preserving miniature paintings, sculptures, textiles, and literary manuscripts.',
    latitude: 25.2662,
    longitude: 82.9937,
    estimated_duration_mins: 90,
    estimated_cost_inr: 'Nominal ticket fee — verify current rate at museum desk',
    opening_hours: 'Daytime museum hours (closed Sundays & university holidays — verify locally)',
    budget_tier: 'medium',
    best_time_of_day: 'afternoon',
    image_url: IMG_FORT,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Bharat Kala Bhavan Museum',
      description:
        'Established with guidance from art historian Rai Krishnadasa, this museum showcases Indian painting traditions, Banarasi brocades, terracotta, and ancient stone sculptures.',
      historical_background:
        'Founded in 1920 and later integrated into BHU, the museum’s first honorary chairperson was Rabindranath Tagore.',
      cultural_significance:
        'Its galleries offer rare insight into Pahari, Mughal, and Rajasthani miniature schools alongside historic Varanasi silk weaves and archaeological relics.',
      interesting_facts:
        'The museum holds an impressive collection of early Banarasi brocade textiles and historic coins.',
      audio_narration_text:
        'Bharat Kala Bhavan inside BHU was co-nurtured by Rai Krishnadasa and Rabindranath Tagore in 1920. Inside, you can trace centuries of Indian miniature painting, ancient sculpture, and heritage Banarasi textiles.',
      translation_verified: 1,
    },
  },
  {
    slug: 'ramnagar-fort',
    name: 'Ramnagar Fort',
    category: 'Historical',
    short_description:
      '18th-century Chunar sandstone fort and royal palace on the eastern bank of the Ganga, housing an eclectic heritage museum.',
    latitude: 25.2698,
    longitude: 83.0252,
    estimated_duration_mins: 105,
    estimated_cost_inr: 'Nominal entry ticket — verify current rate at fort gate',
    opening_hours: 'Daytime hours (~10:00 AM to 5:00 PM; verify locally)',
    budget_tier: 'medium',
    best_time_of_day: 'afternoon',
    image_url: IMG_FORT,
    record_status: 'verified',
    is_featured: 1,
    en: {
      name_localized: 'Ramnagar Fort',
      description:
        'Standing opposite Tulsi Ghat on the eastern shore of the Ganga, Ramnagar Fort rises with carved sandstone pavilions, riverfront bastions, and courtyards.',
      historical_background:
        'Built in 1750 by Raja Balwant Singh of Kashi using creamy Chunar sandstone, the fort served as the ancestral residence of the Maharajas of Benares.',
      cultural_significance:
        'Its Saraswati Bhawan museum preserves vintage palanquins, royal carriages, astronomical clocks, armory, and rare manuscripts, while Ramnagar hosts the month-long Ramlila each autumn.',
      interesting_facts:
        'In winter months, visitors sometimes cross a seasonal pontoon bridge (Peepa Pul) across the Ganga to reach Ramnagar.',
      audio_narration_text:
        'Across the eastern bank of the Ganga stands Ramnagar Fort, built in 1750 by Raja Balwant Singh in Chunar sandstone. Explore its river-facing balconies and the royal museum preserving antique clocks, manuscripts, and ceremonial carriages.',
      translation_verified: 1,
    },
    hi: {
      name_localized: 'रामनगर किला',
      description:
        'गंगा के पूर्वी तट पर स्थित 18वीं शताब्दी का चुनार बलुआ पत्थर से निर्मित किला और राजमहल, जिसमें एक ऐतिहासिक संग्रहालय भी है।',
      historical_background:
        '1750 में काशी नरेश राजा बलवंत सिंह द्वारा निर्मित यह किला काशी राजपरिवार का पारंपरिक निवास रहा है।',
      cultural_significance:
        'यहाँ के सरस्वती भवन संग्रहालय में प्राचीन पालकियां, खगोलीय घड़ियां, अस्त्र-शस्त्र और दुर्लभ पांडुलिपियां संरक्षित हैं। रामनगर अपनी पारंपरिक रामलीला के लिए भी प्रसिद्ध है।',
      interesting_facts:
        'सर्दियों में नदी पर अस्थायी पीपा पुल के माध्यम से भी इस किले तक पहुंचा जाता है।',
      audio_narration_text:
        'रामनगर किले में आपका स्वागत है। 1750 में चुनार के पत्थरों से बना यह किला काशी की राजसी स्थापत्य कला और रामनगर की प्रसिद्ध रामलीला परंपरा का साक्षी है।',
      translation_verified: 1,
    },
  },
  {
    slug: 'sarnath-archaeological-site',
    name: 'Sarnath Archaeological Site & Museum',
    category: 'Historical',
    short_description:
      'Sacred Buddhist pilgrimage park ~10 km northeast of Varanasi where Gautama Buddha delivered his first sermon.',
    latitude: 25.3811,
    longitude: 83.0216,
    estimated_duration_mins: 150,
    estimated_cost_inr: 'ASI ticketed monument & museum — verify current Indian/foreign rates on site',
    opening_hours: 'Sunrise to sunset for ruins; museum closed on Fridays (verify ASI schedule)',
    budget_tier: 'medium',
    best_time_of_day: 'morning',
    image_url: IMG_SARNATH,
    record_status: 'verified',
    is_featured: 1,
    en: {
      name_localized: 'Sarnath Archaeological Site & Museum',
      description:
        'Lush excavated monastic ruins, Emperor Ashoka’s pillar base, and the Sarnath Archaeological Museum—home to the famous Lion Capital of Ashoka.',
      historical_background:
        'After attaining enlightenment at Bodh Gaya, Gautama Buddha came to the Deer Park (Isipatana) at Sarnath around the 5th century BCE to preach the Dharma Chakra Pravartana. Emperor Ashoka later erected monumental stupas and a sandstone pillar here in the 3rd century BCE.',
      cultural_significance:
        'One of the four principal Buddhist pilgrimage sites worldwide; the museum houses India’s National Emblem, the polished four-lion Ashokan Capital.',
      interesting_facts:
        'The Sarnath Archaeological Museum is the oldest site museum maintained by the Archaeological Survey of India (established 1910).',
      audio_narration_text:
        'Welcome to Sarnath, ancient Isipatana, where Gautama Buddha delivered his first sermon after enlightenment. Walk among the monastic ruins commissioned from the era of Emperor Ashoka, and visit the site museum housing India’s iconic Lion Capital.',
      translation_verified: 1,
    },
    hi: {
      name_localized: 'सारनाथ पुरातात्विक स्थल एवं संग्रहालय',
      description:
        'वाराणसी से लगभग 10 किमी उत्तर-पूर्व में स्थित वह पावन बौद्ध तीर्थ स्थल, जहाँ भगवान बुद्ध ने ज्ञान प्राप्ति के बाद अपना पहला उपदेश दिया था।',
      historical_background:
        'प्राचीन मृगदाय (ऋषिपत्तन) में भगवान बुद्ध ने धर्मचक्र प्रवर्तन किया था। ईसा पूर्व तीसरी शताब्दी में सम्राट अशोक ने यहाँ स्तूप और प्रसिद्ध अशोक स्तंभ की स्थापना कराई।',
      cultural_significance:
        'विश्व के चार प्रमुख बौद्ध तीर्थों में शामिल सारनाथ के संग्रहालय में भारत का राष्ट्रीय प्रतीक—चार सिंहों वाला अशोक स्तंभ शीर्ष—संरक्षित है।',
      interesting_facts:
        'सारनाथ पुरातात्विक संग्रहालय भारतीय पुरातत्व सर्वेक्षण का सबसे पुराना स्थल संग्रहालय है।',
      audio_narration_text:
        'सारनाथ में आपका स्वागत है। यही वह शांत भूमि है जहाँ भगवान बुद्ध ने प्रथम उपदेश दिया था। सम्राट अशोक के समय के अवशेष और सिंह स्तंभ शीर्ष यहाँ की अमूल्य धरोहर हैं।',
      translation_verified: 1,
    },
  },
  {
    slug: 'dhamek-stupa',
    name: 'Dhamek Stupa',
    category: 'Historical',
    short_description:
      'Monumental 43.6-meter cylindrical brick and stone stupa at Sarnath adorned with Gupta-period geometric carvings.',
    latitude: 25.381,
    longitude: 83.0246,
    estimated_duration_mins: 45,
    estimated_cost_inr: 'Included in Sarnath ASI archaeological park ticket',
    opening_hours: 'Sunrise to sunset (ASI park hours)',
    budget_tier: 'medium',
    best_time_of_day: 'morning',
    image_url: IMG_SARNATH,
    record_status: 'verified',
    is_featured: 1,
    en: {
      name_localized: 'Dhamek Stupa',
      description:
        'Rising from landscaped green lawns inside the Sarnath park, Dhamek Stupa’s massive stone plinth displays intricate floral, swastika, and geometric reliefs.',
      historical_background:
        'Originally founded during Emperor Ashoka’s reign around 249 BCE and expanded to its current cylindrical form around 500 CE during the Gupta period.',
      cultural_significance:
        'Tradition identifies Dhamek Stupa as marking the exact spot where the Buddha first taught the Eightfold Path to his five ascetic companions.',
      interesting_facts:
        'Standing roughly 43.6 meters tall and 28 meters in diameter, its carved lower stone panels remain remarkably crisp after 1,500 years.',
      audio_narration_text:
        'Before you rises the Dhamek Stupa, reaching over forty-three meters above the lawns of Sarnath. Expanded during the Gupta era around 500 CE over an earlier Mauryan core, its stone drum carries exquisite floral and geometric relief bands.',
      translation_verified: 1,
    },
  },
  {
    slug: 'chaukhandi-stupa',
    name: 'Chaukhandi Stupa',
    category: 'Historical',
    short_description:
      'Terraced brick stupa crowned by an octagonal Mughal-era tower, marking where the Buddha reunited with his first disciples.',
    latitude: 25.3746,
    longitude: 83.0203,
    estimated_duration_mins: 35,
    estimated_cost_inr: 'ASI ticketed site — verify combined or gate ticket locally',
    opening_hours: 'Sunrise to sunset',
    budget_tier: 'medium',
    best_time_of_day: 'morning',
    image_url: IMG_SARNATH,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Chaukhandi Stupa',
      description:
        'Located at the approach to Sarnath, Chaukhandi Stupa pairs ancient stepped Buddhist brickwork with an octagonal brick pavilion added centuries later.',
      historical_background:
        'Built between the 4th and 6th centuries CE as a terraced stupa; in 1588 CE, Govardhan, son of Raja Todar Mal, added the octagonal tower to commemorate Emperor Humayun’s visit.',
      cultural_significance:
        'Commemorates the meeting point where Gautama Buddha first re-encountered the Panchavargiya monks upon arriving in Sarnath.',
      interesting_facts:
        'The monument uniquely showcases Gupta-era Buddhist masonry topped by 16th-century Mughal architecture.',
      audio_narration_text:
        'Chaukhandi Stupa marks the gateway to Sarnath, combining fifth-century terraced Buddhist brickwork with an octagonal sixteenth-century tower built during Emperor Akbar’s reign.',
      translation_verified: 1,
    },
  },
  {
    slug: 'bharat-mata-temple',
    name: 'Bharat Mata Mandir',
    category: 'Cultural',
    short_description:
      'Unique nationalist temple housing a detailed carved relief map of undivided India sculpted in Makrana marble.',
    latitude: 25.3177,
    longitude: 82.9901,
    estimated_duration_mins: 40,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Daytime hours — verify exact timings locally',
    budget_tier: 'low',
    best_time_of_day: 'afternoon',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Bharat Mata Mandir',
      description:
        'Situated on the Mahatma Gandhi Kashi Vidyapith campus, this serene hall replaces conventional deities with a topographic marble map of India.',
      historical_background:
        'Built by freedom fighter Babu Shiv Prasad Gupta and inaugurated by Mahatma Gandhi in 1936, the map was crafted to exact scale by sculptors led by Durga Prasad.',
      cultural_significance:
        'Celebrates India’s geographic unity, mountain ranges, and river basins across 762 square feet of precisely leveled Makrana marble.',
      interesting_facts:
        'The relief map captures mountains, plateaus, and ocean depths to scale across hundreds of interlocking marble blocks.',
      audio_narration_text:
        'Inaugurated by Mahatma Gandhi in 1936, Bharat Mata Mandir features no traditional idol; instead, a grand Makrana marble relief map portrays the mountains, rivers, and plains of the Indian subcontinent.',
      translation_verified: 1,
    },
  },
  {
    slug: 'nepali-temple-kathwala',
    name: 'Nepali Temple (Kathwala Temple)',
    category: 'Architecture',
    short_description:
      '19th-century pagoda-style wood and terracotta temple overlooking Lalita Ghat, replicating Kathmandu’s Pashupatinath style.',
    latitude: 25.3099,
    longitude: 83.0124,
    estimated_duration_mins: 40,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Daytime hours — verify locally',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Nepali Temple (Shri Samrajeswara Pashupatinath Mahadev)',
      description:
        'Tucked just above Lalita Ghat near the Kashi Vishwanath Corridor, this tiered Nepali pagoda stands out for its intricately carved timber brackets and sloped roofs.',
      historical_background:
        'Commissioned in 1843 by Rana Bahadur Shah / Rajendra Bikram Shah of Nepal using Himalayan wood, stone, and terracotta brought from Nepal.',
      cultural_significance:
        'Demonstrates centuries-old cultural and spiritual ties between Kathmandu and Kashi, blending Himalayan woodcraft with the Ganga skyline.',
      interesting_facts:
        'Its multi-tiered pagoda roof is locally nicknamed Kathwala Mandir ("the wooden temple").',
      audio_narration_text:
        'Above Lalita Ghat stands the nineteenth-century Nepali Temple, crafted from terracotta and carved wood brought from Kathmandu in tribute to Pashupatinath.',
      translation_verified: 1,
    },
  },
  {
    slug: 'alamgir-mosque',
    name: 'Alamgir Mosque (Panchganga Ghat)',
    category: 'Architecture',
    short_description:
      '17th-century sandstone mosque rising above Panchganga Ghat, blending Mughal arches with stone temple foundations.',
    latitude: 25.3149,
    longitude: 83.0169,
    estimated_duration_mins: 40,
    estimated_cost_inr: 'Free exterior / courteous courtyard access outside prayer times',
    opening_hours: 'Daytime outside congregational prayer hours',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_FORT,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Alamgir Mosque (Beni Madhav Ka Darera)',
      description:
        'Commanding the high ridge above Panchganga Ghat, the mosque’s domes and riverside terrace overlook the northern curve of the Ganga.',
      historical_background:
        'Constructed in the 17th century during the reign of Emperor Aurangzeb on the site of the historic Bindu Madhav shrine.',
      cultural_significance:
        'Its architecture visibly preserves lower carved Hindu stone plinth elements integrated beneath Mughal domes and arches, forming a striking riverfront silhouette.',
      interesting_facts:
        'Its twin tall minarets once dominated Varanasi’s skyline before being damaged in the 19th and mid-20th centuries.',
      audio_narration_text:
        'Perched high above Panchganga Ghat, Alamgir Mosque reveals layered architectural history—seventeenth-century Mughal domes rising above carved sandstone foundations overlooking the northern river bend.',
      translation_verified: 1,
    },
  },
  {
    slug: 'scindia-ghat',
    name: 'Scindia Ghat',
    category: 'Ghats and riverfront',
    short_description:
      'Picturesque riverfront ghat famous for the partially submerged, dramatically tilted Ratneshwar Mahadev temple.',
    latitude: 25.3118,
    longitude: 83.0147,
    estimated_duration_mins: 40,
    estimated_cost_inr: 'Free public access',
    opening_hours: 'Open 24 hours',
    budget_tier: 'low',
    best_time_of_day: 'sunrise',
    image_url: IMG_HERO_GHATS,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Scindia Ghat',
      description:
        'Directly north of Manikarnika Ghat, Scindia Ghat features steep steps leading into narrow residential lanes of old Siddheshwari.',
      historical_background:
        'Built in 1780 and extensively reconstructed by Baija Bai of the Scindia dynasty of Gwalior in the 1830s, the heavy stone steps caused nearby foundations along the bank to settle.',
      cultural_significance:
        'The leaning Ratneshwar Mahadev Temple at its base—leaning roughly nine degrees—has become one of the most photographed architectural curiosities on the Ganga.',
      interesting_facts:
        'Unlike many temples built above flood level, Ratneshwar Mahadev sits right at the waterline and becomes half-submerged every monsoon.',
      audio_narration_text:
        'At Scindia Ghat, look down toward the water’s edge to see the leaning Ratneshwar Mahadev temple—an iconic stone shrine tilted by riverfront settlement since the nineteenth century.',
      translation_verified: 1,
    },
  },
  {
    slug: 'chet-singh-ghat',
    name: 'Chet Singh Ghat',
    category: 'Ghats and riverfront',
    short_description:
      'Fortress-like sandstone ghat with crenellated ramparts recalling Maharaja Chet Singh’s 1781 resistance.',
    latitude: 25.2974,
    longitude: 83.0085,
    estimated_duration_mins: 35,
    estimated_cost_inr: 'Free public access along riverfront steps',
    opening_hours: 'Open 24 hours (exterior steps)',
    budget_tier: 'low',
    best_time_of_day: 'sunrise',
    image_url: IMG_FORT,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Chet Singh Ghat',
      description:
        'Framed by turreted walls and carved archways rising straight out of the Ganga, Chet Singh Ghat resembles a miniature riverside citadel.',
      historical_background:
        'Named after Maharaja Chet Singh of Benares, this fortified ghat was the scene of a dramatic 1781 clash between Chet Singh’s forces and Warren Hastings’s British troops.',
      cultural_significance:
        'Today it stands as one of the quietest, most photogenic architectural ghats along the mid-southern walk between Assi and Dashashwamedh.',
      interesting_facts:
        'During the 1781 uprising, Maharaja Chet Singh famously escaped down the riverfront walls using tied turbans.',
      audio_narration_text:
        'Notice the fortified sandstone battlements of Chet Singh Ghat—here in 1781, Maharaja Chet Singh resisted British forces before making a daring nighttime escape across the Ganga.',
      translation_verified: 1,
    },
  },
  {
    slug: 'man-mandir-ghat-jantar-mantar',
    name: 'Man Mandir Ghat & Jantar Mantar Observatory',
    category: 'Architecture',
    short_description:
      '16th-century Rajput palace facade topped by Sawai Jai Singh’s 18th-century stone astronomical observatory.',
    latitude: 25.3078,
    longitude: 83.0112,
    estimated_duration_mins: 60,
    estimated_cost_inr: 'ASI ticket required for terrace observatory — verify rate at entrance',
    opening_hours: 'Daytime ASI observatory hours',
    budget_tier: 'medium',
    best_time_of_day: 'morning',
    image_url: IMG_FORT,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Man Mandir Ghat & Jantar Mantar',
      description:
        'Just north of Dashashwamedh Ghat, carved Rajput jharokha balconies overhang the river beneath an open-air rooftop astronomy terrace.',
      historical_background:
        'The palace was constructed around 1600 by Raja Man Singh of Amber; in 1737, Maharaja Sawai Jai Singh II installed precision masonry sundials and celestial instruments on its roof.',
      cultural_significance:
        'One of India’s five historic Jantar Mantar observatories, demonstrating 18th-century Indian astronomical science overlooking the sacred river.',
      interesting_facts:
        'Instruments include the Samrat Yantra, Chakra Yantra, and Digamsa Yantra carved in stone and plaster.',
      audio_narration_text:
        'Above Raja Man Singh’s sixteenth-century riverside balconies sits one of India’s five Jantar Mantar observatories, built by Sawai Jai Singh II in 1737 to track solar time and planetary angles.',
      translation_verified: 1,
    },
  },
  {
    slug: 'harishchandra-ghat',
    name: 'Harishchandra Ghat',
    category: 'Ghats and riverfront',
    short_description:
      'Historic southern cremation ghat named after truth-upholding King Harishchandra.',
    latitude: 25.2943,
    longitude: 83.0076,
    estimated_duration_mins: 35,
    estimated_cost_inr: 'Free public access (no photography)',
    opening_hours: 'Open 24 hours',
    budget_tier: 'low',
    best_time_of_day: 'anytime',
    image_url: IMG_HERO_GHATS,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Harishchandra Ghat',
      description:
        'One of Varanasi’s two traditional cremation ghats, quieter in scale than Manikarnika and flanked by Hanuman Ghat.',
      historical_background:
        'Named after legendary King Harishchandra, whose story of honesty and service at a cremation ground forms a cornerstone of Indian moral folklore.',
      cultural_significance:
        'Reflects the continuous spiritual role of Varanasi’s southern ghats; it also hosts an electric crematorium alongside traditional pyres.',
      interesting_facts:
        'Visitors should maintain respectful silence and refrain from photography along the ghat.',
      audio_narration_text:
        'Harishchandra Ghat commemorates King Harishchandra, celebrated across Indian literature for his devotion to truth even under severe hardship.',
      translation_verified: 1,
    },
  },
  {
    slug: 'new-vishwanath-temple-bhu',
    name: 'New Vishwanath Temple (Birla Temple, BHU)',
    category: 'Religious and spiritual',
    short_description:
      'Towering marble-and-sandstone temple in BHU inspired by the original Kashi Vishwanath shrine.',
    latitude: 25.2654,
    longitude: 82.9896,
    estimated_duration_mins: 60,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Morning and evening hours — verify midday break locally',
    budget_tier: 'low',
    best_time_of_day: 'afternoon',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Shri Vishwanath Mandir (BHU)',
      description:
        'Surrounded by manicured lawns inside Banaras Hindu University, this spacious temple welcomes all visitors into serene marble halls inscribed with Bhagavad Gita verses.',
      historical_background:
        'Conceived by Pandit Madan Mohan Malaviya and constructed by the Birla family between 1931 and 1966.',
      cultural_significance:
        'Its central spire rises among the tallest temple towers in India, and the campus setting makes it popular for peaceful afternoon contemplation.',
      interesting_facts:
        'The interior walls carry illustrated verses from Hindu scriptures carved directly into white marble.',
      audio_narration_text:
        'Built between 1931 and 1966 inside the Banaras Hindu University campus, New Vishwanath Temple pairs classical spire proportions with airy marble halls open to visitors of every background.',
      translation_verified: 1,
    },
  },
  {
    slug: 'kaal-bhairav-temple',
    name: 'Kaal Bhairav Temple',
    category: 'Religious and spiritual',
    short_description:
      'Revered old-city shrine of Varanasi’s guardian deity, historically visited before or after Kashi Vishwanath.',
    latitude: 25.3168,
    longitude: 83.0124,
    estimated_duration_mins: 45,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Early morning to night — expect queues on Sundays and Tuesdays',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_TEMPLE,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Shri Kaal Bhairav Temple',
      description:
        'Tucked inside Bhaironath lane near Maidagin, this vibrant neighborhood temple honors Kaal Bhairav—traditionally known as the Kotwal (guardian) of Kashi.',
      historical_background:
        'While worship of Kaal Bhairav in Kashi dates back centuries in Puranic tradition, the present temple structure dates mainly to the 17th–18th century reconstruction era.',
      cultural_significance:
        'Local tradition holds that pilgrims seek Kaal Bhairav’s blessing for safe residence and journeys in Varanasi.',
      interesting_facts:
        'Black protective threads (kala dhaga) blessed at the shrine are commonly tied around visitors’ wrists.',
      audio_narration_text:
        'In the lanes near Maidagin stands the temple of Kaal Bhairav, regarded in Kashi tradition as the city’s guardian Kotwal.',
      translation_verified: 1,
    },
  },
  {
    slug: 'mulagandha-kuti-vihara',
    name: 'Mulagandha Kuti Vihara (Sarnath)',
    category: 'Cultural',
    short_description:
      'Modern Buddhist temple at Sarnath famous for Japanese artist Kosetsu Nosu’s serene frescoes of the Buddha’s life.',
    latitude: 25.3822,
    longitude: 83.0252,
    estimated_duration_mins: 45,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Daytime visiting hours — verify locally',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_SARNATH,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Mulagandha Kuti Vihara',
      description:
        'Built by the Mahabodhi Society adjacent to the Sarnath ruins, this sandstone monastery temple features quiet prayer halls and a bodhi tree garden.',
      historical_background:
        'Completed in 1931 under the leadership of Anagarika Dharmapala, with interior wall murals painted between 1932 and 1936 by celebrated Japanese artist Kosetsu Nosu.',
      cultural_significance:
        'Houses Buddhist relics and showcases cross-cultural Buddhist art connecting India, Sri Lanka, and Japan.',
      interesting_facts:
        'The Bodhi tree planted in the adjacent courtyard grew from a sapling traced back to Sri Lanka’s historic Bodhi tree.',
      audio_narration_text:
        'Completed in 1931 beside the Sarnath ruins, Mulagandha Kuti Vihara preserves delicate wall frescoes by Japanese painter Kosetsu Nosu illustrating the life of the Buddha.',
      translation_verified: 1,
    },
  },
  {
    slug: 'kabir-chaura-math',
    name: 'Kabir Chaura Math',
    category: 'Cultural',
    short_description:
      'Peaceful courtyard monastery celebrating 15th-century mystic poet Sant Kabir and Varanasi’s classical music heritage.',
    latitude: 25.3204,
    longitude: 83.0085,
    estimated_duration_mins: 50,
    estimated_cost_inr: 'Free entry',
    opening_hours: 'Morning and afternoon hours — verify locally',
    budget_tier: 'low',
    best_time_of_day: 'afternoon',
    image_url: IMG_TEMPLE,
    record_status: 'sample',
    is_featured: 0,
    en: {
      name_localized: 'Kabir Chaura Math',
      description:
        'Located in the Kabir Chaura quarter—long home to weavers and Banaras Gharana tabla and sitar maestros—this calm ashram honors Sant Kabir’s egalitarian verse.',
      historical_background:
        'Linked to the 15th-century poet-saint Kabir, whose couplets (dohas) challenged ritualism and social divisions, the math preserves memorials and a library of Kabirpanthi literature.',
      cultural_significance:
        'Kabir Chaura neighborhood is celebrated across India as the historic cradle of the Banaras Gharana of Hindustani classical music.',
      interesting_facts:
        'Displays traditional weaver looms and illustrated scenes of Kabir’s life in the courtyard gallery.',
      audio_narration_text:
        'Inside the Kabir Chaura quarter, this tranquil monastery preserves the legacy of fifteenth-century poet-saint Kabir alongside a neighborhood famed for Banaras Gharana classical musicians.',
      translation_verified: 1,
    },
  },
  {
    slug: 'vishwanath-gali-thatheri-bazaar',
    name: 'Vishwanath Gali & Thatheri Bazaar Culinary Walk',
    category: 'Food and local experiences',
    short_description:
      'Atmospheric old-city market alleys known for brassware artisans, kachori-sabzi breakfasts, tamatar chaat, and kulhad lassi.',
    latitude: 25.3102,
    longitude: 83.0091,
    estimated_duration_mins: 90,
    estimated_cost_inr: 'Self-guided walk free; street food & crafts pay-as-you-go',
    opening_hours: 'Morning through late evening',
    budget_tier: 'low',
    best_time_of_day: 'morning',
    image_url: IMG_FOOD,
    record_status: 'sample',
    is_featured: 1,
    en: {
      name_localized: 'Vishwanath Gali & Thatheri Bazaar',
      description:
        'A sensory labyrinth of narrow pedestrian lanes linking Godowlia, Chowk, and the riverfront, where centuries-old sweet shops sit beside brass-smith workshops.',
      historical_background:
        'Thatheri Bazaar takes its name from traditional copper and brass vessel makers (thatheras) who supplied ritual lamps and household utensils across North India.',
      cultural_significance:
        'Offers an authentic taste of Banarasi street food heritage: morning kachori-sabzi, jalebi, winter malaiyo, saffron kulhad lassi, and Banarasi paan.',
      interesting_facts:
        'In peak winter mornings (December–February), look for frothy saffron-topped malaiyo whipped from dew-cooled milk.',
      audio_narration_text:
        'Step into Vishwanath Gali and Thatheri Bazaar to experience Varanasi’s living craft and culinary heritage—from hammered brassware shops to earthen kulhad lassi and spiced tamatar chaat.',
      translation_verified: 1,
    },
    hi: {
      name_localized: 'विश्वनाथ गली एवं ठठेरी बाजार',
      description:
        'काशी के पुराने बाजार की वे जीवंत गलियाँ जहाँ पारंपरिक पीतल-तांबे के कारीगरों की दुकानों के साथ कचौड़ी-सब्जी, टमाटर चाट और कुल्हड़ लस्सी का स्वाद मिलता है।',
      historical_background:
        'ठठेरी बाजार का नाम यहाँ पीतल और तांबे के बर्तन गढ़ने वाले पारंपरिक कारीगरों के कारण पड़ा।',
      cultural_significance:
        'बनारस की पाक परंपरा और शिल्प संस्कृति को नजदीक से अनुभव करने का यह प्रमुख केंद्र है।',
      interesting_facts:
        'सर्दियों की सुबह यहाँ ओस में तैयार होने वाली केसरिया मलइयो विशेष आकर्षण रहती है।',
      audio_narration_text:
        'विश्वनाथ गली और ठठेरी बाजार की गलियाँ काशी के पारंपरिक शिल्प और स्वाद की कहानी कहती हैं—पीतल की कारीगरी से लेकर मिट्टी के कुल्हड़ में परोसी लस्सी तक।',
      translation_verified: 1,
    },
  },
  {
    slug: 'godowlia-chowk-evening-walk',
    name: 'Godowlia & Chowk Heritage Market Walk',
    category: 'Food and local experiences',
    short_description:
      'Bustling old-city commercial artery connecting Dashashwamedh Road to Chowk’s historic silk, spice, and chaat stalls.',
    latitude: 25.3084,
    longitude: 83.0056,
    estimated_duration_mins: 75,
    estimated_cost_inr: 'Free walk; food & shopping self-funded',
    opening_hours: 'Morning to ~10:00 PM',
    budget_tier: 'low',
    best_time_of_day: 'evening',
    image_url: IMG_FOOD,
    record_status: 'sample',
    is_featured: 0,
    en: {
      name_localized: 'Godowlia & Chowk Heritage Walk',
      description:
        'Follow the pedestrian stretch from Godowlia Crossing toward Chowk for evening snacks, wooden toys, attar perfume vials, and Banarasi betel leaf kiosks.',
      historical_background:
        'Chowk developed as the commercial heart of medieval and colonial-era Benares, linking river trade with overland silk and spice routes.',
      cultural_significance:
        'Showcases Varanasi’s everyday street rhythm before or after attending the evening Ganga Aarti.',
      interesting_facts:
        'Many historic chaat and thandai stalls in the Godowlia-Chowk area have operated across multiple generations.',
      audio_narration_text:
        'Between Godowlia Crossing and Chowk lies Varanasi’s timeless commercial spine, alive with spice merchants, traditional wooden toy makers, and evening chaat stalls.',
      translation_verified: 1,
    },
  },
  {
    slug: 'banarasi-handloom-weaving-cluster',
    name: 'Banarasi Handloom Weaving Cluster (Madanpura / Sarai Mohana)',
    category: 'Cultural',
    short_description:
      'Traditional artisan weaving quarters where master karigars craft GI-protected Banarasi silk brocades on pit looms.',
    latitude: 25.3025,
    longitude: 83.0042,
    estimated_duration_mins: 75,
    estimated_cost_inr: 'Free/courtesy studio visit; direct textile purchases optional',
    opening_hours: 'Daytime artisan workshop hours (confirm visit ahead)',
    budget_tier: 'medium',
    best_time_of_day: 'afternoon',
    image_url: IMG_FOOD,
    record_status: 'sample',
    is_featured: 0,
    en: {
      name_localized: 'Banarasi Handloom Weaving Cluster',
      description:
        'Visit family-run weaving workshops in Madanpura or Sarai Mohana to observe jacquard punch cards, silk dyeing, and intricate zari brocade work firsthand.',
      historical_background:
        'Banarasi silk weaving flourished as a royal craft from the Mughal era onward, synthesizing Persian-inspired floral motifs with Indian geometric borders.',
      cultural_significance:
        'Recognized with a Geographical Indication (GI) status, Banarasi handloom sustains thousands of artisan families across Varanasi.',
      interesting_facts:
        'A single heavily brocaded handloom Banarasi saree can require weeks or months of two-person pit-loom weaving.',
      audio_narration_text:
        'Step inside a traditional Banarasi pit-loom workshop to hear the rhythmic clack of wooden shuttles and discover how intricate gold-and-silk patterns are woven card by card.',
      translation_verified: 1,
    },
  },
  {
    slug: 'tulsi-ghat',
    name: 'Tulsi Ghat',
    category: 'Ghats and riverfront',
    short_description:
      'Historic riverfront ghat north of Assi where poet-saint Goswami Tulsidas resided while composing the Ramcharitmanas.',
    latitude: 25.2916,
    longitude: 83.0072,
    estimated_duration_mins: 45,
    estimated_cost_inr: 'Free public access',
    opening_hours: 'Open 24 hours',
    budget_tier: 'low',
    best_time_of_day: 'sunrise',
    image_url: IMG_HERO_GHATS,
    record_status: 'verified',
    is_featured: 0,
    en: {
      name_localized: 'Tulsi Ghat',
      description:
        'Facing Ramnagar Fort across the river, Tulsi Ghat preserves the riverside math and akhara traditions associated with Goswami Tulsidas.',
      historical_background:
        'Originally known as Lolark Ghat, it was renamed after 16th-century poet-saint Tulsidas, who lived here and initiated the Sankat Mochan Ramlila tradition nearby.',
      cultural_significance:
        'Home to a centuries-old traditional wrestling arena (akhara) and vibrant Kartik-month cultural performances along the steps.',
      interesting_facts:
        'The annual Nag Nathaiya festival enacted in the water off Tulsi Ghat draws thousands of onlookers.',
      audio_narration_text:
        'Named for the sixteenth-century poet-saint Goswami Tulsidas, Tulsi Ghat remains one of southern Varanasi’s most culturally resonant riverfront steps, overlooking Ramnagar Fort across the Ganga.',
      translation_verified: 1,
    },
  },
];
