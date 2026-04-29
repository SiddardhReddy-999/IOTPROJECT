import { useRef } from 'react';

/**
 * FileUpload Component (Drop Zone)
 * Provides drag-and-drop and click-to-browse file selection.
 *
 * Props:
 *  - onFilesSelected (callback receiving an array of File objects)
 *  - isDragActive     (boolean controlled by parent)
 *  - onDragStateChange(callback to update drag state)
 *  - accept           (string: accepted MIME types for the input)
 */

const FileUpload = ({ onFilesSelected, isDragActive, onDragStateChange, accept }) => {
  const inputRef = useRef(null);

  /* ---- Drag event handlers ---- */
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onDragStateChange(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only deactivate if we've actually left the drop zone (not a child)
    if (!e.currentTarget.contains(e.relatedTarget)) {
      onDragStateChange(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onDragStateChange(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length) {
      onFilesSelected(droppedFiles);
    }
  };

  /* ---- Click-to-browse handler ---- */
  const handleBrowse = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e) => {
    const selected = Array.from(e.target.files);
    if (selected.length) {
      onFilesSelected(selected);
    }
    // Reset so same file can be re-selected
    e.target.value = '';
  };

  return (
    <div
      className={`dropzone ${isDragActive ? 'dropzone--active' : ''}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleBrowse}
      id="file-dropzone"
    >
      <div className="dropzone__content">
        {/* Cloud upload icon */}
        <div className="dropzone__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>

        <p className="dropzone__label">
          {isDragActive
            ? 'Release to upload files'
            : <>Drag & drop files here, or <strong>browse</strong></>
          }
        </p>
        <p className="dropzone__hint">
          Supports JPEG, PNG, GIF, WebP, SVG, PDF — up to 10 MB each
        </p>
      </div>

      {/* Hidden file input for click fallback */}
      <input
        ref={inputRef}
        type="file"
        className="dropzone__input"
        multiple
        accept={accept}
        onChange={handleInputChange}
        id="file-input"
      />
    </div>
  );
};

export default FileUpload;
