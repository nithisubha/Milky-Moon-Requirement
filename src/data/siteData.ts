export const WHATSAPP_NUMBER = '919677883376';
export const WHATSAPP_DEFAULT_MESSAGE =
  'Hello Milky Moon Recruitment Consultancy, I am interested in overseas job opportunities. Please share more details.';

export function getWhatsAppUrl(customMessage?: string): string {
  const message = customMessage ?? WHATSAPP_DEFAULT_MESSAGE;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const BUSINESS_INFO = {
  name: 'Milky Moon Recruitment Consultancy',
  shortName: 'Milky Moon',
  phoneDisplay: '+91 9677883376',
  phoneHref: 'tel:+919677883376',
  whatsappDisplay: '+91 9677883376',
  email: 'info@milkymoonrecruitment.com',
  addressLines: [
    '30, Indira Nagar,',
    'Near Angel School,',
    'Surandai Road,',
    'Sankarakovil – 627755,',
    'Tamil Nadu, India.',
  ],
  fullAddress:
    '30, Indira Nagar, Near Angel School, Surandai Road, Sankarakovil – 627755, Tamil Nadu, India.',
  achievement: '50+ Candidates Sent Abroad',
  achievementCount: 50,
};

// Editable business hours
export const BUSINESS_HOURS = [
  { day: 'Monday – Friday', hours: '9:30 AM – 6:30 PM' },
  { day: 'Saturday', hours: '9:30 AM – 4:00 PM' },
  { day: 'Sunday', hours: 'Closed' },
];

// Editable social media links
export const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://facebook.com', enabled: true },
  { name: 'Instagram', href: 'https://instagram.com', enabled: true },
  { name: 'LinkedIn', href: 'https://linkedin.com', enabled: true },
];

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName:
    | 'Globe'
    | 'Briefcase'
    | 'Compass'
    | 'MessageSquare'
    | 'FileCheck'
    | 'Headphones';
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'abroad-job-opportunities',
    title: 'Abroad Job Opportunities',
    description:
      'Discover employment opportunities across international destinations.',
    iconName: 'Globe',
  },
  {
    id: 'overseas-recruitment',
    title: 'Overseas Recruitment',
    description:
      'Connecting suitable candidates with overseas employment opportunities.',
    iconName: 'Briefcase',
  },
  {
    id: 'interview-preparation',
    title: 'Interview Preparation',
    description:
      'Support and preparation guidance for overseas job interviews.',
    iconName: 'MessageSquare',
  },
];

export interface CountryDestination {
  id: string;
  name: string;
  region: string;
  code: string;
  coordinates: { x: number; y: number }; // Percentage on interactive map
}

// Editable list of illustrative international destinations (not confirmed current vacancies)
export const ILLUSTRATIVE_COUNTRIES: CountryDestination[] = [
  {
    id: 'uae',
    name: 'United Arab Emirates',
    region: 'Middle East',
    code: 'AE',
    coordinates: { x: 61, y: 47 },
  },
  {
    id: 'saudi-arabia',
    name: 'Saudi Arabia',
    region: 'Middle East',
    code: 'SA',
    coordinates: { x: 58, y: 48 },
  },
  {
    id: 'qatar',
    name: 'Qatar',
    region: 'Middle East',
    code: 'QA',
    coordinates: { x: 60, y: 46 },
  },
  {
    id: 'kuwait',
    name: 'Kuwait',
    region: 'Middle East',
    code: 'KW',
    coordinates: { x: 59, y: 43 },
  },
  {
    id: 'oman',
    name: 'Oman',
    region: 'Middle East',
    code: 'OM',
    coordinates: { x: 62, y: 50 },
  },
  {
    id: 'bahrain',
    name: 'Bahrain',
    region: 'Middle East',
    code: 'BH',
    coordinates: { x: 59.5, y: 45 },
  },
  {
    id: 'singapore',
    name: 'Singapore',
    region: 'Southeast Asia',
    code: 'SG',
    coordinates: { x: 76, y: 59 },
  },
  {
    id: 'malaysia',
    name: 'Malaysia',
    region: 'Southeast Asia',
    code: 'MY',
    coordinates: { x: 75, y: 57 },
  },
  {
    id: 'europe',
    name: 'Europe',
    region: 'European Region',
    code: 'EU',
    coordinates: { x: 50, y: 31 },
  },
  {
    id: 'other',
    name: 'Other International Destinations',
    region: 'Global',
    code: 'GL',
    coordinates: { x: 28, y: 40 },
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Contact Us',
    description: 'Share your career interests.',
  },
  {
    step: '02',
    title: 'Candidate Consultation',
    description: 'Discuss suitable opportunities.',
  },
  {
    step: '03',
    title: 'Application Process',
    description: 'Receive application guidance.',
  },
  {
    step: '04',
    title: 'Recruitment Support',
    description: 'Get assistance through the recruitment journey.',
  },
];
