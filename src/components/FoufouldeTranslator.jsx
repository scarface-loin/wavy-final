import React, { useEffect, useState } from 'react';
import { pipeline, env } from '@xenova/transformers';

// Configuration pour forcer l'usage des fichiers locaux dans public/models/
env.allowLocalModels = true;
env.useBrowserCache = false;

// Important : On pointe vers le dossier où sont vos fichiers
// Si vos fichiers sont dans public/models/foufoulde/, on garde ce chemin
env.localModelPath = '/models/'; 

const FoufouldeTranslator = ({ inputText }) => {
  const [translator, setTranslator] = useState(null);
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("Chargement modèle Foufoulde...");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const loadModel = async () => {
      try {
        // "foufoulde" est le nom du dossier dans public/models/
        const pipe = await pipeline('translation', 'foufoulde', {
            device: 'webgpu', // Essayer 'cpu' si 'webgpu' ne marche pas sur votre PC
        });
        
        setTranslator(() => pipe);
        setIsReady(true);
        setStatus("✅ Modèle Foufoulde Prêt");
      } catch (err) {
        console.error("Erreur chargement:", err);
        setStatus("Erreur chargement modèle (Vérifiez la console)");
      }
    };

    loadModel();
  }, []);

  useEffect(() => {
    const translateText = async () => {
      if (!translator || !inputText) return;
      if (inputText === "None" || inputText.trim() === "") {
          setOutput("...");
          return;
      }

      try {
        // POUR MARIAN MT : Pas besoin de codes de langue
        const result = await translator(inputText);

        // Récupération du résultat
        if (result && result[0]) {
            setOutput(result[0].translation_text);
        }
      } catch (err) {
        console.error("Erreur traduction:", err);
        setOutput("Erreur...");
      }
    };

    // Petit délai pour éviter de surcharger si la détection change trop vite
    const timer = setTimeout(() => {
        translateText();
    }, 500); 

    return () => clearTimeout(timer);
  }, [inputText, translator]);

  return (
    <div style={{
      marginTop: '20px', 
      padding: '15px', 
      border: '2px solid #4CAF50', 
      borderRadius: '10px',
      backgroundColor: '#f9fff9'
    }}>
      <h3 style={{color: '#2E7D32', margin: '0 0 10px 0'}}>Traduction Foufoulde</h3>
      <div style={{fontSize: '0.9em', color: '#666', marginBottom: '10px'}}>{status}</div>
      
      <div style={{display: 'flex', flexDirection: 'column', gap: '5px'}}>
        <div style={{color: '#888'}}>Anglais (Reçu): <b>{inputText}</b></div>
        <div style={{
          fontSize: '1.5em', 
          fontWeight: 'bold', 
          color: '#1B5E20', 
          minHeight: '30px'
        }}>
           {isReady ? (output || "...") : "Chargement..."}
        </div>
      </div>
    </div>
  );
};

export default FoufouldeTranslator;