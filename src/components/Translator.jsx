import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { FilesetResolver, GestureRecognizer, DrawingUtils } from '@mediapipe/tasks-vision';

// ====================================================================
// 1. CONFIGURATION DU MAPPING (GESTES -> MOTS ANGLAIS)
// ====================================================================
const GESTURE_MAP = {
  "Thumb_Up": "Good",       
  "Thumb_Down": "Bad",      
  "Open_Palm": "Hello",     
  "Closed_Fist": "Stop",    
  "Victory": "Peace",       
  "ILoveYou": "Love",       
  "Pointing_Up": "One"      
};

// ====================================================================
// STYLE SYSTEM (CSS-IN-JS)
// ====================================================================
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    padding: '40px 20px',
    color: '#333',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.9)',
    borderRadius: '24px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
    backdropFilter: 'blur(10px)',
    padding: '30px',
    width: '100%',
    maxWidth: '900px',
    textAlign: 'center',
  },
  header: {
    marginBottom: '30px',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '800',
    background: 'linear-gradient(90deg, #11998e 0%, #38ef7d 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: 0,
  },
  subtitle: {
    fontSize: '1rem',
    color: '#666',
    marginTop: '10px',
    fontWeight: '500',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  videoWrapper: {
    position: 'relative',
    margin: '0 auto 30px',
    width: '100%',
    maxWidth: '640px',
    aspectRatio: '4/3',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
    border: '4px solid #fff',
    backgroundColor: '#000',
  },
  hud: {
    position: 'absolute',
    top: '20px',
    left: '20px',
    background: 'rgba(0, 0, 0, 0.6)',
    color: '#00ffcc',
    padding: '8px 16px',
    borderRadius: '30px',
    fontSize: '0.85rem',
    fontWeight: '600',
    backdropFilter: 'blur(4px)',
    border: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  btnStart: {
    background: 'linear-gradient(90deg, #11998e 0%, #38ef7d 100%)',
    color: 'white',
    border: 'none',
    padding: '16px 40px',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    borderRadius: '50px',
    cursor: 'pointer',
    boxShadow: '0 10px 20px rgba(56, 239, 125, 0.3)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    marginTop: '20px',
  },
  translationBox: {
    marginTop: '30px',
    padding: '30px',
    borderRadius: '20px',
    background: '#fff',
    border: '1px solid #eef2f5',
    boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  wordLabel: {
    fontSize: '0.9rem',
    textTransform: 'uppercase',
    color: '#999',
    fontWeight: '700',
    marginBottom: '5px',
  },
  englishWord: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#333',
    marginBottom: '20px',
  },
  foufouldeWord: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: '#11998e',
    minHeight: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    fontSize: '1.5rem',
    color: '#ddd',
    margin: '5px 0',
  },
  guideGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '15px',
    marginTop: '40px',
    textAlign: 'left',
  },
  guideCard: {
    background: '#f8f9fa',
    padding: '15px',
    borderRadius: '12px',
    border: '1px solid #eee',
    textAlign: 'center',
    transition: 'transform 0.2s',
  },
  emoji: {
    fontSize: '2rem',
    display: 'block',
    marginBottom: '10px',
  },
  gestureName: {
    fontSize: '0.9rem',
    fontWeight: 'bold',
    color: '#555',
  }
};

// ====================================================================
// 2. COMPOSANT ENFANT : TRADUCTEUR (DESIGN AMÉLIORÉ)
// ====================================================================
const FoufouldeTranslator = ({ inputText }) => {
  const [translation, setTranslation] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const getTranslationFromAPI = async (englishWord) => {
      if (!englishWord || englishWord.trim() === "") return;

      setIsLoading(true);
      const API_URL = "https://stevesoft-scarface-wavy.hf.space/translate";

      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: englishWord }),
        });

        if (response.ok) {
          const data = await response.json();
          setTranslation(data.translation);
        } else {
          setTranslation("Erreur serveur");
        }
      } catch (error) {
        console.error("Erreur:", error);
        setTranslation("Erreur réseau");
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(() => {
      getTranslationFromAPI(inputText);
    }, 1000);

    return () => clearTimeout(timer);
  }, [inputText]);

  return (
    <div style={styles.translationBox}>
      {/* Indicateur décoratif */}
      <div style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '6px', background: 'linear-gradient(90deg, #11998e 0%, #38ef7d 100%)'}}></div>
      
      <div style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <span style={styles.wordLabel}>Geste Détecté (Anglais)</span>
        <div style={styles.englishWord}>{inputText || "..."}</div>
        
        <div style={styles.arrow}>↓</div>
        
        <span style={styles.wordLabel}>Traduction Foufoulde</span>
        <div style={styles.foufouldeWord}>
          {isLoading ? (
            <span style={{fontSize:'0.4em', color:'#ccc', fontStyle: 'italic'}}>Traduction en cours...</span>
          ) : (
            translation || "..."
          )}
        </div>
      </div>
    </div>
  );
};

// ====================================================================
// 3. COMPOSANT PARENT : VISION + LOGIQUE (INCHANGÉE MAIS RESTYLÉE)
// ====================================================================
const Translator = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [gestureRecognizer, setGestureRecognizer] = useState(null);
  
  const [currentGesture, setCurrentGesture] = useState("None"); 
  const [mappedWord, setMappedWord] = useState("");             
  
  const [loadingStatus, setLoadingStatus] = useState("Cliquez pour démarrer l'IA");
  const [isReady, setIsReady] = useState(false);

  const initializeMediaPipe = async () => {
    setIsReady(false);
    setLoadingStatus("Initialisation du modèle...");
    
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
    );
    
    const recognizer = await GestureRecognizer.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO"
    });
    
    setGestureRecognizer(recognizer);
    setLoadingStatus("✅ Système Prêt");
    setIsReady(true);
  };

  const predictWebcam = () => {
    if (!isReady || !webcamRef.current?.video || webcamRef.current.video.readyState !== 4) return;
    
    const video = webcamRef.current.video;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const results = gestureRecognizer.recognizeForVideo(video, Date.now());

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const drawingUtils = new DrawingUtils(ctx);
    
    if (results.landmarks) {
      for (const landmarks of results.landmarks) {
        // Design du squelette amélioré : Blanc et Cyan pour un look Cyberpunk/Tech
        drawingUtils.drawConnectors(landmarks, GestureRecognizer.HAND_CONNECTIONS, { color: 'rgba(0, 255, 204, 0.6)', lineWidth: 4 });
        drawingUtils.drawLandmarks(landmarks, { color: '#FFFFFF', lineWidth: 2, radius: 3 });
      }
    }
    ctx.restore();

    if (results.gestures.length > 0) {
      const categoryName = results.gestures[0][0].categoryName;
      const score = results.gestures[0][0].score;

      if (score > 0.6 && categoryName !== "None") {
        setCurrentGesture(categoryName);
        const word = GESTURE_MAP[categoryName];
        if (word) {
            setMappedWord(word);
        }
      }
    }
  };

  useEffect(() => {
    let animationId;
    if (isReady) {
      const loop = () => {
        predictWebcam();
        animationId = requestAnimationFrame(loop);
      };
      loop();
    }
    return () => cancelAnimationFrame(animationId);
  }, [isReady]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        
        <header style={styles.header}>
          <h1 style={styles.title}>LSF ↔ FOUFOULDE</h1>
          <div style={styles.subtitle}>Traducteur Gestuel IA</div>
        </header>
        
        {!isReady ? (
          <div style={{padding: '60px 20px', background: '#f8f9fa', borderRadius: '20px', border: '2px dashed #e0e0e0'}}>
            <p style={{fontSize: '1.2rem', color: '#777', marginBottom: '20px'}}>{loadingStatus}</p>
            <button 
              onClick={initializeMediaPipe} 
              disabled={loadingStatus === "Initialisation du modèle..."}
              style={{
                ...styles.btnStart, 
                opacity: loadingStatus === "Initialisation du modèle..." ? 0.7 : 1,
                cursor: loadingStatus === "Initialisation du modèle..." ? 'wait' : 'pointer'
              }}
            >
              {loadingStatus === "Initialisation du modèle..." ? "Chargement..." : "Activer la Caméra"}
            </button>
          </div>
        ) : (
            <>
                <div style={styles.videoWrapper}>
                    <Webcam 
                        ref={webcamRef} 
                        style={{width: '100%', height: '100%', objectFit: 'cover'}} 
                        mirrored={true} 
                    />
                    <canvas 
                        ref={canvasRef} 
                        style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transform: 'scaleX(-1)' }}
                    />
                    
                    {/* HUD Overlay */}
                    <div style={styles.hud}>
                        <span style={{width: '8px', height: '8px', background: '#00ffcc', borderRadius: '50%', boxShadow: '0 0 8px #00ffcc'}}></span>
                        DETECTÉ: {currentGesture}
                    </div>
                </div>

                <FoufouldeTranslator inputText={mappedWord} />
            </>
        )}

        <div style={{marginTop: '50px'}}>
            <h4 style={{color: '#888', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '2px'}}>Guide des Gestes</h4>
            <div style={styles.guideGrid}>
                {[
                    {emoji: "👍", label: "Good", desc: "Pouce levé"},
                    {emoji: "👎", label: "Bad", desc: "Pouce baissé"},
                    {emoji: "✋", label: "Hello", desc: "Main ouverte"},
                    {emoji: "✊", label: "Stop", desc: "Poing fermé"},
                    {emoji: "✌️", label: "Peace", desc: "Signe V"},
                ].map((item, index) => (
                    <div key={index} style={styles.guideCard}>
                        <span style={styles.emoji}>{item.emoji}</span>
                        <div style={styles.gestureName}>{item.label}</div>
                        <div style={{fontSize: '0.75rem', color: '#999', marginTop: '4px'}}>{item.desc}</div>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};

export default Translator;