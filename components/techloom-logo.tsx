import Image from "next/image";
import Link from "next/link";

export function TechloomLogo({
    href = "/programming",
    className = "",
}: {
    href?: string;
    className?: string;
}) {
    return (
        <Link href={href} className={`relative block h-12 w-44 ${className}`}>
            <Image
                src="/white-logo.png"
                alt="Techloom"
                fill
                priority
                className="object-contain object-left"
            />
        </Link>
    );
}