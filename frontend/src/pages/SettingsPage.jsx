import { useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import {
  CheckIcon,
  LogOutIcon,
  SettingsIcon,
  ShieldIcon,
  SlidersIcon,
  UserIcon,
} from "lucide-react";
import AppNavbar from "../components/Navbar/AppNavbar";
import Footer from "../components/Footer/Footer";
import { Button } from "../components/ui/Button";
import { Card, CardHeader } from "../components/ui/Card";
import { ErrorState, SkeletonBox } from "../components/ui/StateViews";
import { useUpdatePreferences, useUserProfile } from "../hooks/usePractice";

export default function SettingsPage() {
  const { user: clerkUser } = useUser();
  const { openUserProfile, signOut } = useClerk();

  const { data, isLoading, isError, refetch } = useUserProfile(true);
  const updatePrefsMutation = useUpdatePreferences();

  const [draftPrefs, setDraftPrefs] = useState(null);

  const serverPrefs = data?.user?.preferences || {};
  const preferredLanguage =
    draftPrefs?.preferredLanguage ?? serverPrefs.preferredLanguage ?? "javascript";
  const editorTheme = draftPrefs?.editorTheme ?? serverPrefs.editorTheme ?? "vs-dark";
  const fontSize = draftPrefs?.fontSize ?? serverPrefs.fontSize ?? 14;

  const updateDraft = (patch) => {
    setDraftPrefs((prev) => ({
      preferredLanguage: prev?.preferredLanguage ?? serverPrefs.preferredLanguage ?? "javascript",
      editorTheme: prev?.editorTheme ?? serverPrefs.editorTheme ?? "vs-dark",
      fontSize: prev?.fontSize ?? serverPrefs.fontSize ?? 14,
      ...patch,
    }));
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    updatePrefsMutation.mutate({
      preferredLanguage,
      editorTheme,
      fontSize: Number(fontSize),
    });
  };

  const displayName =
    data?.user?.name ||
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
    "Developer";
  const displayEmail =
    data?.user?.email || clerkUser?.primaryEmailAddress?.emailAddress || "—";
  const displayAvatar = data?.user?.profileImage || clerkUser?.imageUrl || "";

  return (
    <div className="min-h-screen bg-[#11110F] text-[#EAE9E3] flex flex-col">
      <AppNavbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#C49A65]">
            Account & Workspace
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#EAE9E3] mt-1">
            Profile & Settings
          </h1>
          <p className="text-sm text-[#A09E95] mt-1">
            Manage your profile identity, persisted coding preferences, and Clerk account.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <SkeletonBox className="h-32" />
            <SkeletonBox className="h-64" />
          </div>
        ) : isError ? (
          <ErrorState title="Could not load profile settings" onRetry={refetch} />
        ) : (
          <div className="space-y-6">
            {/* Profile Card */}
            <Card>
              <CardHeader title="Profile" subtitle="Synced from your Clerk account" />
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {displayAvatar ? (
                    <img
                      src={displayAvatar}
                      alt={displayName}
                      className="w-14 h-14 rounded-xl object-cover border border-[#302F29]"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#22221E] border border-[#302F29] flex items-center justify-center text-[#A09E95]">
                      <UserIcon className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-base font-semibold text-[#EAE9E3]">{displayName}</h2>
                    <p className="text-sm text-[#A09E95] mt-0.5">{displayEmail}</p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => openUserProfile()}
                >
                  <SettingsIcon className="w-3.5 h-3.5" />
                  Edit in Clerk
                </Button>
              </div>
            </Card>

            {/* Coding Preferences */}
            <Card>
              <CardHeader
                title="Workspace Preferences"
                subtitle="Applied automatically when you open the coding workspace"
                action={<SlidersIcon className="w-4 h-4 text-[#9A87E8]" />}
              />
              <form onSubmit={handleSavePreferences} className="p-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="pref-language"
                      className="block text-xs font-medium text-[#A09E95] mb-1.5"
                    >
                      Preferred Language
                    </label>
                    <select
                      id="pref-language"
                      value={preferredLanguage}
                      onChange={(e) => updateDraft({ preferredLanguage: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] focus:outline-none focus:border-[#9A87E8]"
                    >
                      <option value="javascript">JavaScript</option>
                      <option value="python">Python</option>
                      <option value="java">Java</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pref-theme"
                      className="block text-xs font-medium text-[#A09E95] mb-1.5"
                    >
                      Editor Theme
                    </label>
                    <select
                      id="pref-theme"
                      value={editorTheme}
                      onChange={(e) => updateDraft({ editorTheme: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] focus:outline-none focus:border-[#9A87E8]"
                    >
                      <option value="vs-dark">Dark (VS Dark)</option>
                      <option value="hc-black">High Contrast</option>
                      <option value="vs">Light (VS)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="pref-font-size"
                      className="block text-xs font-medium text-[#A09E95] mb-1.5"
                    >
                      Editor Font Size ({fontSize}px)
                    </label>
                    <input
                      id="pref-font-size"
                      type="range"
                      min={12}
                      max={22}
                      value={fontSize}
                      onChange={(e) => updateDraft({ fontSize: Number(e.target.value) })}
                      className="w-full accent-[#9A87E8] mt-2 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#262520] flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={updatePrefsMutation.isPending}
                  >
                    <CheckIcon className="w-4 h-4" />
                    {updatePrefsMutation.isPending ? "Saving..." : "Save Preferences"}
                  </Button>
                </div>
              </form>
            </Card>

            {/* Account Management */}
            <Card>
              <CardHeader
                title="Account & Security"
                subtitle="Authentication managed via Clerk"
                action={<ShieldIcon className="w-4 h-4 text-[#49B58A]" />}
              />
              <div className="p-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#A09E95]">
                  Manage connected OAuth providers, email addresses, and active sessions in Clerk.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => openUserProfile()}
                  >
                    Manage Account
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => signOut({ redirectUrl: "/" })}
                  >
                    <LogOutIcon className="w-3.5 h-3.5" />
                    Sign out
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
