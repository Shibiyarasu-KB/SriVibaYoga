
import { MailCheck } from "lucide-react";

export default function VerifyRequestPage() {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="flex justify-center">
          <MailCheck className="h-16 w-16 text-primary" />
        </div>
        <div>
          <h2 className="mt-6 text-center text-3xl font-headline font-bold tracking-tight text-foreground">
            Check your email
          </h2>
          <p className="mt-2 text-center text-lg text-muted-foreground">
            We've sent a sign-in link to your email address.
          </p>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Please check your inbox (and spam folder) and click the link to complete your login.
          </p>
        </div>
      </div>
    </div>
  );
}
