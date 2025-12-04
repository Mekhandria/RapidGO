import React from 'react';

/**
 * Composant d'indicateur de chargement (Spinner).
 * Utilise la couleur d'accent pour correspondre au thème.
 */
const LoadingIndicator = () => {
    const ACCENT_COLOR = '#FFCC33'; // Jaune orangé

    return (
        <div className="flex justify-center items-center py-8">
            <div 
                className="w-10 h-10 border-4 rounded-full animate-spin"
                style={{
                    borderTopColor: ACCENT_COLOR, // La partie animée
                    borderColor: 'rgba(10, 15, 31, 0.2)', // La partie fixe (transparent PRIMARY_COLOR)
                }}
                role="status"
            >
                <span className="sr-only">Chargement...</span>
            </div>
        </div>
    );
};

export default LoadingIndicator;