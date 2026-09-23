import TechloomLoader from "@/components/techloom-loader";

export default function NotificationsLoading() {
    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <div className="mx-auto max-w-4xl px-6 py-16">

                <TechloomLoader
                    message="Loading notifications..."
                    fullScreen
                />

            </div>

        </main>
    );
}