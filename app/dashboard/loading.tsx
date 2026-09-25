import TechloomLoader from "@/components/techloom-loader";


export default function DashboardLoading() {
    return (
        <main className="min-h-screen bg-[#050914] text-white">

            <div className="mx-auto max-w-7xl px-6 py-16">

                <TechloomLoader
                    message="Loading your dashboard..."
                    fullScreen
                />

            </div>

        </main>
    );
}