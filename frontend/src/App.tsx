import { useEffect, useRef, useState } from "react";
import phoneIcon from "./images/call-done.png";
import mic from "./images/mic.png";
import voice from "./images/voice.png";
function App() {
  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPlay, setIsPlay] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const constraints: MediaStreamConstraints = { audio: true };
  const chunks = useRef<Blob[]>([]);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const wsUri: string = "ws://localhost:8080";
  const websocket = useRef<WebSocket | null>(null);

  useEffect(() => {
    websocket.current = new WebSocket(wsUri);
    websocket.current.addEventListener("open", () => {
      console.log("CONNECTED");
    });
    websocket.current.addEventListener("message", (event) => {
      console.log("Message from server ", event.data);
      setAudioUrl(URL.createObjectURL(event.data));
    });
  }, []);

  useEffect(() => {
    if (!navigator.mediaDevices) {
      console.log("Zarizeni nenalezeno!");
      return;
    }
    navigator.mediaDevices?.getUserMedia(constraints).then((stream) => {
      mediaRecorder.current = new MediaRecorder(stream);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, {
          type: "audio/wav",
        });
        chunks.current = [];

        websocket.current?.send(blob);
      };
      mediaRecorder.current.ondataavailable = (e) => {
        chunks.current.push(e.data);
      };
    });
  }, []);

  return (
    <>
      {!isCalling && (
        <button
          onClick={() => {
            setIsCalling(!isCalling);
          }}
          className="main-btn"
        >
          Call Jessica
        </button>
      )}

      {isCalling && (
        <div className="modal">
          <div className="modal-top">
            <h2>Calling Jessica</h2>
            <button
              className="modal-close-btn"
              onClick={() => {
                setIsCalling(false);
              }}
            >
              <img src={phoneIcon} alt="Phone icon" />
            </button>
          </div>

          <div className="modal-wavesurfer">
            {
              <button
                onClick={() => {
                  !isRecording
                    ? (mediaRecorder.current?.start(), setIsRecording(true))
                    : (mediaRecorder.current?.stop(), setIsRecording(false));
                }}
              >
                {!isRecording ? (
                  <img
                    onClick={() => setIsPlay(false)}
                    className="modal-wavesurfer-mic"
                    src={mic}
                    alt="mic"
                  />
                ) : (
                  <img
                    onClick={() => setIsPlay(true)}
                    className="modal-wavesurfer-voice"
                    src={voice}
                    alt="voice"
                  />
                )}
              </button>
            }
          </div>
        </div>
      )}
      {audioUrl && <audio autoPlay={isPlay} src={audioUrl} />}
    </>
  );
}

export default App;


// https://github.com/janMoudryD/assignment-demo-be