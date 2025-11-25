import { Metadata } from "next";
import { extractSubdomainFromHost } from "@/lib/utils/host";
import { headers } from "next/headers";
import ClientLayout from "./clientLayout";
import Providers from "./providers";
import AppLayoutWrapper from "./layoutWrapper";

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const host = headersList.get('host') || '';
  const subdomain = extractSubdomainFromHost(host);

  // subdomain이 있으면 subdomain을 title로, 없으면 기본값 사용
  const title = subdomain ? subdomain : "workspace";
  
  return {
    title,
    description: "Make project management easy",
    icons: {
      icon: "/images/favicon.ico",
    },
  };
}

const Layout = async ({ children }: { children: React.ReactNode}) => {
  return (
    <Providers>
      <AppLayoutWrapper>
        {children}
      </AppLayoutWrapper>
    </Providers>
  );
};

export default Layout;