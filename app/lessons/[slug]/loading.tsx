import TechloomLoader from "@/components/techloom-loader";

export default function LessonLoading() {
    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <div className="mx-auto max-w-6xl px-6 py-16">

                <TechloomLoader
                    message="Opening your lesson..."
                    fullScreen
                />

            </div>

        </main>
    );
}