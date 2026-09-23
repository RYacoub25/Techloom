export default function TechloomLoader({
    message = "Loading...",
    fullScreen = false,
}: {
    message?: string;
    fullScreen?: boolean;
}) {
    return (
        <div
            className={
                fullScreen
                    ? "flex min-h-[70vh] items-center justify-center"
                    : "flex min-h-[300px] items-center justify-center"
            }
        >
            <div className="flex flex-col items-center text-center">

                {/* Animated logo shape */}

                <div className="relative h-20 w-20">

                    <div className="absolute inset-0 animate-ping rounded-full bg-[#7A5CFF]/15" />

                    <div className="absolute inset-2 animate-pulse rounded-full bg-gradient-to-br from-[#C6FF00] via-[#00E5FF] to-[#7A5CFF] opacity-20 blur-xl" />

                    <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 bg-[#0b1020]">

                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-[#C6FF00] border-r-[#00E5FF]" />

                    </div>

                </div>


                <p className="mt-6 text-sm font-medium text-white/60">
                    {message}
                </p>


                <div className="mt-3 flex gap-1.5">

                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#C6FF00] [animation-delay:-0.3s]" />

                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#00E5FF] [animation-delay:-0.15s]" />

                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#7A5CFF]" />

                </div>

            </div>
        </div>
    );
}