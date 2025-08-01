import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import DataPreview from "./components/DataPreview";
import AnalysisSection from "./components/AnalysisSection";
import ChatPanel from "./components/ChatPanel";
import "./App.css";

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  return (
    <div className="app-root">
      <div className="sidebar">
        <Sidebar
          setSessionId={setSessionId}
          setFileName={setFileName}
          setPreview={setPreview}
          setAnalysis={setAnalysis}
        />
      </div>
      <div className="main-content">
        {preview && (
          <div className="data-preview">
            <DataPreview data={preview} fileName={fileName} />
          </div>
        )}
        {sessionId && (
          <div className="analysis-section">
            <AnalysisSection sessionId={sessionId} analysis={analysis} setAnalysis={setAnalysis} />
          </div>
        )}
      </div>
      <div className="right-panel">
        <ChatPanel sessionId={sessionId} />
      </div>
    </div>
  );
}

export default App;
