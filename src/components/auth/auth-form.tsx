
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  GoogleAuthProvider,
  signInWithPopup,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  ConfirmationResult,
} from "firebase/auth";
import { auth, actionCodeSettings } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "../ui/calendar";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().optional(),
});

const signupSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/, { message: "Please enter a valid phone number including country code (e.g., +15551234567)." }),
  otp: z.string().optional(),
  birthdate: z.date({ required_error: "A date of birth is required." }),
  organization: z.string().optional(),
});

type LoginData = z.infer<typeof loginSchema>;
type SignupData = z.infer<typeof signupSchema>;

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: ConfirmationResult;
  }
}

export default function AuthForm() {
  const [activeTab, setActiveTab] = useState("login");
  const [isPasswordless, setIsPasswordless] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const loginForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: "", phone: "" },
  });

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
        'callback': () => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
        }
      });
    }
  }

  useEffect(() => {
    if (activeTab === 'signup' && !otpSent) {
      setupRecaptcha();
    }
  }, [activeTab, otpSent]);

  const onLogin = async (data: LoginData) => {
    setIsLoading(true);
    if (isPasswordless) {
      try {
        await sendSignInLinkToEmail(auth, data.email, actionCodeSettings);
        window.localStorage.setItem('emailForSignIn', data.email);
        toast({ title: "Check your email", description: "A sign-in link has been sent to your email address." });
        router.push("/login/verify");
      } catch (error: any) {
        toast({
          title: "Failed to send link",
          description: error.message,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    } else {
      if (!data.password) {
        loginForm.setError("password", { type: "manual", message: "Password is required." });
        setIsLoading(false);
        return;
      }
      try {
        await signInWithEmailAndPassword(auth, data.email, data.password);
        toast({ title: "Login successful!" });
        const destination = data.email === "admin@admin.com" ? "/admin" : "/dashboard";
        router.push(destination);
      } catch (error: any) {
        toast({
          title: "Login failed",
          description: error.message,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSendOtp = async () => {
    const phoneField = signupForm.getValues("phone");
    const isPhoneValid = await signupForm.trigger("phone");

    if (!isPhoneValid) {
      return;
    }
    
    setIsLoading(true);
    
    try {
        const appVerifier = window.recaptchaVerifier!;
        const confirmationResult = await signInWithPhoneNumber(auth, phoneField, appVerifier);
        window.confirmationResult = confirmationResult;
        setOtpSent(true);
        toast({ title: "OTP Sent", description: "An OTP has been sent to your phone number." });
    } catch (error: any) {
        // Reset reCAPTCHA on error
        window.recaptchaVerifier?.render().then((widgetId) => {
          // @ts-ignore
          if (window.grecaptcha) {
            window.grecaptcha.reset(widgetId);
          }
        });
        toast({
            title: "Failed to send OTP",
            description: `Error: ${error.message}. Please check the phone number or your Firebase console settings. This feature requires the Phone Sign-In provider to be enabled.`,
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };

  const onSignup = async (data: SignupData) => {
    setIsLoading(true);
    if (!data.otp) {
        signupForm.setError("otp", { message: "Please enter the OTP." });
        setIsLoading(false);
        return;
    }

    try {
        const result = await window.confirmationResult?.confirm(data.otp);
        if (result?.user) {
            // Here you would typically also save the extra user data (birthdate, organization, email) to Firestore.
            toast({ title: "Account created successfully!" });
            router.push("/dashboard");
        } else {
            throw new Error("Could not verify OTP.");
        }
    } catch (error: any) {
        toast({
            title: "Sign up failed",
            description: error.message,
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Signed in with Google successfully!" });
      router.push("/dashboard");
    } catch (error: any) {
       toast({
        title: "Google Sign-In failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <div id="recaptcha-container"></div>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Login</TabsTrigger>
        <TabsTrigger value="signup">Sign Up</TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <Form {...loginForm}>
          <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-6 pt-6">
            <FormField
              control={loginForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {!isPasswordless && (
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isPasswordless ? "Send Sign-in Link" : "Sign In"}
            </Button>
            <Button
              type="button"
              variant="link"
              className="w-full"
              onClick={() => setIsPasswordless(!isPasswordless)}
            >
              {isPasswordless ? "Sign in with password instead" : "Sign in with a link (no password)"}
            </Button>
          </form>
        </Form>
      </TabsContent>
      <TabsContent value="signup">
        <Form {...signupForm}>
          <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-6 pt-6">
            <FormField
              control={signupForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" {...field} disabled={otpSent} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={signupForm.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <div className="flex gap-2">
                      <Input placeholder="+15551234567" {...field} disabled={otpSent} />
                      <Button type="button" onClick={handleSendOtp} disabled={isLoading || otpSent}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send OTP"}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {otpSent && (
              <FormField
                control={signupForm.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>OTP</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter the 6-digit code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={signupForm.control}
              name="birthdate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date of birth</FormLabel>
                   <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        captionLayout="dropdown-nav"
                        fromYear={1920}
                        toYear={new Date().getFullYear()}
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading || !otpSent}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Account
            </Button>
          </form>
        </Form>
      </TabsContent>
       <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.5 173.5 64.2L337.7 139.6C316.4 118.3 282.7 102 248 102c-73.4 0-134.3 61.5-134.3 137s60.9 137 134.3 137c76.1 0 124.2-54.5 129.2-120.5H248.8v-77h239.2c4.4 24.9 6.6 50.1 6.6 75.8z"></path></svg>
            }
          Google
        </Button>
    </Tabs>
  );
}
