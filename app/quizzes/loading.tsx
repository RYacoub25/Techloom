import TechloomLoader from "@/components/techloom-loader";


export default function QuizzesLoading() {
    return (
        <main className="min-h-screen bg-[#050914]">

            <TechloomLoader
                message="Loading quizzes..."
                fullScreen
            />

        </main>
    );
}