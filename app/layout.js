import { Inter } from "next/font/google";
import "./globals.css";
import ConvexClientProvider from "./ConvexClientProvider";
import { MessagesProvider } from "@/context/MessagesContext";
import { UserProvider } from "@/context/UserContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "AI Website Builder",
  description: "Build stunning websites with AI assistance",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ConvexClientProvider>
          <UserProvider>
            <MessagesProvider>
              {children}
            </MessagesProvider>
          </UserProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
