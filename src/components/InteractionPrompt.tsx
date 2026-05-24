import React from 'react';

interface InteractionPromptProps {
  action: string;
  keyBind: string;
}

export const InteractionPrompt: React.FC<InteractionPromptProps> = ({ action, keyBind }) => {
  return (
    <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white px-4 py-2 rounded-lg z-50 pointer-events-none">
      Press <span className="font-bold text-yellow-400">[{keyBind}]</span> to {action}
    </div>
  );
};
