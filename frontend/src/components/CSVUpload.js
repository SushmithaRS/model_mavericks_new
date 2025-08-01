import React from "react";
import { Button } from "@mui/material";
import axios from "axios";

const CSVUpload = ({ setCsvData, setFileName }) => {
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await axios.post("http://localhost:8000/upload-csv/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setCsvData(res.data.preview);
    setFileName(res.data.filename);
  };

  return (
    <div style={{ margin: "20px 0" }}>
      <Button variant="contained" component="label">
        Upload CSV
        <input type="file" accept=".csv" hidden onChange={handleFileChange} />
      </Button>
    </div>
  );
};

export default CSVUpload;
