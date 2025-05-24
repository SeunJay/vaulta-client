export default function KybLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <div className="w-full border">{children}</div>;
}
