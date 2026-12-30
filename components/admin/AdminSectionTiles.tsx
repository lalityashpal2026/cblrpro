import Link from "next/link";

// One tile per admin section — rendered in the shared admin layout so it
// shows up on every admin page (Tests, Inquiries, Blog, ...), not just the
// main Tests page. This is how the admin navigates between sections now
// that the top nav bar's text links were removed.
const ADMIN_SECTIONS = [
  { href: "/admin", label: "Tests", emoji: "📝", desc: "Create tests, add questions, publish" },
  { href: "/admin/results", label: "Results", emoji: "📊", desc: "Every student's test scores" },
  { href: "/admin/grant-subscription", label: "Grant Plan", emoji: "🎁", desc: "Manually activate a plan by email" },
  { href: "/admin/inquiries", label: "Inquiries", emoji: "📞", desc: "Counselling call requests" },
  { href: "/admin/blog", label: "Blog", emoji: "✍️", desc: "Write & manage blog posts" },
  { href: "/admin/resources", label: "Resources (Website)", emoji: "🌐", desc: "Public resource links" },
  { href: "/admin/student-resources", label: "Resources (Students)", emoji: "🎓", desc: "Resources for logged-in students" },
  { href: "/admin/settings", label: "Settings", emoji: "⚙️", desc: "Prices, plan duration, site info" },
  { href: "/dashboard", label: "Student View", emoji: "👀", desc: "See the site as a student sees it" },
];

export default function AdminSectionTiles() {
  return (
    <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {ADMIN_SECTIONS.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          className="card flex flex-col gap-1 p-4 transition hover:border-brand-400 hover:shadow-md"
        >
          <span className="text-2xl">{s.emoji}</span>
          <span className="font-semibold text-slate-900">{s.label}</span>
          <span className="text-xs text-slate-500">{s.desc}</span>
        </Link>
      ))}
    </div>
  );
}
