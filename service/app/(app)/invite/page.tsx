import { Metadata } from "next";
import ClientInvitePage from './ClientInvitePage';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: "초대",
  icons: {
    icon: "/images/favicon.ico",
  },
};

export default function InvitePage() {
  return <ClientInvitePage />;
}

