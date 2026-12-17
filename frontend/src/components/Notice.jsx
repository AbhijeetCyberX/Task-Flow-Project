import { AlertCircle, CheckCircle2, X } from 'lucide-react';
export default function Notice({ notice, onClose }) {
  if (!notice) return null;
  const Icon = notice.type === 'success' ? CheckCircle2 : AlertCircle;
  return <div className={`notice ${notice.type}`} role="status" aria-live="polite">
    <Icon size={18} /><span>{notice.message}</span>
    <button className="icon-button" onClick={onClose} aria-label="Dismiss notification"><X size={17} /></button>
  </div>;
}
