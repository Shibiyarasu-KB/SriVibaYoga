"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ADMIN_EMAIL = "admin@admin.com";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user || user.email !== ADMIN_EMAIL) {
        router.push("/login");
      }
    }
  }, [user, loading, router]);

  if (loading || !user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading or redirecting...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-10rem)] py-12">
      <div className="container mx-auto px-4 md:px-6">
        <header className="mb-12">
          <h1 className="text-4xl font-bold font-headline tracking-tight sm:text-5xl">
            Admin Dashboard
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Manage your SrivibhaYoga content from here.
          </p>
        </header>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>User Count</CardTitle>
              <CardDescription>Total number of registered users.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold">42</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manage Events</CardTitle>
              <CardDescription>Update, add, or remove events.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Update Events</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manage Gallery</CardTitle>
              <CardDescription>Add or delete items from the gallery.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Update Gallery</Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Manage Classes</CardTitle>
              <CardDescription>Upload class links and thumbnails.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Update Classes</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
