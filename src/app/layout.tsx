import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LayoutDashboard, Clock, CreditCard, Upload, Settings } from "lucide-react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dough",
  description: "Personal finance tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-900 text-white shadow-lg flex flex-col">
          <div className="p-6 border-b border-gray-800">
            <h1 className="text-2xl font-bold">Dough</h1>
            <p className="text-xs text-gray-400 mt-1">Finance Tracker</p>
          </div>

          <nav className="flex-1 p-6 space-y-2">
            <a
              href="/dashboard"
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition text-gray-300 hover:text-white"
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Dashboard</span>
            </a>
            <a
              href="/pending"
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition text-gray-300 hover:text-white"
            >
              <Clock className="h-5 w-5" />
              <span>Pending</span>
            </a>
            <a
              href="/transactions"
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition text-gray-300 hover:text-white"
            >
              <CreditCard className="h-5 w-5" />
              <span>Transactions</span>
            </a>
            <a
              href="/upload"
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition text-gray-300 hover:text-white"
            >
              <Upload className="h-5 w-5" />
              <span>Import</span>
            </a>
            <a
              href="/categories"
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition text-gray-300 hover:text-white"
            >
              <Settings className="h-5 w-5" />
              <span>Categories</span>
            </a>
          </nav>

          <div className="p-6 border-t border-gray-800 text-xs text-gray-400">
            <p>© 2026 Dough</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-full">
          {children}
        </main>
      </body>
    </html>
  );
}
