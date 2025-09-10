import AuthForm from "@/components/auth/auth-form";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
        <Link href="/" className="flex items-center justify-center gap-2 mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-10 w-10 text-primary-foreground fill-primary"
          >
            <path d="M12 22C6.5 22 2 17.5 2 12S6.5 2 12 2s10 4.5 10 10-4.5 10-10 10Z" />
            <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            <path d="M19.5 19.5c-1.5-1.5-3-2-5-2s-3.5.5-5 2" />
            <path d="M4.5 19.5c1.5-1.5 3-2 5-2s3.5.5 5 2" />
          </svg>
          <span className="text-3xl font-bold font-headline text-foreground">SrivibhaYoga</span>
        </Link>
          <h2 className="mt-6 text-center text-3xl font-headline font-bold tracking-tight text-foreground">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Or start your journey with us today
          </p>
        </div>
        <AuthForm />
      </div>
    </div>
  );
}
