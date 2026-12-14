import { useRef, useState } from "react";
import { FileTextIcon, Loader2Icon, RefreshCwIcon, Trash2Icon, UploadIcon } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "../ui/Button";

export default function ResumeUploader({
  resume,
  maxSizeMb = 5,
  isUploading,
  isDeleting,
  onUpload,
  onDelete,
}) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleSelectedFile = (file) => {
    if (!file) return;
    const isPdfMime = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdfMime) {
      toast.error("Only PDF files are accepted.");
      return;
    }
    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      toast.error(`PDF exceeds maximum size of ${maxSizeMb} MB.`);
      return;
    }
    onUpload(file);
  };

  return (
    <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#EAE9E3]">Resume Upload (PDF)</h2>
          <p className="text-xs text-[#A09E95] mt-0.5">
            Extracted securely on the backend to ground every interview question in your real work.
          </p>
        </div>

        {resume && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <RefreshCwIcon className="w-3.5 h-3.5" />
              Replace PDF
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isDeleting || isUploading}
              onClick={onDelete}
            >
              <Trash2Icon className="w-3.5 h-3.5" />
              Delete
            </Button>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          handleSelectedFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleSelectedFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`rounded-xl border border-dashed p-6 text-center transition-colors cursor-pointer ${
          dragOver
            ? "border-[#9A87E8] bg-[#9A87E8]/10"
            : "border-[#302F29] bg-[#151512] hover:border-[#424038]"
        }`}
      >
        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-xs text-[#EAE9E3]">
            <Loader2Icon className="w-6 h-6 animate-spin text-[#9A87E8]" />
            <span>Extracting and analyzing your resume with Gemini...</span>
          </div>
        ) : resume ? (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-xs">
            <FileTextIcon className="w-5 h-5 text-[#49B58A] shrink-0" />
            <div className="text-left">
              <p className="font-medium text-[#EAE9E3]">{resume.fileName}</p>
              <p className="text-[#77766F]">
                {Math.max(1, Math.round((resume.fileSizeBytes || 0) / 1024))} KB · Analyzed{" "}
                {resume.analyzedAt ? new Date(resume.analyzedAt).toLocaleDateString() : ""} · Click
                to replace
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#22221E] border border-[#302F29] flex items-center justify-center mx-auto text-[#9A87E8]">
              <UploadIcon className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-[#EAE9E3]">
              Drop your PDF resume here or click to browse
            </p>
            <p className="text-xs text-[#77766F]">
              PDF only · Maximum {maxSizeMb} MB · Uploading a new resume never resets free trials
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
