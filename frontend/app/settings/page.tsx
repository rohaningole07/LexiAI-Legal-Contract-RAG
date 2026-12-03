"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  User,
  Mail,
  ShieldCheck,
  Lock,
  LogOut,
  Loader2,
  Settings as SettingsIcon,
  Pencil,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";

import AuthGuard from "@/components/AuthGuard";
import Sidebar from "@/components/Sidebar";
import { getCurrentUser, removeToken, authFetch } from "@/lib/auth";

interface UserProfile {
  id: number;
  full_name: string;
  email: string;
}

export default function SettingsPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Profile states
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [changingPassword, setChangingPassword] = useState(false);

  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ==========================================
  // FETCH USER PROFILE
  // ==========================================

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const result = await getCurrentUser();
        const profile = result.user || result;

        setUser(profile);
        setFullName(profile.full_name);
        setEmail(profile.email);
      } catch (error) {
        console.error("Profile loading error:", error);
        setError("Unable to load account information.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ==========================================
  // EDIT PROFILE
  // ==========================================

  const handleEdit = () => {
    if (!user) return;

    setFullName(user.full_name);
    setEmail(user.email);
    setEditing(true);

    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    if (!user) return;

    setFullName(user.full_name);
    setEmail(user.email);
    setEditing(false);
    setError("");
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (fullName.trim().length < 2) {
      setError("Full name must contain at least 2 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setSaving(true);

      const response = await authFetch("/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to update profile."
        );
      }

      const updatedUser = result.user;

      setUser(updatedUser);
      setFullName(updatedUser.full_name);
      setEmail(updatedUser.email);

      localStorage.setItem(
        "lexiai_user",
        JSON.stringify(updatedUser)
      );

      setEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  const handleChangePassword = async () => {
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from your current password."
      );
      return;
    }

    try {
      setChangingPassword(true);

      const response = await authFetch(
        "/api/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to change password."
        );
      }

      setPasswordSuccess("Password changed successfully!");

      // Clear password fields after successful update.
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "Something went wrong while changing your password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    removeToken();

    localStorage.removeItem("lexiai_user");
    localStorage.removeItem("selected_document_id");
    localStorage.removeItem("selected_document_name");

    router.push("/login");
  };

  // ==========================================
  // PASSWORD FIELD COMPONENT
  // ==========================================

  const passwordInputClass =
    "flex-1 outline-none text-gray-800 bg-transparent min-w-0";

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />

        <main className="flex-1 p-8">

          {/* PAGE HEADER */}

          <div className="mb-8">
            <div className="flex items-center gap-3">
              <SettingsIcon size={28} className="text-blue-600" />

              <h1 className="text-2xl font-bold text-gray-900">
                Settings
              </h1>
            </div>

            <p className="text-gray-500 mt-2">
              Manage your account and security preferences.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <Loader2 className="animate-spin" size={20} />
              Loading account information...
            </div>
          ) : (
            <div className="max-w-3xl space-y-6">

              {/* ================================= */}
              {/* PROFILE INFORMATION */}
              {/* ================================= */}

              <section className="bg-white border border-gray-200 rounded-xl p-6">

                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Profile Information
                  </h2>

                  {!editing && (
                    <button
                      onClick={handleEdit}
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      <Pencil size={16} />
                      Edit Profile
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-4 mb-6">

                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                    <User size={30} className="text-blue-600" />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {user?.full_name || "User"}
                    </h3>

                    <p className="text-sm text-gray-500">
                      LexiAI Account
                    </p>
                  </div>

                </div>

                {error && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-5 text-sm">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                {success && (
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg mb-5 text-sm">
                    <CheckCircle size={18} />
                    {success}
                  </div>
                )}

                <div className="space-y-5">

                  {/* FULL NAME */}

                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Full Name
                    </label>

                    <div className="flex items-center gap-3 mt-2 border border-gray-200 rounded-lg px-4 py-3">

                      <User size={18} className="text-gray-400" />

                      {editing ? (
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) =>
                            setFullName(e.target.value)
                          }
                          className="flex-1 outline-none text-gray-800"
                          placeholder="Enter your full name"
                        />
                      ) : (
                        <span className="text-gray-800">
                          {user?.full_name || "Not available"}
                        </span>
                      )}

                    </div>
                  </div>

                  {/* EMAIL */}

                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Email Address
                    </label>

                    <div className="flex items-center gap-3 mt-2 border border-gray-200 rounded-lg px-4 py-3">

                      <Mail size={18} className="text-gray-400" />

                      {editing ? (
                        <input
                          type="email"
                          value={email}
                          onChange={(e) =>
                            setEmail(e.target.value)
                          }
                          className="flex-1 outline-none text-gray-800"
                          placeholder="Enter your email"
                        />
                      ) : (
                        <span className="text-gray-800">
                          {user?.email || "Not available"}
                        </span>
                      )}

                    </div>
                  </div>

                  {/* ACCOUNT ID */}

                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Account ID
                    </label>

                    <div className="mt-2 border border-gray-200 rounded-lg px-4 py-3 text-gray-800">
                      {user?.id ?? "Not available"}
                    </div>
                  </div>

                </div>

                {/* PROFILE ACTIONS */}

                {editing && (
                  <div className="flex gap-3 mt-6">

                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-5 py-3 rounded-lg text-sm font-medium transition"
                    >
                      {saving ? (
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <Save size={18} />
                      )}

                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={handleCancel}
                      disabled={saving}
                      className="flex items-center gap-2 border border-gray-300 hover:bg-gray-100 text-gray-700 px-5 py-3 rounded-lg text-sm font-medium transition"
                    >
                      <X size={18} />
                      Cancel
                    </button>

                  </div>
                )}

              </section>

              {/* ================================= */}
              {/* SECURITY / CHANGE PASSWORD */}
              {/* ================================= */}

              <section className="bg-white border border-gray-200 rounded-xl p-6">

                <div className="flex items-center gap-3 mb-2">

                  <div className="bg-blue-100 p-2 rounded-lg">
                    <KeyRound size={22} className="text-blue-600" />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Security
                    </h2>

                    <p className="text-sm text-gray-500">
                      Manage your account password.
                    </p>
                  </div>

                </div>

                <div className="border-t border-gray-100 my-5" />

                {passwordError && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-5 text-sm">
                    <AlertCircle size={18} />
                    {passwordError}
                  </div>
                )}

                {passwordSuccess && (
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg mb-5 text-sm">
                    <CheckCircle size={18} />
                    {passwordSuccess}
                  </div>
                )}

                <div className="space-y-5">

                  {/* CURRENT PASSWORD */}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Password
                    </label>

                    <div className="flex items-center gap-3 border border-gray-200 rounded-lg px-4 py-3">

                      <Lock size={18} className="text-gray-400" />

                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) =>
                          setCurrentPassword(e.target.value)
                        }
                        className={passwordInputClass}
                        placeholder="Enter current password"
                        autoComplete="current-password"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        className="text-gray-400 hover:text-gray-700"
                        aria-label="Toggle current password visibility"
                      >
                        {showCurrentPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>

                    </div>
                  </div>

                  {/* NEW PASSWORD */}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      New Password
                    </label>

                    <div className="flex items-center gap-3 border border-gray-200 rounded-lg px-4 py-3">

                      <Lock size={18} className="text-gray-400" />

                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) =>
                          setNewPassword(e.target.value)
                        }
                        className={passwordInputClass}
                        placeholder="Enter new password"
                        autoComplete="new-password"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowNewPassword(!showNewPassword)
                        }
                        className="text-gray-400 hover:text-gray-700"
                        aria-label="Toggle new password visibility"
                      >
                        {showNewPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>

                    </div>

                    <p className="text-xs text-gray-500 mt-2">
                      Minimum 8 characters.
                    </p>
                  </div>

                  {/* CONFIRM PASSWORD */}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm New Password
                    </label>

                    <div className="flex items-center gap-3 border border-gray-200 rounded-lg px-4 py-3">

                      <Lock size={18} className="text-gray-400" />

                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(e.target.value)
                        }
                        className={passwordInputClass}
                        placeholder="Confirm new password"
                        autoComplete="new-password"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="text-gray-400 hover:text-gray-700"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>

                    </div>
                  </div>

                </div>

                {/* CHANGE PASSWORD BUTTON */}

                <button
                  onClick={handleChangePassword}
                  disabled={changingPassword}
                  className="flex items-center gap-2 mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-5 py-3 rounded-lg text-sm font-medium transition"
                >

                  {changingPassword ? (
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <ShieldCheck size={18} />
                  )}

                  {changingPassword
                    ? "Updating Password..."
                    : "Change Password"}

                </button>

              </section>

              {/* ================================= */}
              {/* ACCOUNT INFORMATION */}
              {/* ================================= */}

              <section className="bg-white border border-gray-200 rounded-xl p-6">

                <h2 className="text-lg font-semibold text-gray-900 mb-5">
                  Account Information
                </h2>

                <div className="flex items-center justify-between py-4 border-b border-gray-100">

                  <div className="flex items-center gap-3">

                    <ShieldCheck
                      className="text-green-600"
                      size={22}
                    />

                    <div>
                      <p className="font-medium text-gray-800">
                        Account Status
                      </p>

                      <p className="text-sm text-gray-500">
                        Your account is active.
                      </p>
                    </div>

                  </div>

                  <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">
                    Active
                  </span>

                </div>

                <div className="flex items-center justify-between py-4">

                  <div className="flex items-center gap-3">

                    <Lock className="text-blue-600" size={22} />

                    <div>
                      <p className="font-medium text-gray-800">
                        Authentication
                      </p>

                      <p className="text-sm text-gray-500">
                        Your account uses secure JWT authentication.
                      </p>
                    </div>

                  </div>

                  <span className="text-sm text-green-600 font-medium">
                    Enabled
                  </span>

                </div>

              </section>

              {/* ================================= */}
              {/* SUBSCRIPTION */}
              {/* ================================= */}

              <section className="bg-white border border-gray-200 rounded-xl p-6">

                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Subscription
                </h2>

                <div className="flex items-center justify-between">

                  <div>
                    <p className="font-semibold text-gray-800">
                      Free Plan
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Your current LexiAI subscription.
                    </p>
                  </div>

                  <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium">
                    Free
                  </span>

                </div>

              </section>

              {/* ================================= */}
              {/* LOGOUT */}
              {/* ================================= */}

              <section className="bg-white border border-red-200 rounded-xl p-6">

                <h2 className="text-lg font-semibold text-gray-900">
                  Sign Out
                </h2>

                <p className="text-sm text-gray-500 mt-2 mb-5">
                  Sign out of your LexiAI account on this device.
                </p>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-lg text-sm font-medium transition"
                >
                  <LogOut size={18} />
                  Logout
                </button>

              </section>

            </div>
          )}

        </main>
      </div>
    </AuthGuard>
  );
}