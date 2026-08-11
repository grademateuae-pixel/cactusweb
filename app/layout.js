import "./globals.css";

export const metadata = {
  title: "30 Days — A Quiet Countdown",
  description: "A focused thirty-day reverse countdown.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080808",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
