import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="container-page py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
                A
              </div>
              <span className="text-base font-bold text-slate-900">Aspire Academy</span>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              CBLR exam ki sabse bharosemand test series — sectional tests, combined mocks aur previous year questions ek hi jagah.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Quick Links</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link href="/test-series" className="hover:text-brand-600">Test Series</Link></li>
              <li><Link href="/login" className="hover:text-brand-600">Student Login</Link></li>
              <li><Link href="/about" className="hover:text-brand-600">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-brand-600">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Contact</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>info@cblrexam.com</li>
              <li>cblrexam.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Aspire Academy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
