
"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  GoogleAuthProvider,
  signInWithPopup,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  createUserWithEmailAndPassword,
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
import { Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const loginSchema = z.object({
  email: z.string().optional(),
  phone: z.string().optional(),
  password: z.string().optional(),
  otp: z.string().optional(),
});

const signupSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  phone: z.string().optional(),
  birthDay: z.string().min(1, { message: "Day is required." }),
  birthMonth: z.string().min(1, { message: "Month is required." }),
  birthYear: z.string().min(1, { message: "Year is required." }),
});

type LoginData = z.infer<typeof loginSchema>;
type SignupData = z.infer<typeof signupSchema>;

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: any;
  }
}

export default function AuthForm() {
  const [activeTab, setActiveTab] = useState("login");
  const [loginMethod, setLoginMethod] = useState("password");
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const recaptchaContainer = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { toast } = useToast();

  const loginForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", phone: "", otp: "" },
  });

  const signupForm = useForm<SignupData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: "", password: "", phone: "" },
  });

  useEffect(() => {
    if (loginMethod === "phone" && !window.recaptchaVerifier && recaptchaContainer.current) {
      const verifier = new RecaptchaVerifier(auth, recaptchaContainer.current, {
        size: "invisible",
      });
      window.recaptchaVerifier = verifier;
    }
  }, [loginMethod]);

  const onLogin = async (data: LoginData) => {
    setIsLoading(true);
    switch (loginMethod) {
      case "password":
        await handlePasswordLogin(data);
        break;
      case "link":
        await handleEmailLinkLogin(data);
        break;
      case "phone":
        await handlePhoneOtpLogin(data);
        break;
    }
    setIsLoading(false);
  };
  
  const handlePasswordLogin = async (data: LoginData) => {
    if (!data.email || !data.password) {
      toast({ title: "Email and password are required.", variant: "destructive" });
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({ title: "Login successful!" });
      const destination = data.email === "admin@admin.com" ? "/admin" : "/dashboard";
      router.push(destination);
    } catch (error: any) {
      toast({ title: "Login failed", description: error.message, variant: "destructive" });
    }
  };
  
  const handleEmailLinkLogin = async (data: LoginData) => {
    if (!data.email) {
      toast({ title: "Email is required.", variant: "destructive" });
      return;
    }
    try {
      await sendSignInLinkToEmail(auth, data.email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', data.email);
      router.push("/login/verify");
    } catch (error: any) {
      toast({ title: "Failed to send link", description: error.message, variant: "destructive" });
    }
  };

  const handlePhoneOtpLogin = async (data: LoginData) => {
     if (!data.phone) {
      toast({ title: "Phone number is required.", variant: "destructive" });
      return;
    }
    if (!otpSent) { // Send OTP
      try {
        const appVerifier = window.recaptchaVerifier!;
        const confirmationResult = await signInWithPhoneNumber(auth, data.phone, appVerifier);
        window.confirmationResult = confirmationResult;
        setOtpSent(true);
        toast({ title: "OTP Sent!", description: "Check your phone for the verification code." });
      } catch (error: any) {
        toast({ title: "Failed to send OTP", description: `Error: ${error.message}. Ensure your Firebase project is on a paid plan.`, variant: "destructive" });
      }
    } else { // Verify OTP
      if (!data.otp) {
        toast({ title: "OTP is required.", variant: "destructive" });
        return;
      }
      try {
        await window.confirmationResult.confirm(data.otp);
        toast({ title: "Sign in successful!" });
        router.push("/dashboard");
      } catch (error: any) {
        toast({ title: "OTP Verification Failed", description: error.message, variant: "destructive" });
        setOtpSent(false); // Allow resend
      }
    }
  };

  const onSignup = async (data: SignupData) => {
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      // NOTE: You would typically save extra user data (phone, birthdate) to Firestore here.
      
      // Send verification email
      await sendSignInLinkToEmail(auth, data.email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', data.email);
      
      toast({ title: "Account created!", description: "A verification link has been sent to your email." });
      router.push("/login/verify");

    } catch (error: any) {
      toast({ title: "Sign up failed", description: `Error: ${error.message}.`, variant: "destructive" });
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
      toast({ title: "Google Sign-In failed", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
  const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, name: new Date(0, i).toLocaleString('default', { month: 'long' }) }));
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <Card className="w-full">
      <div ref={recaptchaContainer}></div>
      <CardHeader>
        <CardTitle>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab}>
          <TabsContent value="login">
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-6">
                <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-1">
                    <Button type="button" variant={loginMethod === 'password' ? 'default' : 'ghost'} onClick={() => setLoginMethod('password')} className="h-8 text-xs">Password</Button>
                    <Button type="button" variant={loginMethod === 'link' ? 'default' : 'ghost'} onClick={() => setLoginMethod('link')} className="h-8 text-xs">Email Link</Button>
                    <Button type="button" variant={loginMethod === 'phone' ? 'default' : 'ghost'} onClick={() => setLoginMethod('phone')} className="h-8 text-xs">Phone OTP</Button>
                </div>

                {loginMethod === 'password' && (
                  <>
                    <FormField control={loginForm.control} name="email" render={({ field }) => ( <FormItem> <FormLabel>Email address</FormLabel> <FormControl> <Input placeholder="you@example.com" {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                    <FormField control={loginForm.control} name="password" render={({ field }) => ( <FormItem> <FormLabel>Password</FormLabel> <FormControl> <Input type="password" placeholder="••••••••" {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                  </>
                )}
                {loginMethod === 'link' && (
                  <FormField control={loginForm.control} name="email" render={({ field }) => ( <FormItem> <FormLabel>Email address</FormLabel> <FormControl> <Input placeholder="you@example.com" {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                )}
                 {loginMethod === 'phone' && (
                  <>
                    <FormField control={loginForm.control} name="phone" render={({ field }) => ( <FormItem> <FormLabel>Phone Number</FormLabel> <FormControl> <Input placeholder="+15551234567" {...field} disabled={otpSent}/> </FormControl> <FormMessage /> </FormItem> )} />
                    {otpSent && <FormField control={loginForm.control} name="otp" render={({ field }) => ( <FormItem> <FormLabel>OTP</FormLabel> <FormControl> <Input placeholder="123456" {...field} /> </FormControl> <FormMessage /> </FormItem> )} />}
                  </>
                )}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {loginMethod === 'password' ? 'Sign In' : loginMethod === 'link' ? 'Send Sign-in Link' : otpSent ? 'Verify OTP' : 'Send OTP'}
                </Button>
                {otpSent && <Button type="button" variant="link" onClick={() => setOtpSent(false)} disabled={isLoading}>Resend OTP</Button>}
              </form>
            </Form>
          </TabsContent>
          <TabsContent value="signup">
            <Form {...signupForm}>
              <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-6">
                <FormField control={signupForm.control} name="email" render={({ field }) => ( <FormItem> <FormLabel>Email address</FormLabel> <FormControl> <Input placeholder="you@example.com" {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={signupForm.control} name="password" render={({ field }) => ( <FormItem> <FormLabel>Password</FormLabel> <FormControl> <Input type="password" placeholder="••••••••" {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                <FormField control={signupForm.control} name="phone" render={({ field }) => ( <FormItem> <FormLabel>Phone Number (Optional)</FormLabel> <FormControl> <Input placeholder="+15551234567" {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                
                <FormItem>
                  <FormLabel>Date of birth</FormLabel>
                  <div className="grid grid-cols-3 gap-2">
                     <FormField control={signupForm.control} name="birthMonth" render={({ field }) => ( <FormItem> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl> <SelectTrigger> <SelectValue placeholder="Month" /> </SelectTrigger> </FormControl> <SelectContent> {months.map(m => <SelectItem key={m.value} value={String(m.value)}>{m.name}</SelectItem>)} </SelectContent> </Select> <FormMessage /> </FormItem> )} />
                     <FormField control={signupForm.control} name="birthDay" render={({ field }) => ( <FormItem> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl> <SelectTrigger> <SelectValue placeholder="Day" /> </SelectTrigger> </FormControl> <SelectContent> {days.map(d => <SelectItem key={d} value={String(d)}>{d}</SelectItem>)} </SelectContent> </Select> <FormMessage /> </FormItem> )} />
                     <FormField control={signupForm.control} name="birthYear" render={({ field }) => ( <FormItem> <Select onValueChange={field.onChange} defaultValue={field.value}> <FormControl> <SelectTrigger> <SelectValue placeholder="Year" /> </SelectTrigger> </FormControl> <SelectContent> {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)} </SelectContent> </Select> <FormMessage /> </FormItem> )} />
                  </div>
                </FormItem>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"> <span className="w-full border-t" /> </div>
          <div className="relative flex justify-center text-xs uppercase"> <span className="bg-background px-2 text-muted-foreground"> Or continue with </span> </div>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.5 173.5 64.2L337.7 139.6C316.4 118.3 282.7 102 248 102c-73.4 0-134.3 61.5-134.3 137s60.9 137 134.3 137c76.1 0 124.2-54.5 129.2-120.5H248.8v-77h239.2c4.4 24.9 6.6 50.1 6.6 75.8z"></path></svg>}
          Google
        </Button>
      </CardContent>
    </Card>
  );
}
