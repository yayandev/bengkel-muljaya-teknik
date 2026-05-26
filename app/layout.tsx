import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css'; // Global styles

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://bengkel-mobil-mul-jaya-teknik.vercel.app';

const businessName = 'Bengkel Mobil Mul Jaya Teknik';
const businessDescription =
  'Bengkel servis mobil terpercaya di Cadasari, Pandeglang, Banten. Melayani tune-up, ganti oli, servis rem, kaki-kaki, kelistrikan, AC mobil, hingga overhaul dengan konsultasi WhatsApp.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${businessName} Pandeglang | Servis Mobil, AC, Kaki-Kaki`,
    template: `%s | ${businessName}`,
  },
  description: businessDescription,
  applicationName: businessName,
  category: 'Automotive repair shop',
  keywords: [
    'bengkel mobil Pandeglang',
    'bengkel mobil Cadasari',
    'Bengkel Mul Jaya Teknik',
    'servis mobil Pandeglang',
    'tune up mobil Pandeglang',
    'ganti oli Pandeglang',
    'servis AC mobil Pandeglang',
    'servis kaki kaki mobil Pandeglang',
    'servis rem mobil Pandeglang',
    'overhaul mesin mobil Pandeglang',
  ],
  authors: [{ name: businessName }],
  creator: businessName,
  publisher: businessName,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: businessName,
    title: `${businessName} Pandeglang | Bengkel Mobil Terpercaya`,
    description: businessDescription,
    images: [
      {
        url: '/images/garage_main.png',
        width: 1200,
        height: 630,
        alt: 'Area kerja Bengkel Mobil Mul Jaya Teknik Pandeglang',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${businessName} Pandeglang | Servis Mobil Terpercaya`,
    description: businessDescription,
    images: ['/images/garage_main.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AutomotiveBusiness',
  name: businessName,
  description: businessDescription,
  url: siteUrl,
  telephone: '+6283806655323',
  image: `${siteUrl}/images/garage_main.png`,
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'RT.01/RW.03, Kaungcaang, Kec. Cadasari',
    addressLocality: 'Pandeglang',
    addressRegion: 'Banten',
    postalCode: '42251',
    addressCountry: 'ID',
  },
  areaServed: ['Cadasari', 'Pandeglang', 'Banten'],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '17:00',
    },
  ],
  sameAs: ['https://maps.app.goo.gl/4txfFjsQNK9fXwEE8'],
  makesOffer: [
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Tune-up mobil' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Ganti oli mobil' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Servis rem mobil' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Servis AC mobil' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Servis kaki-kaki mobil' } },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-[#FAF9F5] text-stone-900 font-sans tracking-normal antialiased selection:bg-amber-500 selection:text-white" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
