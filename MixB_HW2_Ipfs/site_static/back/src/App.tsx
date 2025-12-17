import "./App.css";
import { useEffect, useState, useRef } from "react";
import { IPFSService } from "./services/ipfs";

function App() {
  const [imageUrl, setImageUrl] = useState("/default-image.jpg");
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ipfsService = new IPFSService();
  ipfsService.init();

  useEffect(() => {
    loadImage();
  }, []);

  const loadImage = async () => {
    setIsLoading(true);
    try {
      const url = await ipfsService.getImageFromContractAndIPFS();
      setImageUrl(url);
    } catch (error) {
      console.error("Ошибка загрузки:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      await ipfsService.uploadImageToIPFS(file);
      
      await loadImage();
      
      alert("Картинка обновлена!");
    } catch (error) {
      console.error("Ошибка загрузки:", error);
      alert("Ошибка при загрузке картинки");
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="App">
      <div className="controls">
        {/* Скрытый input для выбора файла */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          style={{ display: "none" }}
        />
        
        {/* Единственная кнопка "Обновить" */}
        <button 
          onClick={openFileDialog} 
          disabled={isLoading}
          className="update-button"
        >
          {isLoading ? "Загрузка..." : "Обновить картинку"}
        </button>
      </div>

      <div className="image-container">
        {isLoading ? (
          <div className="loading">Загрузка...</div>
        ) : (
          <img src={imageUrl} alt="Из IPFS" className="responsive-image" />
        )}
      </div>
    </div>
  );
}

export default App;