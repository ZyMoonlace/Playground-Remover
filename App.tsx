
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ImageDisplay } from './components/ImageDisplay';
import { Loader } from './components/Loader';
import { removePlaygroundFromImage } from './services/geminiService';

const App: React.FC = () => {
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("Remove this image's playground, please. I just want the background.");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (file: File) => {
    setOriginalImageFile(file);
    setOriginalImageUrl(URL.createObjectURL(file));
    setEditedImageUrl(null);
    setError(null);
  };

  const handleGenerate = useCallback(async () => {
    if (!originalImageFile) {
      setError("Please upload an image first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImageUrl(null);

    try {
      const resultUrl = await removePlaygroundFromImage(originalImageFile, prompt);
      setEditedImageUrl(resultUrl);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [originalImageFile, prompt]);

  const handleDownload = useCallback(() => {
    if (!editedImageUrl) return;

    const link = document.createElement('a');
    link.href = editedImageUrl;
    
    // Extract file extension from mime type for a proper filename
    const mimeType = editedImageUrl.match(/data:(.*);/)?.[1] ?? 'image/png';
    const extension = mimeType.split('/')[1] ?? 'png';

    link.download = `playground-removed-${Date.now()}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [editedImageUrl]);


  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <main className="container mx-auto p-4 md:p-8">
        <div className="space-y-8">
          <Header />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-6 bg-white p-6 rounded-lg shadow-md">
              <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">1. Upload Your Image</label>
                  <ImageUploader onImageSelect={handleImageSelect} previewUrl={originalImageUrl} />
              </div>

              <div>
                  <label htmlFor="prompt" className="block text-lg font-semibold text-gray-700 mb-2">2. Tell the AI What to Do</label>
                  <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200"
                    rows={3}
                  />
              </div>

              <button
                onClick={handleGenerate}
                disabled={isLoading || !originalImageFile}
                className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
              >
                {isLoading ? 'Generating...' : '✨ Remove Playground'}
              </button>
            </div>
            
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-center text-gray-700">Result</h2>
              <div className="bg-white p-6 rounded-lg shadow-md min-h-[400px] flex items-center justify-center">
                {isLoading && <Loader />}
                {error && <p className="text-red-500 text-center font-semibold">{error}</p>}
                {!isLoading && !error && editedImageUrl && originalImageUrl && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    <ImageDisplay title="Original" imageUrl={originalImageUrl} />
                    <div className="flex flex-col">
                      <ImageDisplay title="Edited" imageUrl={editedImageUrl} />
                       <button
                        onClick={handleDownload}
                        className="mt-4 w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg focus:outline-none focus:ring-4 focus:ring-green-300 flex items-center justify-center"
                        aria-label="Download edited image"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        Download Image
                      </button>
                    </div>
                  </div>
                )}
                {!isLoading && !error && !editedImageUrl && (
                   <div className="text-center text-gray-500">
                     <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     <p className="mt-2 text-lg">Your edited image will appear here.</p>
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
