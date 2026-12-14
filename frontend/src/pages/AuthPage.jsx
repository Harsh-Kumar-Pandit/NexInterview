import { SignIn, SignUp } from "@clerk/react";
import { Link } from "react-router";
import BrandMark from "../components/ui/BrandMark";

const clerkAppearance = {
  variables: {
    colorPrimary: "#9A87E8",
    colorBackground: "#1B1B18",
    colorInputBackground: "#151512",
    colorInputText: "#EAE9E3",
    colorText: "#EAE9E3",
    colorTextSecondary: "#A09E95",
    colorNeutral: "#EAE9E3",
    borderRadius: "8px",
  },
  elements: {
    card: "bg-[#1B1B18] border border-[#302F29] shadow-none",
    headerTitle: "text-[#EAE9E3] font-semibold",
    headerSubtitle: "text-[#A09E95]",
    socialButtonsBlockButton:
      "bg-[#22221E] border border-[#302F29] text-[#EAE9E3] hover:bg-[#2a2a25]",
    formFieldInput:
      "bg-[#151512] border border-[#302F29] text-[#EAE9E3] focus:border-[#9A87E8]",
    formFieldLabel: "text-[#A09E95]",
    formButtonPrimary:
      "bg-[#9A87E8] text-[#11110F] hover:bg-[#a998ee] font-semibold",
    footerActionLink: "text-[#9A87E8] hover:text-[#a998ee]",
    dividerLine: "bg-[#302F29]",
    dividerText: "text-[#77766F]",
  },
};

export default function AuthPage({ mode = "sign-in" }) {
  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <header className="h-16 border-b border-[#302F29] px-6 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <BrandMark size={28} />
          <span className="text-sm font-semibold text-[#EAE9E3]">NexInterview</span>
        </Link>
        <Link
          to="/demo"
          className="text-xs font-medium text-[#A09E95] hover:text-[#EAE9E3] transition-colors"
        >
          Explore Demo
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md flex flex-col items-center">
          <div className="text-center mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-[#EAE9E3]">
              {mode === "sign-up" ? "Create your workspace" : "Welcome back"}
            </h1>
            <p className="text-sm text-[#A09E95] mt-1">
              {mode === "sign-up"
                ? "Practice coding problems, run mock interviews, and track real progress."
                : "Sign in to continue your practice drafts and interview sessions."}
            </p>
          </div>

          {mode === "sign-up" ? (
            <SignUp
              routing="path"
              path="/sign-up"
              signInUrl="/sign-in"
              fallbackRedirectUrl="/dashboard"
              appearance={clerkAppearance}
            />
          ) : (
            <SignIn
              routing="path"
              path="/sign-in"
              signUpUrl="/sign-up"
              fallbackRedirectUrl="/dashboard"
              appearance={clerkAppearance}
            />
          )}
        </div>
      </main>
    </div>
  );
}
