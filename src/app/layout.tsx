import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { Shell } from "./shell";
const title = "OpenScout AI";
const description =
  "Discover public GitHub projects, evaluate repository evidence and compare open-source tools.";
export const metadata = {
  title: { default: title, template: "%s · OpenScout AI" },
  description,
  openGraph: { title, description, type: "website" },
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
