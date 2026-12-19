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
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:outline-hidden ${
        isDragging
          ? 'border-[#8B5CF6] bg-[#8B5CF6]/12'
          : 'border-[#29292D] bg-[#101012] hover:border-[#8B5CF6]/50 hover:bg-[#1D1D20]/60'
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
        className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
          isDragging
            ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/20 text-[#A78BFA]'
            : 'border-[#29292D] bg-[#171719] text-[#A78BFA]'
        }`}
      >
        <UploadCloud className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-4 text-sm font-semibold text-[#F5F5F5]">
        {isDragging ? 'Drop PDF contracts here' : 'Drag and drop vendor PDF contracts'}
      </p>
      <p className="mt-1 text-xs text-[#9999A1]">
        or <span className="font-semibold text-[#A78BFA]">browse from your computer</span>
      </p>
      <p className="mt-3 text-[11px] text-[#686872]">
        PDF format only &middot; Multiple files supported &middot; Recommended max {maxSizeMb} MB per file
      </p>
    </div>
  );
}

export default PdfDropzone;
