
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center p-6 bg-white shadow-md rounded-lg">
      <h1 className="text-4xl font-bold text-gray-800">AI Playground Remover</h1>
      <p className="text-lg text-gray-600 mt-2">
        Let AI magically erase playgrounds from your photos, leaving you with a clean, beautiful background.
      </p>
    </header>
  );
};
