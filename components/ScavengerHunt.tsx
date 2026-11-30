

import React, { useState, useRef, useEffect } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { verifyScavengerSubmission } from '../services/geminiService';
import { playSound } from '../utils/soundEffects';
import { Camera, CheckCircle, XCircle, Loader2, ScanLine, Gift, RefreshCw, Upload } from 'lucide-react';

interface Props {
    onComplete: (xp: number) => void;
    language: Language;
}

const ScavengerHunt: React.FC<Props> = ({ onComplete, language }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [challenge, setChallenge] = useState("");
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<{match: boolean, reason: string} | null>(null);
    const [error, setError] = useState<string | null>(null);

    const t = translations[language].scavenger;
    const challenges = t.challenges;

    useEffect(() => {
        // Pick a random daily challenge
        setChallenge(challenges[Math.floor(Math.random() * challenges.length)]);
    }, [language]);

    const startCamera = async () => {
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setIsCameraActive(true);
            }
        } catch (err) {
            console.error("Camera error:", err);
            setError(t.cameraPerm);
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
            setIsCameraActive(false);
        }
    };

    const handleScan = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        setIsAnalyzing(true);
        playSound('click');

        // Capture frame
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const base64Image = canvas.toDataURL('image/jpeg', 0.7);
            
            stopCamera(); // Stop camera while analyzing
            await processImage(base64Image);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setIsAnalyzing(true);
            const reader = new FileReader();
            reader.onload = async (event) => {
                const base64 = event.target?.result as string;
                await processImage(base64);
            };
            reader.readAsDataURL(file);
        }
    };

    const processImage = async (base64: string) => {
         const verification = await verifyScavengerSubmission(base64, challenge, language);
            
         setResult(verification);
         setIsAnalyzing(false);

         if (verification.match) {
             playSound('complete');
             onComplete(150); // Big reward for real world task
         } else {
             playSound('incorrect');
         }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const reset = () => {
        setResult(null);
        startCamera();
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => stopCamera();
    }, []);

    return (
        <div className="h-full flex flex-col max-w-2xl mx-auto p-4">
             <div className="text-center mb-6">
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/20 p-6 rounded-2xl border border-amber-100 dark:border-amber-900/50 mb-6 text-center shadow-sm">
                <h3 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-2">{t.dailyChallenge}</h3>
                <p className="text-xl font-serif font-bold text-gray-800 dark:text-white">"{challenge}"</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center bg-black rounded-3xl overflow-hidden relative shadow-xl aspect-[3/4] md:aspect-video w-full max-h-[500px]">
                {error ? (
                    <div className="text-white text-center p-6">
                        <p className="mb-4">{error}</p>
                        <div className="flex gap-3 justify-center">
                            <button onClick={startCamera} className="px-4 py-2 bg-white text-black rounded-full font-bold text-sm hover:bg-gray-200 transition-colors">
                                Retry Camera
                            </button>
                            <button onClick={triggerFileInput} className="px-4 py-2 bg-indigo-600 text-white rounded-full font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
                                <Upload className="w-4 h-4" /> Upload
                            </button>
                        </div>
                    </div>
                ) : !isCameraActive && !result && !isAnalyzing ? (
                     <div className="text-center flex flex-col items-center gap-6">
                         <button 
                            onClick={startCamera}
                            className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-all group"
                         >
                             <Camera className="w-12 h-12 text-white group-hover:scale-110 transition-transform" />
                         </button>
                         
                         <div className="flex items-center gap-3 w-full px-8">
                            <div className="h-px bg-white/20 flex-1"></div>
                            <span className="text-white/50 text-xs uppercase font-bold">OR</span>
                            <div className="h-px bg-white/20 flex-1"></div>
                         </div>

                         <button 
                            onClick={triggerFileInput}
                            className="flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md rounded-xl text-white font-bold text-sm hover:bg-white/20 transition-all"
                         >
                             <Upload className="w-5 h-5" />
                             {t.uploadBtn || "Upload Photo"}
                         </button>
                     </div>
                ) : isAnalyzing ? (
                    <div className="flex flex-col items-center text-white">
                        <ScanLine className="w-16 h-16 text-indigo-400 animate-pulse mb-4" />
                        <p className="text-lg font-bold animate-pulse">{t.scanning}</p>
                    </div>
                ) : result ? (
                    <div className="text-center p-8 bg-white dark:bg-slate-900 absolute inset-0 flex flex-col items-center justify-center z-20 animate-fadeIn">
                        {result.match ? (
                            <>
                                <CheckCircle className="w-20 h-20 text-green-500 mb-4" />
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{t.success}</h3>
                                <p className="text-gray-600 dark:text-gray-300 mb-8">{result.reason}</p>
                                <div className="bg-indigo-50 dark:bg-indigo-900/30 px-6 py-3 rounded-xl flex items-center gap-3">
                                    <Gift className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                                    <span className="font-bold text-indigo-700 dark:text-indigo-300">+150 XP {t.rewards}</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <XCircle className="w-20 h-20 text-rose-500 mb-4" />
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{t.fail}</h3>
                                <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-xs">{result.reason}</p>
                                <button 
                                    onClick={reset}
                                    className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
                                >
                                    <RefreshCw className="w-4 h-4" /> {t.tryAgain}
                                </button>
                            </>
                        )}
                    </div>
                ) : (
                    <>
                        <video 
                            ref={videoRef} 
                            autoPlay 
                            playsInline 
                            muted 
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 border-[30px] border-black/50 pointer-events-none">
                            <div className="w-full h-full border-2 border-white/50 rounded-lg relative">
                                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-red-500/80 shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
                            </div>
                        </div>
                        <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-8 items-center">
                             <button 
                                onClick={triggerFileInput}
                                className="w-12 h-12 bg-black/50 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                            >
                                <Upload className="w-5 h-5" />
                            </button>
                            <button 
                                onClick={handleScan}
                                className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all"
                            >
                                <div className="w-16 h-16 bg-red-500 rounded-full border-2 border-white"></div>
                            </button>
                            <div className="w-12 h-12"></div> {/* Spacer */}
                        </div>
                    </>
                )}
                <canvas ref={canvasRef} className="hidden" />
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept="image/*" 
                    className="hidden" 
                />
            </div>
        </div>
    );
};

export default ScavengerHunt;