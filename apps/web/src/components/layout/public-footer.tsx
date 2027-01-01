import Link from 'next/link';
import { BookOpen } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                <BookOpen className="h-4 w-4" />
              </span>
              <span>RankHub</span>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Free, bilingual (English &amp; Hindi) Indian competitive examination preparation platform.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Examinations</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/exams?category=ssc" className="hover:text-brand">SSC Exams</Link></li>
              <li><Link href="/exams?category=banking" className="hover:text-brand">Banking Exams</Link></li>
              <li><Link href="/exams?category=railway" className="hover:text-brand">Railway Exams</Link></li>
              <li><Link href="/exams?category=upsc" className="hover:text-brand">UPSC &amp; State PSC</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Preparation</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/mock-tests" className="hover:text-brand">Mock Tests</Link></li>
              <li><Link href="/practice" className="hover:text-brand">Question Practice</Link></li>
              <li><Link href="/study-material" className="hover:text-brand">Study Material</Link></li>
              <li><Link href="/rankings" className="hover:text-brand">Public Rankings</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/about" className="hover:text-brand">About</Link></li>
              <li><Link href="/contact" className="hover:text-brand">Contact</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-brand">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-brand">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-100 pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} RankHub. Free launch platform — no subscriptions or paid restrictions. Demo seed content is labelled explicitly.
        </div>
      </div>
    </footer>
  );
}
