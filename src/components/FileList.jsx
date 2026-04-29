import { useState, useEffect } from 'react';
import ProgressBar from './ProgressBar';

/**
 * FileList Component
 * Renders the list of selected files with preview, metadata, progress, and remove action.
 *
 * Props:
 *  - files      (array of file objects)
 *  - onRemove   (callback to remove a file by id)
 */

/* ---- Helper: friendly file size ---- */
const formatSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

/* ---- Helper: check if file is an image ---- */
const isImage = (type) => type.startsWith('image/');

/* ---- Sub-component: Single File Item ---- */
const FileItem = ({ file, onRemove }) => {
  const [previewUrl] = useState(() => {
    if (file.raw && isImage(file.raw.type)) {
      return URL.createObjectURL(file.raw);
    }
    return null;
  });

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  /* Status indicator label */
  const statusLabel = () => {
    switch (file.status) {
      case 'uploading':
        return (
          <span className="file-item__status file-item__status--uploading">
            {file.progress}%
          </span>
        );
      case 'success':
        return (
          <span className="file-item__status file-item__status--success">
            {/* Checkmark icon */}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
            Done
          </span>
        );
      case 'error':
        return (
          <span className="file-item__status file-item__status--error">
            Failed
          </span>
        );
      default:
        return <span className="file-item__status">Ready</span>;
    }
  };

  return (
    <div className="file-item" id={`file-item-${file.id}`}>
      {/* Thumbnail or file type icon */}
      <div className="file-item__preview">
        {previewUrl ? (
          <img src={previewUrl} alt={file.name} />
        ) : (
          /* Generic document icon */
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        )}
      </div>

      {/* File name, size & status */}
      <div className="file-item__info">
        <p className="file-item__name" title={file.name}>{file.name}</p>
        <div className="file-item__meta">
          <span>{formatSize(file.size)}</span>
          <span>•</span>
          {statusLabel()}
        </div>
        <ProgressBar progress={file.progress} status={file.status} />
      </div>

      {/* Remove button */}
      <button
        className="file-item__remove"
        onClick={() => onRemove(file.id)}
        aria-label={`Remove ${file.name}`}
        title="Remove file"
        disabled={file.status === 'uploading'}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="4" y1="4" x2="12" y2="12" />
          <line x1="12" y1="4" x2="4" y2="12" />
        </svg>
      </button>
    </div>
  );
};

/* ---- Main FileList ---- */
const FileList = ({ files, onRemove }) => {
  if (!files.length) return null;

  return (
    <div className="file-list">
      <p className="file-list__title">
        {files.length} file{files.length > 1 ? 's' : ''} selected
      </p>
      <div className="file-list__items">
        {files.map((file) => (
          <FileItem key={file.id} file={file} onRemove={onRemove} />
        ))}
      </div>
    </div>
  );
};

export default FileList;
