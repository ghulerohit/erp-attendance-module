import { useState } from "react";

function OCRUpload() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");

  const handleUpload = async () => {
    if (!file) {
      alert("Please select an image");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("http://127.0.0.1:8000/ocr", {
      method: "POST",
      body: formData
    });

    const data = await response.json();
    setText(data.extracted_text);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>OCR Attendance Scanner</h2>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      <button onClick={handleUpload}>
        Upload & Extract Text
      </button>

      <h3>Extracted Text:</h3>
      <pre>{text}</pre>
    </div>
  );
}

export default OCRUpload;