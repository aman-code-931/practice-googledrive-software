"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Upload,
  LogOut,
  FileText,
  User,
  FolderOpen,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [files, setFiles] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [folders, setFolders] = useState<any[]>([]);
  const [folderName, setFolderName] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<number | null>(null);
  const [activeFolder, setActiveFolder] = useState<number | null>(null);
  const [editingFileId, setEditingFileId] = useState<number | null>(null);
  const [editedFileName, setEditedFileName] = useState("");
  const [recentFiles, setRecentFiles] = useState<any[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const fetchFiles = async (userId: number) => {
  try {
    const response = await fetch(
      `/api/files?userId=${userId}`
    );

    const data = await response.json();

    setFiles(data);
    setRecentFiles(data.slice(0, 5));
    setLoadingFiles(false);

  } catch (error) {
    console.log(error);
  }
};

const fetchFolders = async (userId: number) => {
  try {
    const response = await fetch(
      `/api/folder?userId=${userId}`
    );

    const data = await response.json();

    setFolders(data);

  } catch (error) {
    console.log(error);
  }
};

useEffect(() => {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) {
    router.push("/Signin");
    return;
  }

  const parsedUser = JSON.parse(storedUser);

setUser(parsedUser);

fetchFiles(parsedUser.id);
fetchFolders(parsedUser.id);

}, [router]);

const handleLogout = () => {
  localStorage.removeItem("user");

  toast.success("Logout successful");

  router.push("/Signin");
};

const handleDrop = async (
  e: React.DragEvent<HTMLDivElement>
) => {
  e.preventDefault();

  setDragActive(false);

  const droppedFiles = e.dataTransfer.files;

  if (!droppedFiles) return;

  setUploading(true);
  setUploadProgress(0);

  try {
    const totalFiles = droppedFiles.length;

    let completed = 0;

    for (const file of Array.from(droppedFiles)) {

      const formData = new FormData();

      formData.append("file", file);

      formData.append("userId", user.id);
        if (selectedFolder) {
          formData.append(
            "folderId",
            selectedFolder.toString()
          );
        }

      await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      completed++;

      const progress = Math.round(
        (completed / totalFiles) * 100
      );

      setUploadProgress(progress);
    }

    toast.success("✅ Files uploaded successfully", {
        style: {
          background: "#0f172a",
          color: "#fff",
          border: "1px solid #1e293b",
        },
      });

    fetchFiles(user.id);

  } catch (error) {
    console.log(error);

    toast.error("Upload failed");

  } finally {
    setTimeout(() => {
      setUploading(false);
      setUploadProgress(0);
    }, 800);
  }
};

const handleFileUpload = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const uploadedFiles = e.target.files;

  if (!uploadedFiles) return;

  setUploading(true);
  setUploadProgress(0);

  try {
    const totalFiles = uploadedFiles.length;

    let completed = 0;

    for (const file of Array.from(uploadedFiles)) {

      const formData = new FormData();

      formData.append("file", file);

      formData.append("userId", user.id);
      if (selectedFolder) {
          formData.append(
            "folderId",
            selectedFolder.toString()
          );
        }

      await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      completed++;

      const progress = Math.round(
        (completed / totalFiles) * 100
      );

      setUploadProgress(progress);
    }

    toast.success("Files uploaded successfully");

    fetchFiles(user.id);

  } catch (error) {
    console.log(error);

    toast.error("❌ Upload failed", {
        style: {
          background: "#0f172a",
          color: "#fff",
          border: "1px solid #7f1d1d",
        },
      });

  } finally {
    setTimeout(() => {
      setUploading(false);
      setUploadProgress(0);
    }, 800);
  }
};

const handleDelete = async (id: number) => {
  try {
    const response = await fetch(
      `/api/delete-file/${id}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();

    toast.success("🗑 File deleted successfully", {
        style: {
          background: "#0f172a",
          color: "#fff",
          border: "1px solid #1e293b",
        },
      });

    fetchFiles(user.id);

  } catch (error) {
    console.log(error);

    toast.error("Delete failed");
  }
};

const filteredFiles = files.filter((file) => {

  const matchesSearch =
    file.fileName
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesFolder =
    activeFolder === null
      ? true
      : file.folderId === activeFolder;

  return matchesSearch && matchesFolder;
});



const handleCreateFolder = async () => {
  if (!folderName.trim()) {
    toast.error("Folder name required");
    return;
  }

  try {
    setCreatingFolder(true);

    const response = await fetch("/api/folder", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: folderName,
        userId: user.id,
      }),
    });

    const data = await response.json();

    toast.success("📁 Folder created");

    setFolderName("");

    fetchFolders(user.id);

  } catch (error) {
    console.log(error);

    toast.error("Folder creation failed");

  } finally {
    setCreatingFolder(false);
  }
};

const handleRename = async (id: number) => {
  try {
    const response = await fetch(
      `/api/rename-file/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: editedFileName,
        }),
      }
    );

    const data = await response.json();

    toast.success("✏️ File renamed");

    setEditingFileId(null);

    fetchFiles(user.id);

  } catch (error) {
    console.log(error);

    toast.error("Rename failed");
  }
};





  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">

      {/* TOPBAR */}
      <header className="border-b border-slate-800 backdrop-blur-xl bg-slate-900/70 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* LEFT */}
          <div>
            <h1 className="text-2xl font-bold">
              Dashboard
            </h1>

            <p className="text-slate-400 text-sm mt-1">
              Manage your uploaded files
            </p>
          </div>

          {/* RIGHT */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 transition px-5 py-2 rounded-xl font-medium"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      {/* CONTENT */}
      <section className="max-w-7xl mx-auto px-6 py-10 grid lg:grid-cols-3 gap-8">

        {/* PROFILE CARD */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl h-fit shadow-2xl">

          <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-3xl font-bold mx-auto mb-5">
            {user?.name?.charAt(0)}
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold">
              {user?.name}
            </h2>

            <p className="text-slate-400 mt-2">
              {user?.email}
            </p>
          </div>

          <div className="mt-8 space-y-4">

            <div className="bg-slate-800/60 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <User className="text-blue-400" />
              </div>

              <div>
                <p className="text-sm text-slate-400">
                  Account Type
                </p>

                <h3 className="font-semibold">
                  Premium User
                </h3>
              </div>
            </div>

            <div className="bg-slate-800/60 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <FolderOpen className="text-green-400" />
              </div>

              <div>
                <p className="text-sm text-slate-400">
                  Uploaded Files
                </p>

                <h3 className="font-semibold">
                  {files.length}
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="lg:col-span-2 space-y-8">

        {/* CREATE FOLDER */}
<div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 shadow-2xl">

  <div className="flex flex-col md:flex-row gap-4">

    <input
      type="text"
      placeholder="Create new folder..."
      value={folderName}
      onChange={(e) => setFolderName(e.target.value)}
      className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-5 py-3 outline-none focus:border-blue-500"
    />

    <button
      onClick={handleCreateFolder}
      disabled={creatingFolder}
      className="bg-blue-600 hover:bg-blue-700 transition px-6 py-3 rounded-2xl font-semibold"
    >
      {creatingFolder
        ? "Creating..."
        : "Create Folder"}
    </button>
  </div>
</div>

{/* FOLDER FILTERS */}
<div className="flex items-center gap-4 mb-6 flex-wrap">

  <button
    onClick={() => setActiveFolder(null)}
    className={`
      px-5 py-2 rounded-2xl transition
      ${
        activeFolder === null
          ? "bg-blue-600"
          : "bg-slate-800 hover:bg-slate-700"
      }
    `}
  >
    All Files
  </button>

  {folders.map((folder) => (
    <button
      key={folder.id}
      onClick={() => {
        setActiveFolder(folder.id);

        setSelectedFolder(folder.id);
      }}
      className={`
        px-5 py-2 rounded-2xl transition
        ${
          activeFolder === folder.id
            ? "bg-blue-600"
            : "bg-slate-800 hover:bg-slate-700"
        }
      `}
    >
      📁 {folder.name}
    </button>
  ))}
</div>

{/* FOLDERS */}
<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

  {folders.map((folder) => (
    <div
  key={folder.id}
  onClick={() => {

    setSelectedFolder(folder.id);

    setActiveFolder(folder.id);
  }}
     
      className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 hover:border-blue-500 transition cursor-pointer"
    >

      <div className="flex items-center gap-4">

        <div className="w-16 h-16 rounded-2xl bg-yellow-500/20 flex items-center justify-center text-3xl">
          📁
        </div>

        <div>
          <h2 className="text-xl font-bold">
            {folder.name}
          </h2>

          <p className="text-slate-400 text-sm mt-1">
            Folder
          </p>
        </div>
      </div>
    </div>
  ))}
</div>




          {/* WELCOME */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-3xl p-8 shadow-2xl">
            <h2 className="text-4xl font-bold mb-3">
              Welcome Back, {user?.name} 👋
            </h2>

            <p className="text-blue-100 text-lg">
              Upload and manage your files easily.
            </p>
          </div>

          {/* RECENT UPLOADS */}
<div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-8 shadow-2xl">

  <div className="flex items-center justify-between mb-6">

    <h2 className="text-2xl font-bold">
      Recent Uploads
    </h2>

    <span className="text-slate-400 text-sm">
      Last 5 files
    </span>
  </div>

  {recentFiles.length === 0 ? (
    <p className="text-slate-400">
      No recent uploads
    </p>
  ) : (
    <div className="space-y-4">

      {recentFiles.map((file) => (
        <div
          key={file.id}
          className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4 flex items-center justify-between"
        >

          <div className="flex items-center gap-4">

            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
              📄
            </div>

            <div>
              <h3 className="font-semibold">
                {file.fileName}
              </h3>

              <p className="text-slate-400 text-sm">
                Recently uploaded
              </p>
            </div>
          </div>

          <a
            href={file.fileUrl}
            target="_blank"
            className="bg-blue-600 hover:bg-blue-700 transition px-4 py-2 rounded-xl text-sm"
          >
            Open
          </a>
        </div>
      ))}
    </div>
  )}
</div>

          {/* UPLOAD BOX */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={() => setDragActive(true)}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`
              border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300
              ${
                dragActive
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-slate-700 bg-slate-900/60"
              }
            `}
          >
            <div className="w-20 h-20 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-6">
              <Upload className="text-blue-400" size={40} />
            </div>

            <h2 className="text-2xl font-bold mb-3">
              Upload Your Files
            </h2>

            <p className="text-slate-400 mb-6">
              {dragActive
                  ? "Drop files here 🚀"
                  : "Drag and drop files here or browse from your computer."
                }
            </p>

            {uploading && (
                <div className="mb-8">

                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-blue-400">
                      Uploading...
                    </span>

                    <span className="text-white font-semibold">
                      {uploadProgress}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-blue-500 h-full transition-all duration-300"
                      style={{
                        width: `${uploadProgress}%`,
                      }}
                    />
                  </div>
                </div>
              )}

                      <select
                value={selectedFolder || ""}
                onChange={(e) =>
                  setSelectedFolder(
                    e.target.value
                      ? Number(e.target.value)
                      : null
                  )
                }
                className="w-full mb-6 bg-slate-800 border border-slate-700 rounded-2xl px-5 py-3 outline-none focus:border-blue-500"
              >

          <option value="">
            Upload to Root
          </option>

          {folders.map((folder) => (
            <option
              key={folder.id}
              value={folder.id}
            >
              {folder.name}
            </option>
          ))}
        </select>


            <label className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 transition px-6 py-3 rounded-2xl cursor-pointer font-semibold">
              <Upload size={20} />
              Choose Files

              <input
                type="file"
                multiple
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {/* FILES SECTION */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-8 shadow-2xl">

            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">
                Uploaded Files
              </h2>

              <span className="bg-slate-800 px-4 py-2 rounded-xl text-sm text-slate-300">
                {files.length} Files
              </span>
            </div>

            <input
                type="text"
                placeholder="Search files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full mb-6 bg-slate-800 border border-slate-700 rounded-2xl px-5 py-3 outline-none focus:border-blue-500"
              />

            {loadingFiles ? (

  <div className="space-y-4">

    {[1,2,3,4].map((item) => (
      <div
        key={item}
        className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 animate-pulse"
      >

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-4">

            <div className="w-14 h-14 rounded-2xl bg-slate-700" />

            <div className="space-y-3">

              <div className="w-48 h-4 bg-slate-700 rounded-full" />

              <div className="w-32 h-3 bg-slate-700 rounded-full" />
            </div>
          </div>

          <div className="w-24 h-10 bg-slate-700 rounded-xl" />
        </div>
      </div>
    ))}
  </div>

) : files.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-5">
                  <FileText size={40} className="text-slate-500" />
                </div>

                <h3 className="text-xl font-semibold mb-2">
                  No Files Uploaded
                </h3>

                <p className="text-slate-400">
                  Upload files to see them here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFiles.map((file) => (
                  <div
                    key={file.id}
                    className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex items-center justify-between hover:border-blue-500 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                        <FileText className="text-blue-400" />
                      </div>

                      <div>
                            {editingFileId === file.id ? (
                          <div className="flex gap-2">

                            <input
                              type="text"
                              value={editedFileName}
                              onChange={(e) =>
                                setEditedFileName(e.target.value)
                              }
                              className="bg-slate-700 border border-slate-600 rounded-xl px-3 py-2 outline-none"
                            />

                            <button
                              onClick={() =>
                                handleRename(file.id)
                              }
                              className="bg-green-600 hover:bg-green-700 transition px-3 py-2 rounded-xl text-sm"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <h3 className="font-semibold text-lg">
                            {file.fileName}
                          </h3>
                        )}

                        <p className="text-slate-400 text-sm">
                          Uploaded Successfully
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">

  <a
    href={file.fileUrl}
    target="_blank"
    className="bg-blue-600 hover:bg-blue-700 transition px-4 py-2 rounded-xl text-sm"
  >
    View
  </a>

  <button
    onClick={() => {
      navigator.clipboard.writeText(
        `${window.location.origin}/share/${file.shareId}`
      );

      toast.success("🔗 Share link copied", {
            style: {
              background: "#0f172a",
              color: "#fff",
              border: "1px solid #1e293b",
            },
          });
          
    }}
    className="bg-green-600 hover:bg-green-700 transition px-4 py-2 rounded-xl text-sm"
  >
    Share
  </button>

  <button
  onClick={() => {
    setEditingFileId(file.id);

    setEditedFileName(file.fileName);
  }}
  className="bg-yellow-600 hover:bg-yellow-700 transition px-4 py-2 rounded-xl text-sm"
>
  Rename
</button>

  <button
    onClick={() => handleDelete(file.id)}
    className="bg-red-600 hover:bg-red-700 transition px-4 py-2 rounded-xl text-sm"
  >
    Delete
  </button>

</div>

                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
