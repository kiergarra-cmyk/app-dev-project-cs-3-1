import "./globals.css";
import { AuthProvider } from "@/lib/auth";

export const metadata = {
  title: "Barangay Logging System",
  description: "Visitor and official logging system for the Barangay Hall",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
