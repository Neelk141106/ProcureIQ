import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

function PdfDropzone({ onFilesSelected, maxSizeMb = 25 }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (event.dataTransfer?.files?.length) {
      onFilesSelected(Array.from(event.dataTransfer.files));
    }
  };

  const handleInputChange = (event) => {
    if (event.target.files?.length) {
      onFilesSelected(Array.from(event.target.files));
      // Allow selecting the same file again after removal
      event.target.value = '';
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label="Upload vendor contract PDF files"
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 focus-visible:outline-hidden ${
        isDragging
          ? 'border-violet-600 bg-violet-50'
          : 'border-slate-300 bg-slate-50/70 hover:border-violet-400 hover:bg-violet-50/40'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={handleInputChange}
        className="hidden"
        aria-hidden="true"
      />
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl border bg-white shadow-xs transition-colors ${
          isDragging ? 'border-violet-300 text-violet-700' : 'border-slate-200 text-violet-700'
        }`}
      >
        <UploadCloud className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-900">
        {isDragging ? 'Drop PDF contracts here' : 'Drag and drop vendor PDF contracts'}
      </p>
      <p className="mt-1 text-xs text-slate-600">
        or <span className="font-semibold text-violet-700">browse from your computer</span>
      </p>
      <p className="mt-3 text-[11px] text-slate-500">
        PDF format only &middot; Multiple files supported &middot; Recommended max {maxSizeMb} MB per file
      </p>
    </div>
  );
}

export default PdfDropzone;
