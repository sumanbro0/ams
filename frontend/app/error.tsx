"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertCircle,
  Home,
  RefreshCw,
  ShieldAlert,
  FileQuestion,
  ServerOff,
  AlertTriangle,
} from "lucide-react";
import { getErrorInfo } from "@/lib/error-handler";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const errorInfo = getErrorInfo(error);

  useEffect(() => {
    // Log error for debugging
    if (process.env.NODE_ENV === "development") {
      console.error("Error boundary caught:", error);
    }
  }, [error]);

  const getErrorConfig = () => {
    switch (errorInfo.type) {
      case "FORBIDDEN":
        return {
          icon: ShieldAlert,
          title: "Access Denied",
          description:
            "You don't have permission to access this resource. Please contact your administrator if you believe this is an error.",
          statusCode: errorInfo.statusCode || 403,
        };
      case "NOT_FOUND":
        return {
          icon: FileQuestion,
          title: "Page Not Found",
          description:
            "The page or resource you're looking for doesn't exist or has been moved. Please check the URL and try again.",
          statusCode: errorInfo.statusCode || 404,
        };
      case "SERVER_ERROR":
        return {
          icon: ServerOff,
          title: "Server Error",
          description:
            "Our servers encountered an unexpected error. Our team has been notified and is working to resolve the issue. Please try again in a few moments.",
          statusCode: errorInfo.statusCode || 500,
        };
      default:
        return {
          icon: AlertTriangle,
          title: "Something Went Wrong",
          description:
            errorInfo.message ||
            "An unexpected error occurred. We're sorry for the inconvenience. Please try again or contact support if the problem persists.",
          statusCode: errorInfo.statusCode,
        };
    }
  };

  const config = getErrorConfig();
  const Icon = config.icon;

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-linear-to-br from-background via-background to-muted/20">
      <Card className="w-full max-w-lg shadow-lg border-2">
        <CardHeader className="text-center space-y-4 pb-6">
          <div className="flex justify-center">
            <div className="rounded-full bg-destructive/10 p-4">
              <Icon className="h-12 w-12 text-destructive" />
            </div>
          </div>
          {config.statusCode && (
            <div className="text-sm font-mono text-muted-foreground">
              Error {config.statusCode}
            </div>
          )}
          <CardTitle className="text-2xl font-semibold">
            {config.title}
          </CardTitle>
          <CardDescription className="text-base leading-relaxed">
            {config.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {process.env.NODE_ENV === "development" && (
            <div className="rounded-lg bg-muted/50 border p-4 space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Development Details
              </p>
              <p className="text-sm font-mono text-destructive wrap-break-words">
                {error.message}
              </p>
              {error.stack && (
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground transition-colors">
                    View Stack Trace
                  </summary>
                  <pre className="mt-2 max-h-48 overflow-auto text-xs bg-background p-3 rounded border">
                    {error.stack}
                  </pre>
                </details>
              )}
              {error.digest && (
                <p className="text-xs text-muted-foreground mt-2">
                  Error ID: <span className="font-mono">{error.digest}</span>
                </p>
              )}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={reset}
              variant="outline"
              className="flex-1"
              size="lg"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
            <Button asChild className="flex-1" size="lg">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Go Home
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
