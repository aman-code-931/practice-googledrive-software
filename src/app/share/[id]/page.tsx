import { prisma } from "@/lib/prisma";

export default async function SharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const file = await prisma.file.findUnique({
    where: {
      shareId: id,
    },
  });

  if (!file) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white text-3xl">
        File Not Found
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-10">
      <div className="max-w-3xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center">

        <h1 className="text-4xl font-bold mb-6">
          Shared File
        </h1>

        <p className="text-slate-400 mb-10 text-lg">
          {file.fileName}
        </p>

        <a
          href={file.fileUrl}
          target="_blank"
          className="bg-blue-600 hover:bg-blue-700 transition px-8 py-4 rounded-2xl inline-block text-lg font-semibold"
        >
          Open File
        </a>
      </div>
    </main>
  );
}