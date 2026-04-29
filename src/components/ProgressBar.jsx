/**
 * ProgressBar Component
 * Renders a slim animated progress bar for individual file uploads.
 *
 * Props:
 *  - progress (number 0–100)
 *  - status  ('pending' | 'uploading' | 'success' | 'error')
 */

const ProgressBar = ({ progress = 0, status = 'pending' }) => {
  // Determine the modifier class based on upload status
  const getModifier = () => {
    switch (status) {
      case 'uploading':
        return 'progress-bar__fill--active';
      case 'success':
        return 'progress-bar__fill--success';
      case 'error':
        return 'progress-bar__fill--error';
      default:
        return '';
    }
  };

  // Don't render the bar for pending files (nothing started yet)
  if (status === 'pending') return null;

  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={`progress-bar__fill ${getModifier()}`}
        style={{ width: `${Math.min(progress, 100)}%` }}
      />
    </div>
  );
};

export default ProgressBar;
