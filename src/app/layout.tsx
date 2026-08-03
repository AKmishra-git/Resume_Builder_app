import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Resume Builder — ATS-Ready Resumes",
  description: "Build ATS-optimized resumes tailored to your role and experience.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="font-body antialiased"
        style={
          {
            "--font-display": "Georgia, 'Iowan Old Style', 'Times New Roman', serif",
            "--font-body":
              "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            "--font-mono":
              "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
          } as React.CSSProperties
        }
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}