
import React from 'react';

interface ImageDisplayProps {
  title: string;
  imageUrl: string;
}

export const ImageDisplay: React.FC<ImageDisplayProps> = ({ title, imageUrl }) => {
  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow-inner w-full border border-gray-200">
      <h3 className="text-xl font-semibold text-gray-700 mb-4">{title}</h3>
      <div className="w-full aspect-w-1 aspect-h-1 rounded-lg overflow-hidden">
        <img src={imageUrl} alt={title} className="w-full h-full object-contain" />
      </div>
    </div>
  );
};
