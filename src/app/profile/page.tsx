"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { LogOut } from "lucide-react";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { authApi, userApi } from "@/lib/api-client";

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  mobile: z
    .string()
    .min(10, "Mobile number must be 10 digits")
    .max(10, "Mobile number must be 10 digits")
    .regex(/^\d+$/, "Digits only"),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [loadError, setLoadError] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema) });

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await authApi.me();
        if (!cancelled && res.success && res.data?.user) {
          reset({
            name: res.data.user.name,
            email: res.data.user.email,
            mobile: res.data.user.mobile || "",
          });
        } else if (!cancelled) {
          setLoadError(true);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reset]);

  async function onSubmit(values: ProfileValues) {
    setSaving(true);
    try {
      const res = await userApi.updateProfile(values);
      if (!res.success) {
        toast.error(res.message || "Couldn't update your profile");
        return;
      }
      toast.success(res.message || "Profile updated");
    } catch {
      toast.error("Couldn't reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await authApi.logout();
    toast.success("Logged out successfully");
    router.push("/auth/login");
  }

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />

      <main className="mx-auto max-w-xl px-6 py-10">
        <span className="font-mono text-xs uppercase tracking-widest text-muted">
          Account
        </span>
        <h1 className="mt-1 font-display text-3xl text-ink">Profile</h1>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Your details</CardTitle>
            <CardDescription>
              {loadError
                ? "Couldn't load your saved profile yet — you can still fill this in manually."
                : "Keep your contact information up to date."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 animate-pulse rounded-md bg-line/40" />
                ))}
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" error={!!errors.name} {...register("name")} />
                  {errors.name && (
                    <p className="text-xs text-danger">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    error={!!errors.email}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-danger">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="mobile">Mobile number</Label>
                  <Input id="mobile" error={!!errors.mobile} {...register("mobile")} />
                  {errors.mobile && (
                    <p className="text-xs text-danger">{errors.mobile.message}</p>
                  )}
                </div>

                <Button type="submit" loading={saving}>
                  Save changes
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="mt-4">
          <CardContent className="flex items-center justify-between py-5">
            <div>
              <p className="text-sm font-medium text-ink">Log out</p>
              <p className="text-xs text-muted">End your current session</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}