"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
        setLoading(false);
        return;
      }

      toast.success(data.message);

      setName("");
      setEmail("");
      setPassword("");

    } catch (error) {
      console.log(error);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4">
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-8 rounded-3xl shadow-2xl">
        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Create Account
          </h1>

          <p className="text-slate-400">
            Signup to get started
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSignup} className="space-y-6">
          {/* NAME */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              className={`
                w-full px-4 py-3 rounded-xl
                bg-slate-800 text-white
                border outline-none transition-all duration-300
                ${
                  error
                    ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                    : "border-slate-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                }
              `}
              required
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              className={`
                w-full px-4 py-3 rounded-xl
                bg-slate-800 text-white
                border outline-none transition-all duration-300
                ${
                  error
                    ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                    : "border-slate-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                }
              `}
              required
            />
          </div>
          
          {/* PASSWORD */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                className={`
                  w-full px-4 py-3 rounded-xl
                  bg-slate-800 text-white
                  border outline-none transition-all duration-300
                  pr-12
                  ${
                    error
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/30"
                      : "border-slate-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
                  }
                `}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {/* ERROR MESSAGE */}
            {error && (
              <p className="text-red-500 text-sm mt-2 animate-pulse">
                {error}
              </p>
            )}
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className={`
              w-full py-3 rounded-xl
              text-white font-semibold
              transition-all duration-300
              flex items-center justify-center gap-2
              ${
                loading
                  ? "bg-green-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 hover:scale-[1.02]"
              }
            `}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* FOOTER */}
        <p className="text-center text-slate-400 mt-8">
          Already have an account?{" "}
          <a
            href="/Signin"
            className="text-green-400 hover:text-green-300 transition"
          >
            Sign In
          </a>
        </p>
      </div>
    </main>
  );
}