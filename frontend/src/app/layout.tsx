import type { Metadata } from "next"; import "./globals.css"; import { AuthProvider } from "@/context/AuthContext";
export const metadata: Metadata = { title: "Campus Sentinel — Lab Security Operations", description: "On-premises lab management and security platform for university computer labs." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('cs_theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){}` }} /></head><body><AuthProvider>{children}</AuthProvider></body></html>;
}
