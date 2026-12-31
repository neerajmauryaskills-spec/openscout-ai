import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { Shell } from "./shell";
import { origin, brand } from "./site";
export const metadata = {
  metadataBase: new URL(origin),
  applicationName: brand,
  icons: {
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.className}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
