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
  const [status, setStatus] = useState("Verifying...");

  useEffect(() => {
    const handleSignIn = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        let email = window.localStorage.getItem("emailForSignIn");
        if (!email) {
          // If email is not in storage, you can prompt the user for it.
          // This can happen if they open the link on a different device.
          email = window.prompt("Please provide your email for confirmation");
        }
        
        if (!email) {
          setStatus("Could not verify. Email not found.");
          toast({ title: "Sign-in failed", description: "Email address not provided.", variant: "destructive" });
          router.push("/login");
          return;
        }

        try {
          await signInWithEmailLink(auth, email, window.location.href);
          window.localStorage.removeItem("emailForSignIn");
          toast({ title: "Successfully signed in!" });
          router.push("/dashboard");
        } catch (error: any) {
          setStatus(`Verification failed: ${error.message}`);
          toast({
            title: "Sign-in failed",
            description: error.message,
            variant: "destructive",
          });
          router.push("/login");
        }
      } else {
        setStatus("Invalid sign-in link.");
        toast({
          title: "Invalid Link",
          description: "The sign-in link is invalid or has expired.",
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
