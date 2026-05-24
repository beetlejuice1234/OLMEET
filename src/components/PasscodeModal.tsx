import React, { useState } from 'react';

interface PasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const PasscodeModal: React.FC<PasscodeModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded passcode for demo
    if (code === '1234') {
      onSuccess();
      onClose();
      setCode('');
      setError(false);
    } else {
      setError(true);
      setCode('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl text-white max-w-sm w-full relative border border-gray-700">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          ✕
        </button>
        <h2 className="text-2xl font-bold mb-6 text-center">Private Room</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Enter Passcode:</label>
            <input 
              type="password" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full bg-gray-900 border border-gray-600 rounded p-3 text-center text-2xl tracking-[0.5em] focus:outline-none focus:border-blue-500"
              autoFocus
              maxLength={4}
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center">Incorrect passcode. Try '1234'.</p>}
          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded transition-colors"
          >
            Unlock Door
          </button>
        </form>
      </div>
    </div>
  );
};
