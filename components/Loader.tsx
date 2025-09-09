
import React from 'react';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 p-8 rounded-lg">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
      <p className="text-lg font-semibold text-gray-700">AI is working its magic...</p>
      <p className="text-sm text-gray-500">This can take a moment. Please wait.</p>
    </div>
  );
};
