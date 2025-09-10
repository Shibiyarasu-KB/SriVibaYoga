
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export default function ConfirmPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [status, setStatus] = useState("Verifying your sign-in link...");

  useEffect(() => {
    const handleSignIn = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        let email = window.localStorage.getItem("emailForSignIn");
        if (!email) {
          email = window.prompt("Please provide your email for confirmation");
        }
        
        if (!email) {
          setStatus("Could not complete sign-in. Your email was not found in this browser session.");
          toast({ title: "Sign-in failed", description: "Email address not provided.", variant: "destructive" });
          router.push("/login");
          return;
        }

        try {
          setStatus("Signing you in...");
          await signInWithEmailLink(auth, email, window.location.href);
          window.localStorage.removeItem("emailForSignIn");
          toast({ title: "Successfully signed in!" });
          router.push("/dashboard");
        } catch (error: any) {
          let description = "An unexpected error occurred. Please try again.";
          if (error.code === 'auth/invalid-action-code') {
            description = "This sign-in link is invalid or has expired. Please request a new one by trying to sign in again.";
          } else if (error.message) {
            description = error.message;
          }
          setStatus(`Verification failed: ${description}`);
          toast({
            title: "Sign-in failed",
            description: description,
            variant: "destructive",
          });
          router.push("/login");
        }
      } else {
        setStatus("This does not appear to be a valid sign-in link.");
        toast({
          title: "Invalid Link",
          description: "The sign-in link is invalid. Please try logging in again.",
          variant: "destructive",
        });
        router.push("/login");
      }
    };

    handleSignIn();
  }, [router, toast, searchParams]);

  return (
    <div className="min-h-[calc(100vh-10rem)] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
      <p className="text-lg text-muted-foreground">{status}</p>
    </div>
  );
}
