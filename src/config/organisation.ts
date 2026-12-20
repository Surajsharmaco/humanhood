export interface ConfigurableField {
  value: string;
  isConfigured: boolean;
  placeholderLabel: string;
}

export const ORGANISATION_CONFIG = {
  brandName: "HUMANHOOD",
  tagline: "A Little Kindness. A More Humane World.",
  secondaryStatement: "Humanity Is Not Just Who We Are. It's What We Do.",
  heroQuote: "Kindness looks good on everyone.",
  mission:
    "To inspire compassion and create meaningful change through care, action, and community participation.",
  vision:
    "A world where kindness is a shared responsibility and every living being is treated with dignity.",
  footerClosing: "Made with compassion. Built for humanity.",

  // Configurable organisational identity & contact details.
  // Update these values once official registration and contact details are verified.
  contact: {
    email: {
      value: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "help.humanhood@gmail.com",
      isConfigured: true,
      placeholderLabel: "help.humanhood@gmail.com",
    } satisfies ConfigurableField,
    phone: {
      value: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
      isConfigured: Boolean(process.env.NEXT_PUBLIC_CONTACT_PHONE),
      placeholderLabel: "[Official helpline number: configure via NEXT_PUBLIC_CONTACT_PHONE]",
    } satisfies ConfigurableField,
    address: {
      value: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || "",
      isConfigured: Boolean(process.env.NEXT_PUBLIC_CONTACT_ADDRESS),
      placeholderLabel: "[Registered office address: configure when finalised]",
    } satisfies ConfigurableField,
    cityRegion: {
      value: process.env.NEXT_PUBLIC_ORG_REGION || "India",
      isConfigured: true,
      placeholderLabel: "India",
    } satisfies ConfigurableField,
  },

  legal: {
    entityType:
      process.env.NEXT_PUBLIC_ORG_REGISTRATION || "",
    entityTypePlaceholder:
      process.env.NEXT_PUBLIC_ORG_REGISTRATION ||
      "Public transparency records & verified entity credentials will be updated here once registration filings are completed.",
    panPlaceholder:
      process.env.NEXT_PUBLIC_ORG_PAN ||
      "Official PAN details will be published here once issued.",
    eightyGStatus: {
      isApproved: process.env.NEXT_PUBLIC_80G_APPROVED === "true",
      notice:
        process.env.NEXT_PUBLIC_80G_APPROVED === "true"
          ? "Eligible contributions qualify for 80G tax deduction as per applicable Indian Income Tax guidelines."
          : "80G tax-exemption status is not currently claimed on this platform. Tax-deduction receipts will only be issued once valid 80G approval is verified and configured.",
    },
  },

  socialLinks: [
    {
      platform: "Instagram",
      handle: "@humanhood [configure official handle]",
      href: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "",
      isConfigured: Boolean(process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM),
    },
    {
      platform: "LinkedIn",
      handle: "HUMANHOOD [configure official page]",
      href: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || "",
      isConfigured: Boolean(process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN),
    },
    {
      platform: "YouTube",
      handle: "HUMANHOOD [configure official channel]",
      href: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "",
      isConfigured: Boolean(process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE),
    },
  ],

  donationSettings: {
    currency: "INR",
    currencySymbol: "₹",
    presetAmounts: [100, 250, 500, 1000, 2500],
    minAmount: 50,
    maxAmount: 500000,
    gatewayProvider: "Razorpay",
    testModeNotice:
      "Payments are configured for Razorpay Test Mode architecture. Live transactions remain disabled until verified merchant credentials and webhook secrets are supplied.",
  },
} as const;

export const CORE_VALUES = [
  {
    title: "Compassion",
    description:
      "Meeting suffering, whether in a street animal or a neighbour, with warmth, urgency, and tenderness.",
    doodle: "heart",
  },
  {
    title: "Empathy",
    description:
      "Listening closely to communities and understanding the lived realities of every living being we serve.",
    doodle: "hands",
  },
  {
    title: "Responsibility",
    description:
      "Treating kindness not as an occasional gesture, but as an everyday civic and human duty.",
    doodle: "leaf",
  },
  {
    title: "Transparency",
    description:
      "Being honest about what we have achieved, how contributions are used, and where verified data stands.",
    doodle: "star",
  },
  {
    title: "Inclusivity",
    description:
      "Welcoming anyone who wants to help, regardless of background, schedule, or capacity to contribute.",
    doodle: "people",
  },
  {
    title: "Action",
    description:
      "Turning intention into bowls filled, wounds tended, kits packed, and neighbourhoods transformed.",
    doodle: "paw",
  },
] as const;

export const CAUSE_FOCUS_AREAS = [
  {
    slug: "animal-welfare",
    title: "Animal Welfare",
    tag: "Priority Focus Area",
    shortDescription:
      "Protecting street animals through compassionate care, safe spaces, and everyday community stewardship.",
    whyItMatters:
      "Millions of street dogs, community cows, cats, and urban birds navigate traffic, weather extremes, and hunger without consistent protection. Compassionate neighbourhood care dramatically reduces suffering and builds safer coexistence.",
    howToHelp: [
      "Sponsor vaccination, deworming, or sterilisation support drives",
      "Volunteer for local animal care check-ins and foster coordination",
      "Share verified awareness around humane coexistence in your locality",
    ],
    image: "/images/real-street-dog.jpg",
    imageAlt: "Indian pariah street dog standing on a neighbourhood ground",
    accentTone: "lavender",
    doodle: "paw",
    href: "/animal-welfare",
  },
  {
    slug: "feeding-stray-animals",
    title: "Feeding Stray Animals",
    tag: "Proposed & Focus Initiative",
    shortDescription:
      "Consistent, nutritious feeding points and clean earthen water bowls for community dogs, cats, and birds.",
    whyItMatters:
      "Reliable access to fresh food and clean water is the foundation of street animal health, reducing malnutrition, heatstroke, and avoidable human-animal conflict.",
    howToHelp: [
      "Contribute toward weekly kibble, rice, and clean feeding bowls",
      "Host a water-bowl station outside your home or workplace",
      "Join morning or evening neighbourhood feeding routes",
    ],
    image: "/images/real-feeding-strays.jpg",
    imageAlt: "South Indian caregiver sitting on the ground feeding street animals",
    accentTone: "offwhite",
    doodle: "bowl",
    href: "/donate?cause=feeding-strays",
  },
  {
    slug: "animal-medical-support",
    title: "Animal Medical Support",
    tag: "Proposed & Focus Initiative",
    shortDescription:
      "Supporting emergency first aid, veterinary consultations, wound care, and gentle post-treatment recovery.",
    whyItMatters:
      "Road injuries, skin infections, and preventable illnesses often go untreated for street animals simply because immediate medical support and transport are hard to coordinate.",
    howToHelp: [
      "Fund basic medical kits, bandages, and veterinary check-ups",
      "Volunteer with local rescue transport or post-recovery care",
      "Connect neighbourhood clinics with community caregivers",
    ],
    image: "/images/real-vet-care.jpg",
    imageAlt: "Veterinarian examining a dog with a stethoscope in a clinic",
    accentTone: "lavender",
    doodle: "heart",
    href: "/donate?cause=medical-care",
  },
  {
    slug: "community-assistance",
    title: "Homeless & Elderly Care",
    tag: "Focus Area",
    shortDescription:
      "Standing beside unhoused neighbours and elderly individuals with hot meals, warm blankets, and respectful day-to-day support.",
    whyItMatters:
      "Human dignity and animal compassion grow together. Supporting unhoused and elderly neighbours during harsh weather and daily hardship strengthens the heart of every locality.",
    howToHelp: [
      "Contribute toward warm meal packs and seasonal woollen blankets",
      "Volunteer for respectful evening community outreach drives",
      "Partner with neighbourhood groups for shared care initiatives",
    ],
    image: "/images/real-elder-india.jpg",
    imageAlt: "Elderly rural Indian man holding a walking stick",
    accentTone: "dark",
    doodle: "hands",
    href: "/volunteer",
  },
  {
    slug: "food-and-essential-supplies",
    title: "Underprivileged Children & Education",
    tag: "Focus Area",
    shortDescription:
      "Supporting children from underserved families with wholesome nutrition, notebooks, and joyful community learning.",
    whyItMatters:
      "Every child deserves healthy meals, school supplies, and encouragement to learn without being held back by poverty.",
    howToHelp: [
      "Sponsor children's nutrition and notebook-stationery kits",
      "Volunteer time for weekend mentoring and creative activities",
      "Organise book and supply drives in your school or workplace",
    ],
    image: "/images/real-children.jpg",
    imageAlt: "Smiling rural Indian school children waving on their way to school",
    accentTone: "offwhite",
    doodle: "house",
    href: "/donate?cause=children-education",
  },
  {
    slug: "awareness-and-education",
    title: "Awareness & Education",
    tag: "Focus Area",
    shortDescription:
      "Nurturing a culture of empathy through workshops, humane coexistence guides, and youth participation.",
    whyItMatters:
      "Lasting change happens when kindness becomes normal, when children and adults alike understand how to care gently for animals, neighbours, and shared environments.",
    howToHelp: [
      "Volunteer for storytelling, photography, or educational content",
      "Invite community awareness sessions to schools or residential groups",
      "Amplify compassionate, verified stories across your circle",
    ],
    image: "/images/real-bird-water.jpg",
    imageAlt: "House sparrow drinking water safely from a fountain tap",
    accentTone: "lavender",
    doodle: "flower",
    href: "/volunteer",
  },
] as const;

export const ANIMAL_WELFARE_PILLARS = [
  {
    id: "feed-a-stray",
    title: "Feed a Stray",
    description:
      "Nutritious, consistent meals and clean water bowls along safe neighbourhood spots so street dogs, cats, and birds never sleep hungry.",
    image: "/images/real-feeding-strays.jpg",
    imageAlt: "South Indian caregiver feeding street animals",
    doodle: "bowl",
    ctaLabel: "Support Feeding",
    ctaHref: "/donate?cause=feeding-strays",
  },
  {
    id: "rescue-rehab",
    title: "Rescue & Rehabilitation",
    description:
      "Gentle, trauma-informed rescue coordination for injured, abandoned, or vulnerable puppies and street animals needing calm recovery.",
    image: "/images/real-puppy-mother.jpg",
    imageAlt: "Indian mother street dog feeding her puppies in a rural brick courtyard",
    doodle: "paw",
    ctaLabel: "Join Rescue Network",
    ctaHref: "/volunteer",
  },
  {
    id: "medical-care",
    title: "Medical Care",
    description:
      "Facilitating veterinary treatment, wound dressing, vaccinations, and preventive care so treatable conditions never become fatal.",
    image: "/images/real-vet-care.jpg",
    imageAlt: "Veterinarian examining a dog with a stethoscope",
    doodle: "heart",
    ctaLabel: "Support Medical Aid",
    ctaHref: "/donate?cause=medical-care",
  },
  {
    id: "shelter-protection",
    title: "Street Cows & Gentle Care",
    description:
      "Fresh green fodder, clean water troughs, and humane first aid for urban desi cows navigating busy roads and plastic hazards.",
    image: "/images/real-cow-street.jpg",
    imageAlt: "Thin white Indian street cow standing beside a Delhi road divider",
    doodle: "shelter",
    ctaLabel: "Support Cow Care",
    ctaHref: "/donate?cause=cow-care",
  },
  {
    id: "adoption-awareness",
    title: "Cats, Birds & Indie Adoption",
    description:
      "Earthen water bowls for sparrows and cats, plus celebrating resilient Indian indie dogs for loving adoption.",
    image: "/images/real-street-cat.jpg",
    imageAlt: "Indian street cat resting on checkered fabric",
    doodle: "butterfly",
    ctaLabel: "Read Our Approach",
    ctaHref: "/about",
  },
] as const;
