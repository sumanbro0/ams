"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useLoginMutation } from "@/features/auth/use-auth-api";
import { jwtDecode } from "jwt-decode";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth/use-auth-store";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const loginMutation = useLoginMutation();
  const isHydrating = useAuthStore((s) => s._isHydrating);
  const accessToken = useAuthStore((s) => s.accessToken);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    try {
      loginMutation.mutate(
        { username, password },
        {
          onSuccess: (data) => {
            if (!data) {
              setError("Invalid username or password");
              return;
            }
            const info = jwtDecode<JwtPayload>(data.access);
            
            // Remember me functionality
            if (rememberMe) {
              localStorage.setItem("rememberedUsername", username);
            } else {
              localStorage.removeItem("rememberedUsername");
            }
            
            toast.success("Welcome back! Redirecting to dashboard...");

            router.push(`${info.role.toLowerCase()}/dashboard`);
          },
          onError: (err) => {
            const errorMessage = err.message || "Login failed. Please try again.";
            setError(errorMessage);
            toast.error(errorMessage);
          },
        }
      );
    } catch (err) {
      const errorMsg = "Something went wrong. Please try again.";
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  useEffect(() => {
    // Load remembered username
    const rememberedUsername = localStorage.getItem("rememberedUsername");
    if (rememberedUsername) {
      setUsername(rememberedUsername);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrating && accessToken) {
      try {
        const info = jwtDecode<JwtPayload>(accessToken);
        router.replace(`${info.role.toLowerCase()}/dashboard`);
      } catch (error) {
        toast.error("Session expired. Please login again.");
        useAuthStore.setState({ accessToken: null, refreshToken: null });
      }
    }
  }, [isHydrating, accessToken, router]);

  return (
    <div className="flex h-screen">
      {/* Left Side - Login Form */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center px-6 md:px-12 bg-background">
        <div className="w-full max-w-sm">
          {/* Logo/Header */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">𝐅𝐀</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Forge AMS</h1>
                <p className="text-xs text-muted-foreground">
                  Financial Excellence
                </p>
              </div>
            </div>
          </div>

          {/* Sign In Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Welcome</h2>
            <p className="text-muted-foreground text-sm">
              Sign in to your account to continue
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm animate-in fade-in slide-in-from-top-2 duration-300">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Username Field */}
            <div className="space-y-2">
              <label
                htmlFor="username"
                className="text-sm font-medium text-foreground"
              >
                Username
              </label>
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loginMutation.isPending}
                autoFocus
                autoComplete="username"
                className="h-11 bg-muted border-0 rounded-lg focus-visible:ring-2 focus-visible:ring-primary transition-all duration-200 shadow-sm hover:shadow-md"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-sm font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loginMutation.isPending}
                  autoComplete="current-password"
                  className="h-11 bg-muted border-0 rounded-lg focus-visible:ring-2 focus-visible:ring-primary pr-10 transition-all duration-200 shadow-sm hover:shadow-md"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                disabled={loginMutation.isPending}
              />
              <label
                htmlFor="remember"
                className="text-sm text-muted-foreground cursor-pointer select-none"
              >
                Remember my username
              </label>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              disabled={loginMutation.isPending || !username || !password}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg text-base transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            {/* Tips */}
            <div className="text-center text-xs text-muted-foreground mt-4">
              <p>Press Enter to sign in • Click eye icon to show password</p>
            </div>
          </form>

          {/* Demo Info - Hidden but accessible via browser console */}
        </div>
      </div>

      <div
        className="hidden md:flex w-1/2 items-center justify-center p-12 relative overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800"><defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:%235B9FDB;stop-opacity:1" /><stop offset="100%" style="stop-color:%231E40AF;stop-opacity:1" /></linearGradient><filter id="blur"><feGaussianBlur in="SourceGraphic" stdDeviation="3" /></filter></defs><rect width="1200" height="800" fill="url(%23grad)"/><circle cx="100" cy="100" r="150" fill="rgba(255,255,255,0.08)" filter="url(%23blur)"/><circle cx="1100" cy="700" r="180" fill="rgba(255,255,255,0.06)" filter="url(%23blur)"/><path d="M0,600 Q300,550 600,600 T1200,600 L1200,800 L0,800 Z" fill="rgba(255,255,255,0.1)"/><path d="M50,500 L150,450 L250,480 L350,420 L450,460" stroke="rgba(255,255,255,0.15)" strokeWidth="2" fill="none" strokeLinecap="round"/><rect x="100" y="250" width="200" height="250" fill="rgba(255,255,255,0.04)" rx="10"/><rect x="900" y="300" width="180" height="280" fill="rgba(255,255,255,0.03)" rx="8"/></svg>')`,
        }}
      >
        <div className="max-w-md text-center relative z-10">
          <div className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <svg
              className="w-20 h-20 mx-auto mb-6 drop-shadow-lg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
            >
              <path d="M12 2v20M2 12h20M7 7l10 10M17 7l-10 10" />
            </svg>
          </div>
          <h2 className="text-4xl font-bold text-white mb-6 drop-shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            Welcome Back!
          </h2>
          <p className="text-white/95 leading-relaxed text-base drop-shadow-md backdrop-blur-sm bg-white/10 p-8 rounded-2xl border border-white/20 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            Manage your accounts with ease. Secure, intuitive, and designed for
            financial professionals who value precision and control.
          </p>
        </div>
      </div>
    </div>
  );
}
