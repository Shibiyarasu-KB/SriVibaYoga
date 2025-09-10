"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-10rem)] py-12">
      <div className="container mx-auto px-4 md:px-6">
        <header className="mb-12">
          <h1 className="text-4xl font-bold font-headline tracking-tight sm:text-5xl">
            Welcome, {user.displayName || user.email?.split('@')[0]}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            This is your personal space to track your yoga journey.
          </p>
        </header>

        <div className="grid gap-8 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>My Registered Events</CardTitle>
              <CardDescription>
                Here are the upcoming events you've signed up for.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">You have no registered events.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>My Classes</CardTitle>
              <CardDescription>
                Track your upcoming and favorite classes here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">You have not joined any classes yet.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
