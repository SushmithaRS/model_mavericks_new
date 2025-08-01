import React from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { Button, Typography } from "@mui/material";

const VoiceInput = () => {
  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  return (
    <div style={{ marginBottom: 16 }}>
      <Button onClick={SpeechRecognition.startListening} variant="outlined">
        {listening ? "Listening..." : "Start Voice Input"}
      </Button>
      <Button onClick={resetTranscript} variant="text" sx={{ ml: 1 }}>
        Reset
      </Button>
      <Typography variant="body2" sx={{ mt: 1 }}>
        {transcript}
      </Typography>
    </div>
  );
};

export default VoiceInput;
