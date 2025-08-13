import React from 'react';

interface ImagePanelProps {
  imageUrl: string;
  isLoading: boolean;
}

const ImagePanel: React.FC<ImagePanelProps> = ({ imageUrl, isLoading }) => {
  return (
    <div className="w-full h-80 md:h-full rounded-sm bg-[#e9e0c5] border-2 border-[#6a3825]/80 overflow-hidden shadow-lg shadow-black/30">
      {isLoading || !imageUrl ? (
        <div className="w-full h-full flex items-center justify-center bg-[#e9e0c5]/50 animate-pulse">
           <div className="text-[#8a6c6a] text-xl">Generating scene...</div>
        </div>
      ) : (
        <img
          src={imageUrl}
          alt="A scene from Aragorn's adventure"
          className="w-full h-full object-cover transition-opacity duration-500 ease-in-out opacity-0"
          onLoad={(e) => (e.currentTarget.style.opacity = '1')}
        />
      )}
    </div>
  );
};

export default ImagePanel;