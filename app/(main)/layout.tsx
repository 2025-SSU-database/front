import { extractSubdomainFromHost } from "@/lib/utils/host";
import { headers } from "next/headers";
import ClientLayout from "./clientLayout";

const Layout = async ({ children }: { children: React.ReactNode}) => {
  const headersList = await headers()
  const host = headersList.get('host') || ''
  const subdomain = extractSubdomainFromHost(host)

  return (
    <ClientLayout orgID={subdomain}>
      {children}
    </ClientLayout>
  )
}

export default Layout