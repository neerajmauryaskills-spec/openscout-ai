
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpenScout AI",
  description:
    "AI-powered open-source repository discovery.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">

      <body>

        {children}

        <footer className="site-footer">

          <div className="footer-content">

            <div>
              <strong>
                ◈ OpenScout AI
              </strong>

              <p>
                AI-powered open-source
                repository discovery.
              </p>
            </div>

            <div className="creator">

              <span>
                Created by
              </span>

              <strong>
                Neeraj Maurya
              </strong>

              <a
                href="mailto:neerajmaurya20052005@gmail.com"
              >
                neerajmaurya20052005@gmail.com
              </a>

            </div>

          </div>

        </footer>

      </body>

    </html>
  );
}
