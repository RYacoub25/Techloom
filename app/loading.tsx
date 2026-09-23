import TechloomLoader from "@/components/techloom-loader";

export default function Loading() {
    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <div className="pointer-events-none fixed -left-40 top-20 h-96 w-96 rounded-full bg-[#7A5CFF]/10 blur-[150px]" />

            <div className="pointer-events-none fixed right-[-150px] top-60 h-96 w-96 rounded-full bg-[#00E5FF]/5 blur-[150px]" />

            <div className="relative flex min-h-screen items-center justify-center px-6">

                <TechloomLoader
                    message="Getting everything ready..."
                    fullScreen
                />

            </div>

        </main>
    );
}