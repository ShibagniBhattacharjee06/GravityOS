import React from 'react';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';

export const metadata = {
  title: 'GravityOS | AI-Powered Artificial Gravity Mission Design Platform',
  description: 'Commercial space engineering platform for designing, simulating, optimizing, and validating artificial gravity space habitats.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className="dark">
        <body className="bg-[#090a0f] text-slate-100 antialiased selection:bg-blue-600 selection:text-white font-sans">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
