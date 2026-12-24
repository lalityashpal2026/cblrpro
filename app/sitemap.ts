import type { MetadataRoute } from "next";

const siteUrl = "https://cblrexam.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/syllabus`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/eligibility`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/exam-pattern`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/resources`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/login`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/signup`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
