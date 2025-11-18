import {Metadata} from "next";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

import ClientSignup from './ClientSignup';
import LoginProvider from '../login/LoginProvider';

export const metadata: Metadata = {
  title: "signup",
  icons: {
    icon: "/images/favicon.ico",
  },
};

export default function Page() {
  return (
    <LoginProvider>
      <ClientSignup/>
    </LoginProvider>
  );
}

