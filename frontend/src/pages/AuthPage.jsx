import { SignIn, SignUp } from "@clerk/react";
import { Link } from "react-router";
import { XIcon } from "lucide-react";
import BrandMark from "../components/ui/BrandMark";
import "./AuthPage.css";

const clerkAppearance = {
  variables: {
    colorPrimary: "#9A87E8",
    colorBackground: "#1B1B18",
    colorInputBackground: "#11110F",
    colorInputText: "#F4F3EE",
    colorText: "#F4F3EE",
    colorTextSecondary: "#D8D6CE",
    colorNeutral: "#F4F3EE",
    colorTextOnPrimaryBackground: "#11110F",
    borderRadius: "10px",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full bg-transparent shadow-none border-0",
    header: "hidden",
    headerTitle: "hidden",
    headerSubtitle: "hidden",
    logoBox: "hidden",
    socialButtonsBlockButton:
      "bg-[#252520] border border-[#4A4943] text-[#F4F3EE] hover:bg-[#2E2E28]",
    formFieldInput:
      "bg-[#11110F] border border-[#4A4943] text-[#F4F3EE] placeholder:text-[#8A887F]",
    formFieldLabel: "text-[#D8D6CE]",
    formButtonPrimary:
      "bg-[#9A87E8] text-[#11110F] hover:bg-[#ab9aee] font-semibold",
    footerActionLink: "text-[#C4B5FD] hover:text-[#E4D9FF]",
    dividerLine: "bg-[#3D3C36]",
    dividerText: "text-[#B7B5AD]",
  },
};

export default function AuthPage({ mode = "sign-in" }) {
  const isSignUp = mode === "sign-up";

  return (
    <div className="auth-page">
      <header className="auth-page__header">
        <Link to="/#hero" className="auth-page__brand">
          <BrandMark size={28} />
          <span className="auth-page__brand-name">NexInterview</span>
        </Link>
        <Link
          to="/#hero"
          aria-label="Close and return to home"
          className="auth-page__close"
        >
          <XIcon className="w-5 h-5" strokeWidth={2.2} />
        </Link>
      </header>

      <main className="auth-page__main">
        <div className="auth-page__panel">
          <div className="auth-page__copy">
            <div className="auth-page__eyebrow">
              {isSignUp ? "Create account" : "Sign in"}
            </div>
            <h1 className="auth-page__title">
              {isSignUp ? "Create your workspace" : "Welcome back"}
            </h1>
            <p className="auth-page__subtitle">
              {isSignUp
                ? "Practice coding problems, run mock interviews, and track real progress."
                : "Continue your drafts, sessions, and interview prep."}
            </p>
          </div>

          <div className="auth-page__card">
            {isSignUp ? (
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
        </div>
      </main>
    </div>
  );
}
