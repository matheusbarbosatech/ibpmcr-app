import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function RootHtml({ children }: PropsWithChildren) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>IBPM Carvalho Ramos — WebApp Oficial</title>
        <meta
          name="description"
          content="WebApp oficial da Igreja Batista Pentecostal Mundial em Carvalho Ramos (Campo Grande, Rio de Janeiro). Cultos ao vivo, Cantina Digital, Refúgio de Oração, RCA, Face a Face e PIX oficial."
        />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:title" content="IBPM Carvalho Ramos — WebApp Oficial" />
        <meta
          property="og:description"
          content="Cultos ao vivo, Cantina Digital, Refúgio de Oração, RCA, Face a Face e PIX oficial em um só lugar."
        />
        <meta property="og:image" content="https://ibpm-carvalho-ramos.vercel.app/og-image.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://ibpm-carvalho-ramos.vercel.app/og-image.png" />
        <meta name="theme-color" content="#14110F" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="IBPM CR" />
        <link rel="icon" type="image/png" href="/icon-512.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body {
                background-color: #FAF8F5;
                color: #181615;
                font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
              }
              body::before {
                content: '';
                position: fixed;
                inset: 0;
                pointer-events: none;
                z-index: 9999;
                opacity: 0.03;
                background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
              }
              [role="button"] {
                transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease !important;
              }
              [role="button"]:active {
                transform: scale(0.97) !important;
              }
              @media (prefers-reduced-motion: reduce) {
                [role="button"] { transition: none !important; }
                [role="button"]:active { transform: none !important; }
              }
              ::selection {
                background-color: #A91D1D;
                color: #FAF8F5;
              }
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
