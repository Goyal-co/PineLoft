// Kept local so the private iCal feed URLs in ical-config never reach the browser bundle.
const VILLA_IDS = {
  1: "a28724b5-42cd-437c-b3ef-92e63ef4b4ae",
  2: "2e959d55-8da9-46f1-8efa-e26d4a41b39f",
} as const;

export const TAGLINE = "The Pine Loft, Serenity Redefined.";

export const ADDRESS =
  "Plot No. 22 & Plot No. 23, Orchid Nirvana, Cambridge North Campus Rd, IVC Road, Devanahalli, Bengaluru, Karnataka 562110";

export const MAP_EMBED_URL =
  "https://maps.google.com/maps?q=13.235129,77.610229&z=15&output=embed";
export const MAP_LINK_URL = "https://maps.google.com/?cid=2560328904398358352";

export const GOOGLE_RATING = "4.9";

export const INSTAGRAM_URL = "https://www.instagram.com/thepineloftblr/";

export const GUEST_STATS = [
  { value: "4.9", label: "Average Guest Rating" },
  { value: "1,000+", label: "Happy Guests Hosted" },
  { value: "98%", label: "Would Love to Return" },
  { value: "200+", label: "Five-Star Reviews" },
];

export const PROPERTY_DETAILS = [
  { label: "Plot Area", value: "5,000 Sq. Ft." },
  { label: "Built-up Area", value: "1,600 Sq. Ft." },
  { label: "Floors", value: "G+1" },
  { label: "Bedrooms", value: "2 BHK" },
  { label: "Guest Capacity", value: "6 Guests" },
];

export const PRICING_NOTES = {
  peak: "The starting rate applies to regular dates. Selected weekends, festivals, long weekends and peak-season dates may carry premium pricing. The exact rate for each night is shown on the booking calendar.",
  total: "The amount shown is the stay total for your selected nights. Our team confirms the final payable amount with you before any payment is made.",
  fees: [
    { label: "Taxes", value: "Any applicable taxes are confirmed by our team before payment." },
    { label: "Cleaning fee", value: "No cleaning fee is added to the amount shown here. If one applies, our team will tell you before payment." },
    { label: "Security deposit", value: "No deposit is taken online. If a refundable security deposit applies, our team will share the details before payment." },
  ],
};

export type VillaPhoto = { src: string; alt: string };

export type Villa = {
  number: 1 | 2;
  id: string;
  name: string;
  brand: string;
  concept: string;
  summary: string;
  cardText: string;
  description: string[];
  layout: { floor: string; text: string }[];
  outdoor: string;
  sleeping: { room: string; beds: string }[];
  extraGuests: string;
  airbnb: string;
  photos: VillaPhoto[];
};

const gallery = (villa: 1 | 2, name: string, alt: string): VillaPhoto => ({ src: `/images/gallery/villa-${villa}/${name}.jpg`, alt });
const amenity = (name: string, alt: string): VillaPhoto => ({ src: `/images/amenities/${name}.jpg`, alt });

export const VILLAS: Record<1 | 2, Villa> = {
  1: {
    number: 1,
    id: VILLA_IDS[1],
    name: "Villa No. 1",
    brand: "The Pine Loft",
    concept: "Cedar-Clad Design",
    summary:
      "A cedar-clad 2 BHK villa with a double-height living room, warm wooden interiors and a private pool set in a lush garden.",
    cardText:
      "Built around a cedar-clad design concept, Villa No. 1 wraps you in warm timber from floor to ceiling. A soaring double-height living room opens onto the garden and private pool.",
    description: [
      "Villa No. 1 follows a cedar-clad design concept, where natural timber shapes both the exterior and the interiors. The wooden walls, exposed beams and pitched roof give every room a warm, cabin-like character.",
      "At its heart is a double-height living room with tall windows that draw in daylight and garden views. The living space connects to a dining area and a fully equipped kitchen, making it easy for families and friends to spend time together.",
      "Two bedrooms and two bathrooms are arranged across the ground and first floors, with a cosy upstairs lounge that opens onto a balcony. Outside, a private pool, garden seating and a hammock complete a relaxed stay surrounded by greenery.",
    ],
    layout: [
      { floor: "Living spaces", text: "Double-height living room, dining area, full kitchen and an upstairs lounge with a balcony" },
      { floor: "Bedrooms", text: "Two bedrooms, each with its own bathroom" },
    ],
    outdoor: "Private pool, fenced garden, hammock, outdoor shower and a balcony overlooking the greenery.",
    sleeping: [
      { room: "Bedroom 1", beds: "1 king bed" },
      { room: "Bedroom 2", beds: "1 queen bed" },
    ],
    extraGuests:
      "The two bedrooms sleep up to 4 guests. For the 5th and 6th guests, extra floor mattresses with linen are provided in the bedroom and living room.",
    airbnb: "https://www.airbnb.co.in/rooms/52341561",
    photos: [
      gallery(1, "dsc01435", "Front view of Villa No. 1"),
      gallery(1, "dsc01222", "Double-height living room"),
      gallery(1, "dsc01228", "Living room seating"),
      gallery(1, "dsc01243", "Living room with TV"),
      gallery(1, "dsc01261", "Dining area"),
      gallery(1, "dsc01387", "Kitchen"),
      gallery(1, "dsc01321", "Kitchen counter"),
      gallery(1, "dsc01276", "Bedroom 1"),
      gallery(1, "dsc01294", "Bedroom 1 seating side"),
      gallery(1, "dsc01300", "Bathroom 1"),
      gallery(1, "dsc01354", "Bedroom 2"),
      gallery(1, "dsc01372", "Bathroom 2"),
      gallery(1, "dsc01327", "Upstairs lounge"),
      gallery(1, "dsc01339", "Balcony"),
      gallery(1, "dsc01402", "Private swimming pool"),
      gallery(1, "dsc01429", "Garden seating by the pool"),
      gallery(1, "dsc01420", "Hammock in the garden"),
      amenity("xbox", "Xbox gaming"),
      amenity("board-games", "Board games"),
      amenity("barbeque", "Barbeque grill"),
    ],
  },
  2: {
    number: 2,
    id: VILLA_IDS[2],
    name: "Villa No. 2",
    brand: "The Pine Loft",
    concept: "Contemporary Design",
    summary:
      "A contemporary 2 BHK villa with an open living and dining area, an upstairs entertainment lounge with a balcony, and a private pool.",
    cardText:
      "Shaped by a contemporary design concept, Villa No. 2 pairs clean lines with warm wooden finishes. An open-plan ground floor and an upstairs entertainment lounge make it ideal for time together.",
    description: [
      "Villa No. 2 follows a contemporary design concept, combining clean lines, modern furnishings and warm wooden finishes. The interiors feel bright and open, with a calm colour palette that complements the garden outside.",
      "The ground floor brings together a spacious living and dining area, a fully equipped kitchen and one bedroom with a bathroom. Upstairs, a family entertainment lounge opens onto a balcony, alongside the master bedroom with an attached bathroom.",
      "Outdoors, a private pool, lawn and outdoor dining space extend the villa into the garden. It is a comfortable base for families and groups who want both relaxation and entertainment.",
    ],
    layout: [
      { floor: "Ground floor", text: "Living and dining area, kitchen, and one bedroom with a bathroom" },
      { floor: "First floor", text: "Entertainment lounge with balcony and the master bedroom with an attached bathroom" },
    ],
    outdoor: "Private pool, lawn, outdoor dining area and an upstairs balcony.",
    sleeping: [
      { room: "Bedroom 1", beds: "1 king bed" },
      { room: "Bedroom 2", beds: "1 king bed" },
    ],
    extraGuests:
      "The two bedrooms sleep up to 4 guests. For the 5th and 6th guests, extra floor mattresses with linen are provided.",
    airbnb: "https://www.airbnb.co.in/rooms/1274308151080434318",
    photos: [
      gallery(2, "exterior-2", "Front view of Villa No. 2"),
      gallery(2, "img_6237", "Aerial view of Villa No. 2"),
      gallery(2, "dsc05745", "Living room"),
      gallery(2, "dsc05751", "Dining area"),
      gallery(2, "dsc05763", "Kitchen"),
      gallery(2, "dsc05778", "Ground-floor bedroom"),
      gallery(2, "dsc05784", "Ground-floor bedroom seating"),
      gallery(2, "dsc05805", "Bathroom 1"),
      gallery(2, "dsc05850", "Master bedroom"),
      gallery(2, "dsc05856", "Master bedroom with garden view"),
      gallery(2, "dsc05868", "Bathroom 2"),
      gallery(2, "dsc05832", "Entertainment lounge"),
      gallery(2, "dsc05835", "Lounge seating"),
      gallery(2, "dsc05817", "Balcony"),
      gallery(2, "exterior-4", "Private swimming pool"),
      gallery(2, "dsc05883", "Outdoor seating in the garden"),
      gallery(2, "img_6241", "Villa No. 2 in the evening"),
      amenity("ps5", "PS5 gaming"),
      amenity("karaoke", "Karaoke microphones"),
      amenity("cycles", "Cycles"),
    ],
  },
};

export const VILLA_LIST = [VILLAS[1], VILLAS[2]];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "What is the difference between Villa No. 1 and Villa No. 2?",
    a: "Villa No. 1 follows a cedar-clad design with warm timber throughout, a double-height living room and an upstairs lounge with a balcony. Its outdoor space has a private pool, fenced garden, hammock and outdoor shower. Villa No. 2 follows a contemporary design, with an open living and dining area and one bedroom on the ground floor, and an entertainment lounge with a balcony and the master bedroom upstairs. Outside it has a private pool, lawn and outdoor dining area.",
  },
  {
    q: "How many guests can each villa accommodate?",
    a: "Both villas accommodate up to 6 guests each. Each villa is a 2 BHK with two bedrooms and two bathrooms.",
  },
  {
    q: "What are the sleeping arrangements for the 5th and 6th guests?",
    a: "The two bedrooms sleep up to 4 guests. Villa No. 1 has a king bed and a queen bed, and Villa No. 2 has two king beds. For the 5th and 6th guests, extra floor mattresses with linen are provided.",
  },
  {
    q: "Can we book both villas together for a larger group?",
    a: "Yes. Groups of up to 12 guests can book both villas together. Open either villa and choose \"Both villas\" in the booking form. The calendar then shows only dates when both villas are free, and the price covers both.",
  },
  {
    q: "How does booking work?",
    a: "Select your dates and guests, fill in your details and send a booking request. No payment is taken online. Your dates are held for 2 hours while our team contacts you to confirm the booking and arrange payment.",
  },
  {
    q: "Why do prices change on some dates?",
    a: PRICING_NOTES.peak,
  },
  {
    q: "Is the amount shown the final payable amount?",
    a: `${PRICING_NOTES.total} Any applicable taxes, cleaning fee or refundable security deposit will be shared with you at that time.`,
  },
  {
    q: "What amenities are included?",
    a: "Each villa has a private pool, garden, full kitchen, 55-inch Smart TV, WiFi, air conditioning and parking. Guests can also enjoy gaming (Xbox in Villa No. 1, PS5 in Villa No. 2), karaoke, board games, a barbeque grill, cycles, and cricket and badminton equipment.",
  },
  {
    q: "Where is The Pine Loft located?",
    a: `${ADDRESS}.`,
  },
  {
    q: "Can I cancel or change my booking?",
    a: "Please contact our team on WhatsApp or by phone. We will help you with any changes and explain the cancellation terms that apply to your booking.",
  },
];

export const NEARBY_ATTRACTIONS = [
  {
    name: "Kempegowda International Airport",
    distance: "17 km",
    time: "25 min",
    kind: "airport",
    description: "Bengaluru's international airport.",
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Nandi Hills",
    distance: "26 km",
    time: "45 min",
    kind: "hills",
    description: "Hill station known for sunrise views and cycling.",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Embassy International Riding School",
    distance: "8 km",
    time: "10 min",
    kind: "riding",
    description: "Horse riding and equestrian training.",
    image: "/images/embassy-international-riding-school.png",
  },
  {
    name: "Centre for Sports Excellence",
    distance: "8 km",
    time: "10 min",
    kind: "sports",
    description: "Padukone-Dravid Centre for Sports Excellence near Stonehill.",
    image: "/images/centre-for-sports-excellence.png",
  },
] as const;
