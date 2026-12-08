import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Science News | The latest news from all areas of science",
  description: "Science News features news articles, videos and more about the latest scientific advances. Independent, accurate nonprofit news since 1921.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
