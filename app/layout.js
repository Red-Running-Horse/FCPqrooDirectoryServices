import "leaflet/dist/leaflet.css";
import "./style.css";
import "./maya-theme.css";
import "./featured-partners.css";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import SiteHeader from "./site-header";
import { SiteLanguageProvider } from "./site-language";

export const metadata = {
  metadataBase: new URL("https://fcpqroo.mx"),
  title: {
    default: "Directorio de Servicios | Felipe Carrillo Puerto",
    template: "%s | Directorio de Servicios FCP",
  },
  description:
    "Explora el mapa de Felipe Carrillo Puerto y comunidades de la región: naturaleza, cultura, comida y servicios locales.",
  alternates: {
    canonical: "/",
  },
  // Google Search Console (URL-prefix verification, HTML tag method — the
  // apex DNS is an alias record and won't take a TXT). Pinned in seo.test.
  verification: {
    google: "i_T1U84_DSFuS70FRADYHdOwbP9E52_4AlBILRRb3iE",
  },
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: "https://fcpqroo.mx/",
    siteName: "Directorio de Servicios FCP",
    title: "Directorio de Servicios | Felipe Carrillo Puerto",
    description:
      "Explora el mapa de Felipe Carrillo Puerto y comunidades de la región: naturaleza, cultura, comida y servicios locales.",
    images: [
      {
        url: "/og/cover.jpg",
        width: 1200,
        height: 630,
        alt: "Directorio de servicios de Felipe Carrillo Puerto, Quintana Roo, con imagen tropical y ruta local",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Directorio de Servicios | Felipe Carrillo Puerto",
    description:
      "Explora el mapa de Felipe Carrillo Puerto y comunidades de la región: naturaleza, cultura, comida y servicios locales.",
    images: ["/og/cover.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the inline script below restores the stored
    // language onto <html lang> before first paint, so the attribute can
    // differ from the prerendered "es-MX" (see preventing-flash-before-
    // hydration guide).
    <html lang="es-MX" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var l=localStorage.getItem("fcp:language");if(l==="en"||l==="es")document.documentElement.lang=l;}catch(e){}})()`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-M9FGQPJ8');`,
          }}
        />
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-M9FGQPJ8"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="gtm"
          />
        </noscript>
        <SiteLanguageProvider>
          <SiteHeader />
          {children}
        </SiteLanguageProvider>
      </body>
    </html>
  );
}