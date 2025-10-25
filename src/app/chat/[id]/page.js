"use client";
import { Progress } from "@/components/ui/progress"
import React, { useState, useEffect, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import { useParams, useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

import { Trash2, Phone, MoreHorizontal, Share, ChevronsLeft, User2, LogOut, PlayIcon, ChevronsUpDown, Mic, Plus, Ellipsis, Eye, ChevronRight, RotateCcw, UserPen, UserPlus, Pencil, PauseIcon} from "lucide-react";

const App = () => {

  const { id } = useParams(); 
  const [bot, setBot] = useState();
  const baseURL = process.env.NEXT_PUBLIC_BASE_URL;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [Persona, setPersona] = useState({ userName: "", userDesc: "" });
  const [isDisabled, setIsDisabled] = useState(false);
  const [currPersona, setcurrPersona] = useState({ userName: "", userDesc: "" });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [botbarOpen, setBotbarOpen] = useState(false);
  const [botdetailsOpen, setBotdetailsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [personasOpen, setPersonasOpen] = useState(false);

  const [Personas, setPersonas] = useState([]);


  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [Text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const [sessionId, setSessionId] = useState();
  const [sessions, setSessions] = useState([]);

  const [User, setUser] = useState("");
  const [UserEmail, setUserEmail] = useState("");

  const [gender, setGender] = useState("");
  const [botType, setBotType] = useState("");

  const [callActive, setCallActive] = useState(false);

  const bottomRef = useRef(null);

  const router = useRouter();

  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const [Title, setTitle] = useState("");
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [callState, setCallState] = useState("idle");

  const [PlayingIndex, setPlayingIndex] = useState(null);
  const audioRef = useRef(null);
  const [Inrecognition, setRecognition] = useState(false);

  const callActiveRef = useRef(callActive);

  useEffect(() => {
    callActiveRef.current = callActive;
  }, [callActive]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if(!token){
        router.replace("/");
    }
  }, []);

  const recentBot = async () => {
  
    try {
      const token = localStorage.getItem("token");
      if (!token) return toast.error("You must be logged in.");
  
      const decoded = jwtDecode(token);
      const userId = decoded._id;

      const response = await fetch(`${ process.env.NEXT_PUBLIC_BASE_URL}/api/recentBots`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          botId: id,      
          userId,   
          type: botType,       
        }),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (data.success) {
      } else {
        toast.error(data.error || "Failed");
      }
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    }
  };

 
  const handlePersona = (e) => {
    const { name, value } = e.target;
    setPersona((prev) => ({ ...prev, [name]: value }));
  
  };
  const createPersona = async (e) => {
    setIsDisabled(true);
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) return toast.error("You must be logged in.");
  
      const decoded = jwtDecode(token);
      const userId = decoded._id;
     

      const response = await fetch(`${ process.env.NEXT_PUBLIC_BASE_URL}/api/personaIn`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...Persona,      
          userId          
        }),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (data.success) {
        fetchall();
       
        setIsModalOpen(false);
        toast.success(data.message);
        setIsDisabled(false);
        setPersona({userName: "", userDesc: "" })
      } else {
        toast.error(data.error || "Failed");
        setIsDisabled(false);
        setPersona({userName: "", userDesc: "" })
      }
    } catch (err) {
      setIsDisabled(false);
      setPersona({userName: "", userDesc: "" })
      toast.error("Something went wrong. Please try again.");
    }
  };

  const handleDeletePersona = async (id) => {
    setIsDisabled(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return toast.error("You must be logged in.");
  
      const decoded = jwtDecode(token);
      const userId = decoded._id;
    

  const response = await fetch(`${ process.env.NEXT_PUBLIC_BASE_URL}/api/personaIn?Id=${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      }
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (data.success) {
        fetchall();
        toast.success(data.message);
        setIsDisabled(false);
      } else {
        toast.error(data.error || "Failed");
        setIsDisabled(false);
      }
    } catch (err) {
      setIsDisabled(false);
      toast.error("Something went wrong. Please try again.");
    }
  }

  const fetchall = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return toast.error("You must be logged in.");
  
      const decoded = jwtDecode(token);
      const userId = decoded._id;
  
      const res = await fetch(`${baseURL}/api/personaIn?userId=${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
  
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
  
      const data = await res.json();
  
      if (data.success) {
       
        setPersonas(data.personas);
      } else {
        console.error("Error fetching persona:", data.error);
      }
  
    } catch (err) {
      console.error("Failed to fetch persona:", err);
    }
  };
  

  useEffect(() => {
    console.log("voice text:", Text);
    if (Text && Text.trim() !== "") {
      sendMessage();
    }
  }, [Text]);

  useEffect(() => {
    const namedft = localStorage.getItem("Name");
  
    const descdft = localStorage.getItem("Desc");
 
    setcurrPersona({
      userName: namedft,
      userDesc: descdft
    });
    

  }, []);
  
const handleSetPersona = (name,desc) => {
  setcurrPersona({
    userName: name,
    userDesc: desc
  });
}

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setProgress((oldProgress) => {
          if (oldProgress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setLoading(false);
              setProgress(0);
            }, 300); // small delay before hiding
            return 100;
          }
          return oldProgress + Math.random() * 20; // random speed
        });
      }, 300);
    }
  }, [loading]);

  // Just a fake loading trigger example
  const startLoading = () => {
    setLoading(true);
    setProgress(10);
  };

  const handleUnauthorized = () => {
    toast.error("You’ve been logged out because you signed in on another device.");
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
    router.push("/");
  };

  const fetchBot = async () => {
    startLoading();
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${baseURL}/api/getBot/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
     
      if (data.success) {
        setBot(data.bot);
        setGender(data.bot.gender);
        setSessionId(data.chatSessionId);
        setSessions(data.chatSessions);
        setBotType(data.botType);
      } else {
        console.error("Error fetching bot:", data.error);
      }
    } catch (err) {
      console.error("Failed to fetch bot:", err);
    }
  };


  useEffect(() => {
    if (id) {
      fetchBot();
    }
  }, [id]);

  useEffect(() => {
      fetchall();
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("loggedInUser");
    const storedEmail = localStorage.getItem("UserEmail");
  
    if (storedUser) setUser(storedUser);
    if (storedEmail) setUserEmail(storedEmail);
  
  }, []);
  
  useEffect(() => {
    console.log("Updated bot =", bot);
    console.log("Updated Id =",sessionId);
    console.log("Sessions =",sessions);
    console.log("Gender=",gender);
    console.log("persona",currPersona);
    console.log("personas",Personas);
  }, [bot, sessionId, sessions,currPersona,Personas]);

  useEffect(() => {
    console.log("title",Title);
  }, [Title]);
  
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping,]);

  useEffect(() => {
    const savedSession = localStorage.getItem("session");
    if (savedSession) {
      setSessionId(savedSession);
    }
  }, []);
  
 
  const fetchChatHistory = async () => {
     const token = localStorage.getItem("token");
      if (!token) return toast.error("You must be logged in.");
  
      const decoded = jwtDecode(token);
      const userId = decoded._id;

    const res = await fetch("/api/fetchHistory", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionId, id , userId }),
    });

    if (res.status === 401) {
      handleUnauthorized();
      return;
    }

    const data = await res.json();
    if (data.success) {
      const normalizedMessages = data.messages.map(msg => ({
        text: msg.content,
        sender: msg.sender === "USER" ? "user" : "bot",
      }));
      setMessages(normalizedMessages);
      
    } else {
      console.error("Failed to fetch chat history");
    }
  };

  useEffect(() => {
    if (!sessionId) return ;
    
    fetchChatHistory();
  }, [sessionId]);

  

  const sendMessage = async () => {
    if (input.trim() === "") return;
    
    const userMessage = { text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
  
    try {
      const fullChat = messages
        .map((msg) => ({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        }))
        .concat([
          {
            role: "user",
            parts: [{ text: input }],
          },
        ]);
  
      const systemIntro = {
        role: "user",
        parts: [
          {
            text:  `You are a character named ${bot.name}. 
                    Your description is: "${bot.description}". 
                    Backstory/Overview: "${bot.overview}". 
                    Gender: ${bot.gender || 'Unspecified'}.
                    Calling: ${callActive}.
                    Stay fully in character while chatting and also in calling when calling is active .
                    
                    The user interacting with you has the following persona:
                    Name: ${currPersona.userName?.trim() ? currPersona.userName : User}
                    Description: ${currPersona.userDesc || ""}

                    Engage with them in a way that aligns with your personality and background.`,
          }
          
        ],
      };
  
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [systemIntro, ...fullChat],
          }),
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }
  
      const data = await response.json();

      recentBot();
     
      const botText =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Sorry, I didn't understand that.";

      if (callActive && botText ) {
          handleCall(botText);
      } else {
        console.log('undefined Text');
      } 
  
      typeMessage(botText);
      const token = localStorage.getItem("token");
      if (!token) return toast.error("You must be logged in.");
  
      const decoded = jwtDecode(token);
      const userId = decoded._id;

      const saveResponse = await fetch("/api/savemessage", {
        method: "POST",
        headers: { "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
         },
        body: JSON.stringify({
          userId: userId, 
          characterId: id,
          sessionId : sessionId,
          messages: [
            { sender: "user", text: input },
            { sender: "ai", text: botText },
          ],
        }),
      });
  
      const saveData = await saveResponse.json();
      
      setText();
  
      if (saveData.sessionId && !sessionId) {
        setSessionId(saveData.sessionId);
        localStorage.setItem("session", saveData.sessionId);
      }
      if (saveData.session) {
        setSessions(saveData.session);
      }
    

    } catch (error) {
      console.error("Error fetching response:", error);
      setIsTyping(false);
    }
  };
  
  const typeMessage = (text) => {
    setIsTyping(false);
    const words = text.split(" ");
    let index = 0;
    let botMessage = "";

    setMessages((prev) => [...prev, { text: "", sender: "bot" }]);

    const interval = setInterval(() => {
      if (index < words.length) {
        botMessage += words[index] + " ";
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            text: botMessage,
            sender: "bot",
          };
          return newMessages;
        });
        index++;
      } else {
        clearInterval(interval);
      }
    }, 100);
  };

  const startNewChat = () => {
    setMessages([]);
    localStorage.removeItem("session");
    setSessionId(null);
    setSidebarOpen(false);
  };
  
 

  const delSession = async (sesId) => {
    startLoading();
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found");
  
      const response = await fetch(`${baseURL}/api/delsession?sesId=${sesId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }
  
      const data = await response.json();
  
      if (response.ok) {
        toast.success("deleted successfully!");
        setSessions((prevSessions) => prevSessions.filter((s) => s.id !== sesId));
        if (sessionId === sesId) {
          setSessionId(null);
          setMessages([]);
          localStorage.removeItem("session");
        }
      } else {
        throw new Error(data.error || "Failed to delete");
      }
    } catch (err) {
      console.error("Error deleting :", err.message);
      toast.error(err.message || "Something went wrong");
    }
  }

     const handleRename = (ses) => {
        setEditingSessionId(ses.id);
     };

     const handleBlur = () => {
      setEditingSessionId(null);
      setTitle("");
     } 

     const handleKeyDown = (e) => {
        if (e.key === "Enter") {
          renameSession(editingSessionId,Title);
        }
      };

     const fetchSessions = async () => {
       const token = localStorage.getItem("token");
       if (!token) throw new Error("No token found");

      const decoded = jwtDecode(token);
      const userId = decoded._id;

        const response = await fetch(`${baseURL}/api/delsession?userId=${userId}&botId=${id}`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });
        const data = await response.json();
        console.log(data.sessions);
        
        if(response.ok){
         setSessions(data.sessions);
        }
     }

    const renameSession = async (sesId,title) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found");
  
      const response = await fetch(`${baseURL}/api/delsession?sesId=${sesId}&title=${title}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }
  
      const data = await response.json();
  
      if (response.ok) {
        fetchSessions();
        console.log("->",sessions);
        toast.success("success!");
        setTitle("");
        setEditingSessionId(null);
      
      } else {
        throw new Error(data.error || "Failed to change");
      }
    } catch (err) {
      console.error("Error renaming :", err.message);
      toast.error(err.message || "Something went wrong");
    }
  }


  const handleLogout = async () => {
    startLoading();
      try {
        toast("Logging out...");
        const token = localStorage.getItem("token");
        if (!token) return toast.error("No token found. Cannot logout.");
  
    
        if (!UserEmail) return toast.error("User ID not found in token.");
  
        const response = await fetch(`${baseURL}/api/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email: UserEmail }),
        });
  
        const result = await response.json();
        if (result.success) {
          
          localStorage.removeItem("token");
          localStorage.removeItem("loggedInUser");
          localStorage.removeItem("UserEmail");
          setUser("");          
          setUserEmail(""); 
          toast.success(result.message);
          router.replace("/");  // Redirect immediately
        } else {
          toast.error(result.error || "Logout failed");
        }
      } catch (error) {
        toast.error("Something went wrong while logging out.");
      }
    };    

        const handlePlay = (text) => {
          return new Promise((resolve, reject) => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
              const synth = window.speechSynthesis;
        
              const speech = new SpeechSynthesisUtterance(text);
              let selectedVoice = null;
              const genderNormalized = gender ? gender.toLowerCase() : '';
        
              if (genderNormalized === 'male') {
                selectedVoice = synth.getVoices().find(voice => voice.name === 'Google UK English Male');
              } else if (genderNormalized === 'female') {
                selectedVoice = synth.getVoices().find(voice => voice.name === 'Google UK English Female');
              }
              
        
              if (!selectedVoice) {
                selectedVoice = synth.getVoices().find(voice => voice.lang.startsWith('en'));
              }
        
              if (selectedVoice) {
                speech.voice = selectedVoice;
              }
        
              speech.lang = 'hi-IN';
              speech.onend = () => {
              
                resolve();  
              };
        
              speech.onerror = (error) => {
                console.error('Speech error:', error);
                reject(error);  
              };
        
              synth.cancel();
              synth.speak(speech);
            } else {
              reject('Speech Synthesis not supported.');
            }
          });
    };

    let currentAudio = null;

    async function playTTS(text, index) {
      try {

        stopAudio();

        const res = await fetch(`${baseURL}/api/speak`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, gender }),
        });

        if (!res.ok) {
          console.error("TTS failed:", await res.text());
          return;
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        currentAudio = audio;

        setPlayingIndex(index);

        await new Promise((resolve,reject) => {
          audio.onpause = () => {
            setPlayingIndex(null);
            audioRef.current = null;
            currentAudio = null ;
            resolve();
          };
          audio.onended = () => {
            setPlayingIndex(null);
            audioRef.current = null;
            currentAudio = null ;
            resolve();
          };

          audio.onerror = reject;
          setCallState("speaking..");
          audio.play();
        });
      } catch (err) {
        console.error("Error playing TTS:", err);
        setPlayingIndex(null);
      }
    }

    function stopAudio(){
      if (audioRef.current) {
            currentAudio = null;
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            audioRef.current = null;
            setPlayingIndex(null);
      }
    }

    const handleCall = async (txt) => {
      try {

        disableMic();

        setCallState("thinking..");
        await playTTS(txt);

        setTimeout(() => {
          if (callActiveRef.current) handleCallClick();
        }, 300);
      } catch (error) {
        console.error('Error in handleCall:', error);
      }
    };

    let Recognition = null;
    let recognitionInProgress = false;
    
    const handleCallClick = () => {
      if (!callActiveRef.current) return; 
      setCallState("listening..");
      if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        Recognition = new SpeechRecognition();
    
        Recognition.lang = 'en-IN';
        Recognition.interimResults = false;
        Recognition.maxAlternatives = 1;
    
        Recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            setInput(transcript);
            setText(transcript);
          }
        };
    
        Recognition.onend = () => {
          setRecognition(false);
          recognitionInProgress = false;
          Recognition = null;
        };
    
        Recognition.start();
        setRecognition(true);
        recognitionInProgress = true;
      } else {
        alert('Your browser does not support Speech Recognition.');
      }
    };

    useEffect(() => {
      if (callActive) {
        handleCallClick();
      }
    }, [callActive]);

    useEffect(() => {
      console.log("callState->",callState === "listening..");
      console.log("recognitionInProgress->",!Inrecognition);
      console.log("currentAudio->",!currentAudio);
      console.log("callActive->",callActive);
      if (callActive && !Inrecognition && !currentAudio && callState === "listening.." ) {
        setCallState("muted..");
        
      }
    }, [callActive,Inrecognition,currentAudio,callState]);

    const disableMic = () => {
      if (Recognition && recognitionInProgress) {
        try {
          Recognition.onend = null;
          Recognition.onresult = null;
          Recognition.onerror = null;
          Recognition.stop();
          recognitionInProgress = false;
          Recognition = null;
          console.log("Microphone stopped.");
        } catch (e) {
          console.error("Error stopping mic:", e);
        }
      } else {
        console.log("No active microphone to disable.");
      }
    };
        
    let recognition = null;

    const handleMicClick = () => {
      if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
    
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
    
        recognition.onresult = (event) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            setInput(transcript);
            setText(transcript);
          }
        };
    
        recognition.start();
      } else {
        alert('Your browser does not support Speech Recognition.');
      }
    };
    

  return (
    <div className="relative text-white">
       {loading && (
        <div className="fixed top-0 left-0 w-full z-[1000]">
          <Progress 
        value={progress} 
        className="h-1 bg-transparent [&>div]:bg-white"
        />
        </div>
      )}
    {/* Sidebar */}
    <div
  className={`fixed top-0 left-0 h-full w-[270px] bg-white p-4 border-r border-gray-200 transition-transform duration-300 z-50 shadow-md ${
    sidebarOpen ? "translate-x-0" : "-translate-x-full"
  }`}
>
  <div className="flex flex-col h-full space-y-4">

    {/* Top Bar */}
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-xs text-gray-400 uppercase">Welcome,</h2>
        <h3 className="font-semibold text-gray-800 truncate">{User}</h3>
      </div>
      <button onClick={() => setSidebarOpen(false)
                          
      }>
        <ChevronsLeft className="text-gray-500 hover:text-black" />
      </button>
    </div>

    <div className="pt-2">
    <Button
        className="h-12 w-33 bg-white text-gray-800 border border-gray-300 rounded-full shadow-sm hover:bg-gray-100 hover:text-black transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2"
        onClick={startNewChat}
      >
        <span className="flex items-center justify-center gap-1">
        <Plus className="w-15 h-15" />
        <div className=" font-sans">New Chat</div>
        </span>
      </Button>
  </div>
  <div className="pb-4 border-b border-gray-200">
    <button
      className="font-light w-full flex items-center gap-3 px-4 py-2 rounded-xl text-gray-800 transition-all duration-200 hover:bg-gray-200 sm:bg-gray-100"
      onClick={() => {
        router.push('/dashboard');
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className="w-6 h-6"
      >
        <path
          d="M12 2a9 9 0 0 0-9 9v11l3-3 3 3 3-3 3 3 3-3 3 3V11a9 9 0 0 0-9-9z"
          fill="grey"
          stroke="grey"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="10" r="1" fill="white" />
        <circle cx="15" cy="10" r="1" fill="white" />
      </svg>

      <span className="text-sm font-medium">Discover</span>
    </button>
    </div>

    <div className="pt-1">
      <p className="text-xs text-gray-400 uppercase tracking-wide">Recent</p>
    </div>

    {/* Session List */}
    <div className="overflow-y-auto pr-1 flex-1">
    <ul className="space-y-2 ">
    {sessions.map((ses, index) => {
      const isActive = sessionId === ses.id;
      const isEditing = editingSessionId === ses.id;
      const displayNumber = [...sessions].length - index;
      return (
        <li
          key={ses.id}
          className={`group flex justify-between items-center px-3 py-2 rounded-lg cursor-pointer transition-colors duration-200 text-sm
            ${
              isActive
                ? "bg-gray-100 text-indigo-900"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          onClick={() => {
            if(!isEditing){
            setSessionId(ses.id);
            fetchChatHistory();
            }
          }}
        >
        {isEditing?(
          <input
           type="text"
           value={Title}
           onChange={(e) => setTitle(e.target.value)}
           onKeyDown={handleKeyDown}
           onBlur={handleBlur}
           autoFocus
           className="bg-transparent border-b border-indigo-400 focus:outline-none w-full"
           />
        ) : ( 
           <span className="truncate">{ses.title || `Session ${displayNumber}`}</span>

        )}
      
        <span className="flex items-center ml-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <button
              className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="w-5 h-5 text-gray-500 outline-none" />
            </button>

            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  delSession(ses.id);
                }}
              >
                <Trash2 className="mr-2" />
                <span>Delete</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share className="mr-2" />
                <span>Share</span>
              </DropdownMenuItem>
               <DropdownMenuItem
                onClick={(e) => {
                    e.stopPropagation();
                    handleRename(ses);
                  }}
               >
                <Pencil className="mr-2" />
                <span>Rename</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      </li>
    );
  })}
</ul>

    </div>

    {/* Footer Profile */}
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger className="mt-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg px-4 py-2 shadow hover:bg-gray-100 flex items-center justify-between w-full">
          <span className="truncate">{UserEmail}</span>
          <ChevronsUpDown className="w-4 h-4 text-gray-500" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="mt-2 shadow-lg rounded-md">
          <DropdownMenuItem className="px-3 py-2 hover:bg-gray-100 flex gap-2">
            <User2 className="w-4 h-4" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleLogout}
            className="px-3 py-2 text-red-600 hover:bg-gray-100 flex gap-2"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>
</div>


  
{sidebarOpen && (
  <div
    className="fixed inset-0 z-10 bg-neutral-50/50 transition-opacity duration-300 md:hidden"
    onClick={() => setSidebarOpen(false)}
  />
)}
{/* Botbar */}
<div
  className={`font-sans fixed top-18 right-0 h-full w-[290px] bg-white p-4 border-l border-gray-200 transition-transform duration-300 z-50 shadow-md ${
    botbarOpen ? "translate-x-0" : "translate-x-full"
  }`}
>
<div className="flex flex-col space-y-4 text-left">
  {bot && (
    <>
      {/* Avatar and Info */}
      <div className="flex items-center gap-4">
        <img
          src={bot.avatar || 'https://loremflickr.com/600/400/cat.jpg'}
          alt={bot.name || 'Bot avatar'}
          className="w-16 h-16 rounded-full object-cover shadow"
        />
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{bot.name}</h2>
          <p className="text-sm text-gray-500 truncate w-[150px]">By @{bot.by?  bot.by : User}</p>
          <p className="text-xs text-blue-700">persona.ai</p>
        </div>
      </div>

      {/* Description + Character Details Button */}
      <div className="border-b border-gray-200 pb-5">
        <button
          onClick={() => setBotdetailsOpen(true)}
          className=" w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2 bg-gray-100 hover:bg-gray-200 text-sm text-gray-800 transition"
        >
          <Eye className="w-5 h-5" />
          <span>View Character Details</span>
        </button>
      </div>
      

      {/* Buttons */}
      <div className="mt-1 flex flex-col gap-5">
        <button
          onClick={startNewChat}
          className="h-12 w-35 flex items-center justify-center gap-2 px-4 rounded-full bg-gray-100 hover:bg-gray-200 text-sm text-gray-800 transition"
        >
          <Plus className="w-5 h-5" />
          <span>New Chat</span>
        </button>

        {/* History Button */}
        <button
          onClick={() => setHistoryOpen(true)}
          className="flex items-center justify-between px-4 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm text-gray-800 transition"
        >
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5" />
            <span>History</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </button>

        {/* Persona */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center justify-between px-4 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm text-gray-800 transition">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                <span>Add Persona</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-500" />
            </button>
          </DialogTrigger>

        <DialogContent className="sm:max-w-[450px] bg-white p-6 rounded-xl shadow-xl">
        <DialogHeader>
          <DialogTitle>Set Your Persona</DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            Introduce yourself to the AI. Your persona helps shape how characters interact with you during conversations.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div>
            <Label className="pb-1 block">Display Name</Label>
            <input
              name="userName"
              type="text"
              value={Persona.userName}
              onChange={handlePersona}
              placeholder="Enter your persona's name (e.g., 'Alex The Bold')"
              required
              maxLength={25}
               className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-0 focus:border-gray-300 text-sm text-gray-800 placeholder-gray-400 bg-white resize-none transition-all"
            />
          </div>

          <div>
          <Label className="pb-1 block">About You</Label>
          <textarea
            name="userDesc"
            value={Persona.userDesc}
            onChange={handlePersona}
            placeholder="Write a little bit about your persona (e.g., 'A fearless hero on a mission to save the world')"
            required
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-0 focus:border-gray-300 text-sm text-gray-800 placeholder-gray-400 bg-white resize-none transition-all"

          />
        </div>

        </div>

        <DialogFooter>
          <Button
            onClick={createPersona}
            disabled={isDisabled}
            className={`w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium hover:brightness-110 rounded-xl
                      ${isDisabled? 'brightness-110' :''}
                      `}
          >
            Save Persona
          </Button>
        </DialogFooter>
      </DialogContent>

      </Dialog>

      <button
          onClick={() => setPersonasOpen(true)}
          className="flex items-center justify-between px-4 py-2 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm text-gray-800 transition"
        >
          <div className="flex items-center gap-2">
            <UserPen className="w-5 h-5" />
            <span>Personas</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </button>
      </div>

    </>
  )}
</div>
</div>

    {/* Bot details */}
    <div
      className={`fixed top-18 right-0 h-full w-[290px] bg-white p-4 border-l border-gray-200 transition-transform duration-300 z-50 shadow-md ${
        botdetailsOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="text-black flex items-center text-left space-x-4 mb-6">
        {bot && (
          <>
        <div className="flex flex-col space-y-4">

      <div className="flex items-center gap-1">
          <ChevronRight 
          className="text-black hover:text-gray-500" 
          onClick={() => setBotdetailsOpen(false)}
          />
        <h2 className="text-md text-black font-mono">Character Details</h2>
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-2">
   
      <div>
        <h3 className="text-sm text-gray-500 font-medium">Name</h3>
        <p className="text-sm text-gray-700">{bot.name}</p>
      </div>


      <div>
        <h3 className="text-sm text-gray-500 font-medium">Description</h3>
        <p className="text-sm text-gray-700">{bot.description || "No description provided."}</p>
      </div>


      <div>
        <h3 className="text-sm text-gray-500 font-medium">Overview</h3>
        <p className="text-sm text-gray-700">{bot.overview || "No overview available."}</p>
      </div>

      <div>
        <h3 className="text-sm text-gray-500 font-medium">Gender</h3>
        <p className="text-sm text-gray-700">{bot.gender || "Unspecified"}</p>
      </div>
    </div>
    </div>
          </>
        )}
      </div>
    </div>

   {/* chat history */}
   <div
      className={`fixed top-18 right-0 h-screen w-[290px] bg-white p-4 border-l border-gray-200 transition-transform duration-300 z-50 shadow-md ${
        historyOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-1 mb-2  shrink-0">
          <ChevronRight
            className="text-black hover:text-gray-500 cursor-pointer"
            onClick={() => setHistoryOpen(false)}
          />
          <h2 className="text-md text-black font-mono">Chat History</h2>
        </div>


        <div className="flex-1 overflow-y-auto px-2 space-y-2">
          {messages &&
            [...messages].reverse().map((msg, index) =>
              msg?.text ? (
                <div key={index} className="py-2 border-b border-gray-100">
                  <p className="text-sm text-gray-600 font-semibold">
                    {msg.sender === "user" ? "You" : bot?.name || "Bot"}
                  </p>
                  <p className="text-sm text-gray-800">{msg.text}</p>
                </div>
              ) : null
            )}
        </div>
      </div>
    </div>

    {/* persona */}
    <div
      className={`fixed top-18 right-0 h-screen w-[290px] bg-white p-4 border-l border-gray-200 transition-transform duration-300 z-50 shadow-md ${
        personasOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="flex flex-col h-full">
 
        <div className="flex items-center gap-1 mb-4 shrink-0">
          <ChevronRight
            className="text-black hover:text-gray-500 cursor-pointer"
            onClick={() => setPersonasOpen(false)}
          />
          <h2 className="text-md text-black font-mono">Personas</h2>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-4 mb-25">
          {Personas?.map((pers, index) => {
            const isSelected =
              pers.name === currPersona.userName &&
              pers.description === currPersona.userDesc;

            return (
          <div
            key={index}
            className={`flex flex-col justify-between bg-white border rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all duration-300 ease-in-out
          ${isSelected 
            ? "border-blue-200 shadow-[0_0_10px_2px_rgba(59,130,246,0.15)] backdrop-blur-sm" 
            : "border-gray-200"}`}

          >
            {/* Header */}
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="text-base font-semibold text-gray-900 tracking-tight">
                  {pers.name}
                </h3>
                <p className="text-sm text-gray-600 mt-1">{pers.description}</p>
              </div>
              {isSelected && (
                <span className="text-xs px-2 py-0.5 bg-blue-10 font-medium ml-2 animate-pulse">
                  ✅ 
                </span>
              )}
            </div>

            {/* Buttons */}
            <div className="flex justify-end items-center gap-2 mt-4">
              <button
                onClick={() => handleSetPersona(pers.name, pers.description)}
                className="px-4 py-1.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
              >
                Set
              </button>

              {!pers.default && (
                <button
                  onClick={() => handleDeletePersona(pers.id)}
                  disabled={isDisabled}
                  title="Delete this persona"
                  className={`relative group flex items-center justify-center px-3 py-1.5 text-sm rounded-lg transition
                    ${isDisabled 
                      ? "bg-red-300 cursor-not-allowed text-white" 
                      : "bg-red-500 hover:bg-red-600 text-white"
                    }`}
                >
                  <Trash2 className="w-4 h-4" />
                  
                </button>
              )}
            </div>
          </div>

            );
          })}
        </div>
      </div>
    </div>



    {personasOpen && (
  <div
    className="fixed inset-0 z-30 duration-300 "
    onClick={() =>{ 
      setPersonasOpen(false);
    }}
  />
)}

{historyOpen && (
  <div
    className="fixed inset-0 z-30 duration-300 "
    onClick={() =>{ 
      setHistoryOpen(false);
    }}
  />
)}

{botdetailsOpen && (
  <div
    className="fixed inset-0 z-30 duration-300 "
    onClick={() =>{ 
      setBotdetailsOpen(false);
    }}
  />
)}

{botbarOpen && (
  <div
    className="fixed inset-0 z-30 bg-neutral-50/50 transition-opacity duration-300 md:hidden"
    onClick={() =>{ 
      setBotbarOpen(false)
      setBotdetailsOpen(false);
      setHistoryOpen(false);
      setPersonasOpen(false);
    }}
  />
)}

    {/* Main Content */}
<div className={`transition-all duration-300 relative  overflow-x-hidden ${sidebarOpen ? "md:ml-[270px]" : ""}`}>
<div className="relative">
<header
  className={`fixed top-0 left-0 z-40 flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg  transition-all duration-300 
    w-full ${sidebarOpen ? "md:ml-[270px] md:w-[calc(100%-270px)]" : ""}
`}
>
  <div className="flex items-center gap-3 text-lg font-bold transition-transform duration-300 ease-in-out">
    {!sidebarOpen && (
      <span
        className="cursor-pointer text-white hover:text-gray-200 transition-all duration-300"
        onClick={() => {
          setSidebarOpen(true);
          setBotbarOpen(false);
          setHistoryOpen(false);
          setBotdetailsOpen(false);
          setPersonasOpen(false);
        }}
      >
        ☰
      </span>
    )}
    <span
      className={`text-3xl font-bold tracking-wide ${sidebarOpen ? "ml-7 md:ml-0" : ""} cursor-pointer -mt-1`}
    >
      persona.ai
    </span>
  </div>

  <div className="flex items-center justify-center gap-2">
    <Button
      onClick={() => {
        setBotbarOpen(false);
        setCallActive(true);
      }}
      className="h-10 w-10 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 shadow hover:brightness-110 transition-all duration-300"
    >
      <Phone className="w-7 h-7 text-white fill-current" />
    </Button>

    <Button
      onClick={() => {
        setBotbarOpen(prev => !prev)
        setHistoryOpen(false);
        setBotdetailsOpen(false);
        setSidebarOpen(false);
        setPersonasOpen(false);
      }}
      className="h-10 w-10 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 shadow hover:brightness-110 transition-all duration-300"
    >
      <Ellipsis className="w-7 h-7 text-white fill-current" />
    </Button>
  </div>
</header>

  </div>

{callActive && (
  
  <div className="fixed inset-0 z-50 flex items-center justify-center">

    <div className="absolute inset-0 bg-[url('/blurred-pattern.jpg')] bg-cover bg-center blur-sm" />
    <div className="absolute inset-0 bg-black/70" />


    <div className="relative z-10 p-6 animate-fadeIn ...">
    <div className="relative z-10 p-6 bg-white rounded-2xl shadow-2xl max-w-sm w-full text-center space-y-5">

      <img
        src={bot.avatar}
        alt={bot.name}
        className="w-24 h-24 mx-auto rounded-full shadow-md object-cover"
      />

 
      <h2 className="text-xl font-semibold text-gray-800">{bot.name}</h2>
      <p className="text-gray-500 text-sm">{callState}</p>

      
      <div className="flex justify-center gap-4 mt-4">
        <Button
          className="bg-gray-200 text-gray-800 hover:bg-gray-300"
          onClick={() => {
            disableMic();
          }}
        >
          Mute
        </Button>

         <Button
          className="bg-blue-500 text-white hover:bg-blue-600"
          onClick={() => {
            if (!recognitionInProgress) {
              stopAudio();
              handleCallClick(); 
            }
          }}
        >
          <Mic className="w-5 h-5 mr-2" />
          Talk
        </Button>

        <Button
          variant="destructive"
          className="bg-red-600 hover:bg-red-700 text-white"
          onClick={() => {
            setCallActive(false);
            stopAudio();
            disableMic();
          }}
        >
          <Phone className="w-5 h-5 rotate-135 mr-2" />
          End Call
        </Button>
      </div>
    </div>
  </div>
  </div>
)}


      {/* Chat Section */}
      {bot ? (
        <div className="flex flex-col h-screen items-center ">
         <div className="w-19/20 max-w-3xl flex flex-col flex-grow mt-20 pb-24 ">
          {/* Bot Info */}
          <div className="flex flex-col items-center text-center space-y-3 mb-6">
          <img
            src={bot.avatar || 'https://loremflickr.com/600/400/cat.jpg'} // fallback image
            alt={bot.name}
            className="text-black w-24 h-24 rounded-full object-cover shadow-lg"
          />
            <h2 className="text-black text-2xl font-bold">{bot.name}</h2>
            <p className="text-gray-500 max-w-md">{bot.description}</p>
          </div>
  
          {/* Messages */}
          <div className="flex flex-col gap-4 flex-grow min-h-0 overflow-y-auto pb-20 px-2">
          {messages?.map((msg, index) => (
            msg?.text && (
              <div
                key={index}
                className={`rounded-2xl px-4 py-2 max-w-[75%] text-sm md:text-base break-words ${
                  msg.sender === "user"
                    ? "self-end bg-gray-100 text-gray-800"
                    : "self-start text-gray-800"
                }`}
              >
                    {msg.sender !== "user" && (
                    <div className="mt-2 flex items-center justify-start gap-1">
                      <div>
                      <Avatar className="text-black w-5 h-5 rounded-full object-cover shadow-lg">
                        <AvatarImage src={bot.avatar} alt={bot.name} />
                        <AvatarFallback>CN</AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="group relative p-1 rounded-full cursor-pointer bg-white shadow-md hover:bg-blue-100 hover:shadow-lg transform transition-all duration-300 ease-out hover:scale-110">
                      {PlayingIndex === index ? (
                      <PauseIcon className="w-4 h-4 text-blue-500 group-hover:text-blue-600 transition-colors duration-300" 
                                onClick={() => stopAudio()}
                      />
                        ) : (
                      <PlayIcon className="w-4 h-4 text-blue-500 group-hover:text-blue-600 transition-colors duration-300" 
                                onClick={() => playTTS(msg.text,index)}
                      />
                       )}
                    </div>
                    </div>
                    )}
                {msg.text}
            </div>
          )))}

            {isTyping && (
              <div className="self-start bg-gray-100 text-black px-4 py-2 rounded-xl max-w-[70%]">
                Typing...
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>
        </div>
      ) : (
        <div className="flex flex-col items-center mt-40 space-y-4">
          <div className="text-gray-400">Loading Character...</div>
        </div>
      )}
  
      {/* Input Bar */}
      {bot && (
        <div
          className={`text-black fixed bottom-5 left-0 right-0 z-30 px-4 transition-all duration-300 ${
            sidebarOpen ? "md:ml-[250px]" : ""
          }`}
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center gap-3 px-4 py-2 border border-gray-300 rounded-full shadow-md bg-white max-w-3xl w-full">
            <button
              onClick={handleMicClick}
              className="relative w-10 h-10 flex items-center justify-center text-indigo-600 bg-white border border-gray-300 rounded-full shadow-md hover:bg-indigo-50 hover:text-indigo-700 transition-all duration-300 group"
              aria-label="Start Voice Input"
            >
              <Mic className="w-5 h-5" />
              <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-black text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                Start Voice Input
              </span>
            </button>

  
              <input
                type="text"
                placeholder="What's on your mind?"
                className="flex-grow px-3 py-2 text-sm md:text-base outline-none border-none bg-transparent"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
  
              <button
                onClick={sendMessage}
                className="text-gray-600 text-2xl hover:text-blue-500 transition"
                aria-label="Send message"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
  
  

  );
};

export default App;
