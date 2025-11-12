import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Secure File Server',
  description: 'Manage secure file storage with ease.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
