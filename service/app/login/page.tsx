import {Metadata} from "next";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

import ClientLogin from './ClientLogin';
import LoginProvider from './LoginProvider';

export const metadata: Metadata = {
  title: "login",
  icons: {
    icon: "/images/favicon.ico",
  },
};

export default function Page() {
  return (
    <LoginProvider>
      <ClientLogin/>
    </LoginProvider>
  );
}