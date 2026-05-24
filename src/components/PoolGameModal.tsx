import React from 'react';

interface PoolGameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PoolGameModal: React.FC<PoolGameModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
      <div className="relative w-full max-w-4xl h-[80vh] bg-gray-900 rounded-lg shadow-2xl overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 bg-gray-800 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">8-Ball Pool</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors focus:outline-none"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-grow w-full h-full">
          <iframe
            src="https://html5games.com/Game/8-Ball-Pool/iframe"
            title="8-Ball Pool Game"
            className="w-full h-full border-0"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};
