import { Helmet } from "react-helmet-async";

// Site-wide meta tags (title, Open Graph, Twitter, JSON-LD).
const TITLE = "EduTrack - School Management System";
const DESCRIPTION =
  "A comprehensive school management system for tracking attendance, managing departments, classes, teachers, and students. Features include real-time attendance tracking, timetables, and detailed reports.";
const KEYWORDS = [
  "school management",
  "education",
  "attendance",
  "student management",
  "teacher management",
  "timetable",
];
const SITE_NAME = "EduTrack";
const TWITTER = "@edutrack";

export function SEO() {
  const url = window.location.href;
  const image = `${window.location.origin}/og-image.png`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{TITLE}</title>
      <meta name="description" content={DESCRIPTION} />
      <meta name="keywords" content={KEYWORDS.join(", ")} />
      <meta name="author" content="EduTrack Team" />
      <meta name="robots" content="index, follow" />
      <meta name="googlebot" content="index, follow" />
      <link rel="canonical" href={url} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={TITLE} />
      <meta name="twitter:description" content={DESCRIPTION} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:site" content={TWITTER} />
      <meta name="twitter:creator" content={TWITTER} />

      {/* Additional SEO Tags */}
      <meta name="theme-color" content="#0ea5e9" />
      <meta name="msapplication-TileColor" content="#0ea5e9" />

      {/* Structured Data - Organization */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: SITE_NAME,
          url,
          logo: image,
          description: DESCRIPTION,
          sameAs: [`https://twitter.com/${TWITTER.replace("@", "")}`],
        })}
      </script>

      {/* Structured Data - WebSite */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url,
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${url}?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        })}
      </script>
    </Helmet>
  );
}
