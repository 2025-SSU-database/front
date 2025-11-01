import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zenior",
  description: "Make project management easy",
  icons: {
    icon: "/images/favicon.ico",
  },
};


const Layout = async ({ children }: { children: React.ReactNode}) => {
  return (
    <div>
      {children}
    </div>
  )
}

export default Layout