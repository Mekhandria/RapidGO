import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';

/**
 * Composant réutilisable pour afficher des messages d'alerte (succès, erreur, info).
 *
 * @param {string} type - Le type d'alerte ('success', 'error', 'warning').
 * @param {string} message - Le message à afficher.
 * @param {function} onClose - Fonction à appeler lorsque l'utilisateur ferme l'alerte.
 */
const Alert = ({ type, message, onClose }) => {
    if (!message) return null;

    let icon, bgColor, borderColor, textColor;

    switch (type) {
        case 'success':
            icon = CheckCircle;
            bgColor = 'bg-green-100';
            borderColor = 'border-green-500';
            textColor = 'text-green-700';
            break;
        case 'error':
            icon = XCircle;
            bgColor = 'bg-red-100';
            borderColor = 'border-red-500';
            textColor = 'text-red-700';
            break;
        case 'warning':
            icon = AlertTriangle;
            bgColor = 'bg-yellow-100';
            borderColor = 'border-yellow-500';
            textColor = 'text-yellow-700';
            break;
        default:
            icon = AlertTriangle;
            bgColor = 'bg-blue-100';
            borderColor = 'border-blue-500';
            textColor = 'text-blue-700';
            break;
    }

    const IconComponent = icon;

    return (
        <div 
            className={`
                flex items-center justify-between p-4 mb-4 rounded-xl border-l-4 shadow-lg
                ${bgColor} ${borderColor} ${textColor}
            `}
            role="alert"
        >
            <div className="flex items-center">
                <IconComponent className="h-5 w-5 mr-3 flex-shrink-0" />
                <p className="font-medium text-sm sm:text-base">{message}</p>
            </div>
            {onClose && (
                <button
                    onClick={onClose}
                    className={`ml-4 p-1 rounded-full hover:opacity-75 transition-opacity`}
                    aria-label="Fermer l'alerte"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
};

export default Alert;