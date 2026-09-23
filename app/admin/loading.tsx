import TechloomLoader from "@/components/techloom-loader";

export default function AdminLoading() {
    return (
        <div className="mx-auto max-w-7xl px-6 py-16">

            <TechloomLoader
                message="Loading dashboard..."
                fullScreen
            />

        </div>
    );
}