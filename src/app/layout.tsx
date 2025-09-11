import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "UPSC Preliminary Test Portal",
  description: "AI-powered UPSC Preliminary examination practice portal with Gemini-generated questions",
  keywords: "UPSC, IAS, Preliminary, Test, Practice, Questions, AI, Gemini",
  authors: [{ name: "UPSC Test Portal" }],
  openGraph: {
    title: "UPSC Preliminary Test Portal",
    description: "Practice UPSC Preliminary exam with AI-generated questions",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
          <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-lg">U</span>
                    </div>
                    <div>
                      <h1 className="text-xl font-bold gradient-text">
                        UPSC Test Portal
                      </h1>
                      <p className="text-xs text-gray-500">AI-Powered Practice</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <nav className="hidden md:flex space-x-6">
                    <a 
                      href="/" 
                      className="text-gray-600 hover:text-blue-600 transition-colors font-medium"
                    >
                      Dashboard
                    </a>
                    <a 
                      href="/test" 
                      className="text-gray-600 hover:text-blue-600 transition-colors font-medium"
                    >
                      Take Test
                    </a>
                    <a 
                      href="/results" 
                      className="text-gray-600 hover:text-blue-600 transition-colors font-medium"
                    >
                      Results
                    </a>
                  </nav>
                  
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">A</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </nav>
          
          <main className="flex-1">
            {children}
          </main>
          
          <footer className="bg-white border-t border-gray-200 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="text-center">
                <p className="text-gray-600 mb-2">
                  UPSC Preliminary Test Portal - Powered by AI
                </p>
                <p className="text-sm text-gray-500">
                  Practice makes perfect. Good luck with your UPSC preparation! 🇮🇳
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}