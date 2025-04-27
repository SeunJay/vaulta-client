import Image from "next/image";
import authBackgroundImage from "../../public/images/auth-bg-2.svg";
import vaultaLogo from "../../public/images/vaulta-logo.png";
import AuthBackgroundSlider from "@/components/auth/AuthBackgroundSlider";

export default function PasswordLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const currentYear = new Date().getFullYear();

    return <div className="">{children}</div>;
}
