import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react';

const icons = {
    success: CheckCircle,
    error: AlertTriangle,
    info: Info
};

const Alert = ({ type = 'info', message, onClose }) => {
    if (!message) return null;

    const Icon = icons[type] || Info;

    return (
        <div className={`alert alert-${type}`} role="alert">
            <Icon size={18} />
            <span>{message}</span>
            {onClose && (
                <button className="icon-button subtle" type="button" onClick={onClose} aria-label="Fermer">
                    <X size={16} />
                </button>
            )}
        </div>
    );
};

export default Alert;
