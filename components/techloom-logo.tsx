import Image from "next/image";
import Link from "next/link";


export default function TechloomLogo({
    href = "/",
    className = "",
}: {
    href?: string;
    className?: string;
}) {
    return (
        <Link
            href={href}
            aria-label="Techloom"
            className={`
        relative block shrink-0
        h-8 w-28
        sm:h-10 sm:w-36
        lg:h-12 lg:w-44
        ${className}
      `}
        >
            <Image
                src="/white-logo.png"
                alt="Techloom"
                fill
                priority
                sizes="(max-width: 640px) 112px, (max-width: 1024px) 144px, 176px"
                className="object-contain object-left"
            />
        </Link>
    );
}