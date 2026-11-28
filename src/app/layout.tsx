import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/cart-context";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CartSheet } from "@/components/cart/cart-sheet";
import { GATracker } from "@/components/analytics/ga-tracker";
import { PLATFORM_CONFIG } from "@/config/platform.config";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(PLATFORM_CONFIG.siteUrl),
  title: {
    default: "TechRelife Cartagena | Hardware Reacondicionado y Técnicos Verificados",
    template: "%s | TechRelife Cartagena",
  },
  description:
    "Marketplace de economía circular en Cartagena de Indias para repuestos PC usados certificados (Grados A/B/C), servicios técnicos locales y pago en custodia Escrow 48-72h.",
  keywords: [
    "repuestos PC usados Cartagena",
    "hardware reacondicionado Cartagena",
    "reparar laptop Cartagena",
    "técnicos verificados Cartagena",
    "economía circular hardware Colombia",
    "pago en custodia Escrow Cartagena",
  ],
  openGraph: {
    title: "TechRelife | Economía Circular de Hardware y Técnicos Verificados en Cartagena",
    description:
      "Compra componentes testeados con informe de salud + instalación local con pago protegido Escrow (48-72h).",
    locale: "es_CO",
    type: "website",
    siteName: "TechRelife",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: PLATFORM_CONFIG.name,
  description: PLATFORM_CONFIG.slogan,
  url: PLATFORM_CONFIG.siteUrl,
  address: {
    "@type": "PostalAddress",
    streetAddress: PLATFORM_CONFIG.legal.address,
    addressLocality: "Cartagena de Indias",
    addressRegion: "Bolívar",
    addressCountry: "CO",
  },
  areaServed: "Cartagena de Indias, Colombia",
  telephone: PLATFORM_CONFIG.legal.supportWhatsappDisplay,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen flex flex-col bg-bg text-text antialiased selection:bg-primary selection:text-bg">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <GATracker />
        <CartProvider>
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
          <CartSheet />
        </CartProvider>
      </body>
    </html>
  );
}
