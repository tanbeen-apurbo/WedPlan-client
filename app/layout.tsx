import type { Metadata } from "next"
import { Fraunces, Manrope } from "next/font/google"

import "./globals.css"
import { SiteFooter } from "@/components/site/footer"
import { SiteNavbar } from "@/components/site/navbar"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { Toaster } from "sonner"

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
})

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "WedPlan — Find the people who make the day yours",
    template: "%s · WedPlan",
  },
  description:
    "Browse independent wedding photographers, venues, florists, caterers, stylists and designers. Send booking requests directly to the vendors you love.",
  keywords: [
    "wedding planning",
    "wedding vendors",
    "wedding services",
    "WedPlan",
    "bridal",
  ],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${manrope.variable}`}
    >
      <body className="min-h-screen">
        <ThemeProvider>
          <SiteNavbar />
          {children}
          <SiteFooter />
          <Toaster
            richColors
            closeButton
            position="top-center"
            toastOptions={{ duration: 4200 }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
