import { Link } from "react-router";
import BrandMark from "../ui/BrandMark";

export default function Footer() {
  return (
    <footer className="border-t border-[#302F29] bg-[#11110F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="sm:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandMark size={26} />
              <span className="text-sm font-semibold text-[#EAE9E3]">NexInterview</span>
            </Link>
            <p className="text-xs text-[#77766F] mt-3 max-w-sm leading-relaxed">
              A focused technical interview preparation platform for solo coding practice,
              real-time two-person mock interviews, and structured performance feedback.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A09E95] mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/problems" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Practice
                </Link>
              </li>
              <li>
                <Link to="/sessions" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Sessions
                </Link>
              </li>
              <li>
                <Link to="/demo" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Interactive Demo
                </Link>
              </li>
              <li>
                <Link to="/docs" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A09E95] mb-3">
              Account
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/sign-in" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/sign-up" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/progress" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Progress & History
                </Link>
              </li>
              <li>
                <Link to="/settings" className="text-[#77766F] hover:text-[#EAE9E3] transition-colors">
                  Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#262520] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#77766F]">
          <span>© {new Date().getFullYear()} NexInterview</span>
          <span>Practice · Sessions · Improve</span>
        </div>
      </div>
    </footer>
  );
}
