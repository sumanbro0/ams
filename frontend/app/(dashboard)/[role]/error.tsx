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
  ArrowLeft,
  ServerOff,
  AlertTriangle,
} from "lucide-react";
import { getErrorInfo, isPermissionError } from "@/lib/error-handler";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const errorInfo = getErrorInfo(error);
  const isPermissionDenied = isPermissionError(error);

  useEffect(() => {
    // Log error for debugging
    if (process.env.NODE_ENV === "development") {
      console.error("Dashboard error:", error);
    }
  }, [error]);

  const getErrorConfig = () => {
    if (isPermissionDenied) {
      return {
        icon: ShieldAlert,
        title: "Access Denied",
        description: "You don't have permission to access this resource. If you believe this is an error, please contact your administrator for assistance.",
        statusCode: errorInfo.statusCode || 403,
        showRetry: false,
      };
    }

    switch (errorInfo.type) {
      case "NOT_FOUND":
        return {
          icon: FileQuestion,
          title: "Resource Not Found",
          description: "The requested resource or page could not be found. It may have been moved, deleted, or the URL may be incorrect.",
          statusCode: errorInfo.statusCode || 404,
          showRetry: true,
        };
      case "SERVER_ERROR":
        return {
          icon: ServerOff,
          title: "Server Error",
          description: "We encountered an issue while processing your request. Our team has been notified. Please try again in a few moments.",
          statusCode: errorInfo.statusCode || 500,
          showRetry: true,
        };
      default:
        return {
          icon: AlertTriangle,
          title: "An Error Occurred",
          description: errorInfo.message || "Something went wrong while loading this page. Please try again or contact support if the problem persists.",
          statusCode: errorInfo.statusCode,
          showRetry: true,
        };
    }
  };

  const config = getErrorConfig();
  const Icon = config.icon;

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center p-4">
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
              <p className="text-sm font-mono text-destructive break-words">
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
            {config.showRetry && (
              <Button
                onClick={reset}
                variant="outline"
                className="flex-1"
                size="lg"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            )}
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="flex-1"
              size="lg"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
            <Button asChild className="flex-1" size="lg">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

