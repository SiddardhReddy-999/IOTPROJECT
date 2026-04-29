import { useState, useCallback, useRef, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import FileList from './components/FileList';
import './App.css';

/* ---- Configuration ---- */
const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
  'application/pdf',
];
const ACCEPT_STRING = ALLOWED_TYPES.join(',');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const FRIENDLY_TYPES = ['JPEG', 'PNG', 'GIF', 'WebP', 'SVG', 'PDF'];

/* ---- Unique ID generator ---- */
let nextId = 1;
const uid = () => `file-${nextId++}`;

function App() {
  const [files, setFiles] = useState([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const [message, setMessage] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light"); // 🌗 NEW

  const intervalsRef = useRef({});

  /* ---- Save theme ---- */
  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  /* ---- Toggle Theme ---- */
  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  /* ---- Flash message ---- */
  const flashMessage = useCallback((type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4500);
  }, []);

  /* ---- Handle file selection ---- */
  const handleFilesSelected = useCallback((rawFiles) => {
    const rejected = [];

    const accepted = rawFiles
      .filter((f) => {
        if (!ALLOWED_TYPES.includes(f.type)) {
          rejected.push(`"${f.name}" — unsupported type`);
          return false;
        }
        if (f.size > MAX_FILE_SIZE) {
          rejected.push(`"${f.name}" — exceeds 10 MB`);
          return false;
        }
        return true;
      })
      .map((f) => ({
        id: uid(),
        name: f.name,
        size: f.size,
        progress: 0,
        status: 'pending',
        raw: f,
      }));

    if (rejected.length) {
      flashMessage('error', rejected.join('; '));
    }

    if (accepted.length) {
      setFiles((prev) => [...prev, ...accepted]);
      setMessage(null);
    }
  }, [flashMessage]);

  /* ---- Remove file ---- */
  const handleRemoveFile = useCallback((id) => {
    if (intervalsRef.current[id]) {
      clearInterval(intervalsRef.current[id]);
      delete intervalsRef.current[id];
    }
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  /* ---- Simulate upload ---- */
  const handleUpload = useCallback(() => {
    setMessage(null);

    setFiles((prev) =>
      prev.map((f) =>
        f.status === 'pending' ? { ...f, status: 'uploading', progress: 0 } : f
      )
    );

    setFiles((current) => {
      const pending = current.filter((f) => f.status === 'uploading' || f.status === 'pending');

      pending.forEach((file) => {
        const id = file.id;
        const speed = 3 + Math.random() * 8;

        intervalsRef.current[id] = setInterval(() => {
          setFiles((prev) => {
            return prev.map((f) => {
              if (f.id !== id) return f;
              if (f.status !== 'uploading') return f;

              const next = Math.min(f.progress + speed, 100);

              if (next >= 100) {
                clearInterval(intervalsRef.current[id]);
                delete intervalsRef.current[id];
                return { ...f, progress: 100, status: 'success' };
              }

              return { ...f, progress: Math.round(next) };
            });
          });
        }, 200);
      });

      return current.map((f) =>
        f.status === 'pending' ? { ...f, status: 'uploading', progress: 0 } : f
      );
    });

    const check = setInterval(() => {
      setFiles((prev) => {
        const allDone = prev.length > 0 && prev.every((f) => f.status === 'success' || f.status === 'error');
        if (allDone) {
          clearInterval(check);
          const successCount = prev.filter((f) => f.status === 'success').length;
          flashMessage('success', `${successCount} file${successCount > 1 ? 's' : ''} uploaded successfully!`);
        }
        return prev;
      });
    }, 300);
  }, [flashMessage]);

  /* ---- Derived state ---- */
  const hasPendingFiles = files.some((f) => f.status === 'pending');
  const isUploading = files.some((f) => f.status === 'uploading');

  return (
    <div className={`app ${theme}`}>
      {/* ---- Header ---- */}
      <header className="app__header">
        <div className="app__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
          </svg>
        </div>

        <h1 className="app__title">Cloud Uploader</h1>
        <p className="app__subtitle">Fast, secure file uploads</p>

        {/* 🌗 Theme Toggle Button */}
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </header>

      {/* ---- Main ---- */}
      <main className="app__card">
        <FileUpload
          onFilesSelected={handleFilesSelected}
          isDragActive={isDragActive}
          onDragStateChange={setIsDragActive}
          accept={ACCEPT_STRING}
        />

        <FileList files={files} onRemove={handleRemoveFile} />

        <button
          className="app__upload-btn"
          disabled={!hasPendingFiles || isUploading}
          onClick={handleUpload}
        >
          {isUploading ? "Uploading..." : "Upload Files"}
        </button>

        {message && (
          <div className={`app__message app__message--${message.type}`}>
            {message.text}
          </div>
        )}
      </main>

      {/* ---- Footer ---- */}
      <footer className="app__footer">
        <span>Accepted: {FRIENDLY_TYPES.join(', ')}</span>
      </footer>
    </div>
  );
}

export default App;