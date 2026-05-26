import { useState, useRef, useEffect, useCallback } from 'react';

export function useSpeechRecognition(onFinalResult?: (text: string) => void) {
  const [isRecording, setIsRecording] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const interimTranscriptRef = useRef('');
  const [errorPermission, setErrorPermission] = useState(false);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);
  const recognitionRef = useRef<any>(null);

  // We keep a ref to the latest callback to avoid effect re-runs
  const onFinalResultRef = useRef(onFinalResult);
  useEffect(() => {
    onFinalResultRef.current = onFinalResult;
  }, [onFinalResult]);

  const clearInterim = useCallback(() => {
    interimTranscriptRef.current = '';
    setInterimTranscript('');
  }, []);

  const flushInterim = useCallback(() => {
    const text = interimTranscriptRef.current;
    if (text && text.trim() && onFinalResultRef.current) {
      onFinalResultRef.current(text.trim());
    }
    clearInterim();
  }, [clearInterim]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'es-ES';

        recognitionRef.current.onresult = (event: any) => {
          let finalTr = '';
          let interimTr = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
             if (event.results[i].isFinal) {
                finalTr += event.results[i][0].transcript;
             } else {
                interimTr += event.results[i][0].transcript;
             }
          }
          
          if (interimTr !== undefined) {
             setInterimTranscript(interimTr);
             interimTranscriptRef.current = interimTr;
          }

          if (finalTr && onFinalResultRef.current) {
            onFinalResultRef.current(finalTr.trim());
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          if (event.error === 'not-allowed') {
            setErrorPermission(true);
            setIsRecording(false);
            localStorage.setItem('paubell_mic_denied', 'true');
          }
        };

        recognitionRef.current.onend = () => {
          flushInterim();
          setIsRecording(false);
        };
      }
    }
  }, [flushInterim]);

  const requestPermissionAndStart = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      localStorage.setItem('paubell_mic_granted', 'true');
      setShowPermissionPrompt(false);
      startRecording();
    } catch (err) {
      console.error("Microphone permission denied", err);
      setErrorPermission(true);
      setShowPermissionPrompt(false);
      localStorage.setItem('paubell_mic_denied', 'true');
    }
  };

  const startRecording = () => {
    if (recognitionRef.current) {
      setErrorPermission(false);
      setInterimTranscript('');
      interimTranscriptRef.current = '';
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      // onend will handle flushing
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      const isGranted = localStorage.getItem('paubell_mic_granted');
      const isDenied = localStorage.getItem('paubell_mic_denied');

      if (isGranted) {
        startRecording();
      } else if (!isDenied) {
        setShowPermissionPrompt(true);
      } else {
        setErrorPermission(true);
      }
    }
  };

  const acceptPermission = async () => {
    await requestPermissionAndStart();
  };

  const declinePermission = () => {
    setShowPermissionPrompt(false);
    localStorage.setItem('paubell_mic_denied', 'true');
    setErrorPermission(true);
  };

  return {
    isRecording,
    interimTranscript,
    toggleRecording,
    clearInterim,
    showPermissionPrompt,
    acceptPermission,
    declinePermission,
    errorPermission
  };
}
