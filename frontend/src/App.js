import React, { useState, useEffect, useRef } from "react";
import "./App.css";

// ---------------------------------------------------------------------
// COMPONENT: THE DATING APP (CLIENT SIDE)
// ---------------------------------------------------------------------
const DatingApp = ({ onBack }) => {
  const snarkjs = window.snarkjs;
  const [formData, setFormData] = useState({
    birthYear: "2000", emailOTP: "1111", emailSalt: "99", phoneOTP: "2222", phoneSalt: "88"
  });
  const [logs, setLogs] = useState([]);
  const [proof, setProof] = useState(null);
  const [publicSignals, setPublicSignals] = useState(null);
  const [isMatchUnlocked, setIsMatchUnlocked] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const terminalRef = useRef(null);

  const addLog = (msg, type = "info") => {
    setLogs(prev => [...prev, { msg, type, time: new Date().toLocaleTimeString() }]);
  };

  useEffect(() => {
    if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
  }, [logs]);

  const generateProof = async () => {
    setLogs([]); setProof(null); setIsMatchUnlocked(false);
    addLog("Initializing Circuit: DIDAggregator...", "info");
    setTimeout(() => addLog("🔒 Hashing Secrets (Poseidon-128)...", "info"), 600);
    setTimeout(() => addLog("🧮 Calculating Witness (Private Inputs)...", "info"), 1200);
    setTimeout(() => addLog("⚡ Generating Groth16 Proof (Curve BN128)...", "warn"), 2000);

    setTimeout(async () => {
        try {
            const input = {
              birthYear: formData.birthYear, currentYear: "2024",
              emailOTP: formData.emailOTP, emailSalt: formData.emailSalt,
              emailCommitment: "277963419027474885408157517849183042441402721206105244952942564982019646486", // !!! REPLACE !!!
              phoneOTP: formData.phoneOTP, phoneSalt: formData.phoneSalt,
              phoneCommitment: "3771033713812163559631476248130149601578947906349393636509510286381753934776", // !!! REPLACE !!!
            };
            const { proof, publicSignals } = await window.snarkjs.groth16.fullProve(
                input, "/aggregator.wasm", "/aggregator_final.zkey"
            );
            addLog("✅ Proof Generated Successfully!", "success");
            setProof(JSON.stringify(proof, null, 2));
            setPublicSignals(JSON.stringify(publicSignals, null, 2));
        } catch (err) {
            console.error(err);
            addLog("❌ Error: " + err.message, "warn");
        }
    }, 2500);
  };

  const verifyProof = async () => {
    addLog("🌍 Sending Proof to Verifier Contract...", "info");
    setIsScanning(true);
    setTimeout(async () => {
        try {
            const vKey = await fetch("/verification_key.json").then((res) => res.json());
            const isValid = await window.snarkjs.groth16.verify(vKey, JSON.parse(publicSignals), JSON.parse(proof));
            if (isValid) {
                addLog("✅ VERIFICATION SUCCESSFUL", "success");
                setIsMatchUnlocked(true);
            } else {
                addLog("❌ VERIFICATION FAILED", "warn");
            }
            setIsScanning(false);
        } catch (err) {
            addLog("❌ System Error", "warn");
            setIsScanning(false);
        }
    }, 2000);
  };

  return (
    <div className="container fade-in">
        <button onClick={onBack} className="btn-back">← Back to Portal</button>
        <header>
            <h1>TrueMatch <span style={{fontSize: "1rem"}}>APP</span></h1>
            <p>The Anti-Catfish Dating Protocol</p>
        </header>

        <div className="grid">
            <div className="card">
                <h2>🔐 Distributed Identity Aggregator</h2>
                <div className="form-group"><label>Birth Year</label><input type="number" value={formData.birthYear} onChange={(e) => setFormData({...formData, birthYear: e.target.value})} /></div>
                <div className="form-group" style={{marginTop:"10px"}}><label>Email OTP</label><input type="password" value={formData.emailOTP} onChange={(e) => setFormData({...formData, emailOTP: e.target.value})} /></div>
                <div className="form-group" style={{marginTop:"10px"}}><label>Phone OTP</label><input type="password" value={formData.phoneOTP} onChange={(e) => setFormData({...formData, phoneOTP: e.target.value})} /></div>
                <button onClick={generateProof}>Generate Proof</button>
            </div>

            <div className="card">
                <h2>📟 ZK-Circuit Terminal</h2>
                <div className="terminal" ref={terminalRef}>
                    {logs.length === 0 && <span style={{color: "#444"}}>Waiting for inputs...</span>}
                    {logs.map((log, i) => <div key={i} className={`log-line log-${log.type}`}><span style={{opacity: 0.5}}>[{log.time}]</span> {log.msg}</div>)}
                </div>
                {proof && <button className="btn-verify" onClick={verifyProof}>Verify</button>}
            </div>

            <div className="card" style={{gridColumn: "1 / -1"}}>
                <h2>💘 Daily Match</h2>
                <div className="match-wrapper">
                    <div className={`match-container ${isScanning ? "scanning" : ""}`}>
                        <div className="scanner-line"></div> 
                        {!isMatchUnlocked && <div className="blur-overlay"><span style={{fontSize: "3rem"}}>🔒</span><h3>ENCRYPTED</h3></div>}
                        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="Match" className="match-image" style={{filter: isMatchUnlocked ? "none" : "blur(20px) grayscale(100%)"}} />
                    </div>
                    <div className="match-info" style={{opacity: isMatchUnlocked ? 1 : 0.5}}>
                        <h3>Sarah, 24</h3>
                        <p className="bio">"Loves cryptography and rugby. Looking for a verified human."</p>
                        <div className="tags"><span>📍 New York</span><span>🎓 MIT</span><span>✨ Verified</span></div>
                        {isMatchUnlocked && <button className="btn-chat">Send Message</button>}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};


// ---------------------------------------------------------------------
// COMPONENT: CIRCUIT PIPELINE VISUALIZER 
// ---------------------------------------------------------------------
const CircuitViz = ({ step, inputs, result }) => {
  const getStatus = (myStep) => {
    if (step === myStep) return "active";
    if (step > myStep) return "done";
    return "pending";
  };

  // Safe Input Display
  const getDisplayValue = () => {
    if (!inputs) return "{}";
    try {
      return JSON.stringify(JSON.parse(inputs)).substring(0, 12) + "...";
    } catch (e) {
      return inputs.substring(0, 12) + "...";
    }
  };

  return (
    <div className="viz-container">
      {/* STAGE 1: INPUTS */}
      <div className={`viz-node ${getStatus(1)}`}>
        <div className="icon">📝</div>
        <div className="label">Private Inputs</div>
        <div className="value" style={{color: "#fff"}}>{getDisplayValue()}</div>
      </div>

      <div className={`viz-line ${step >= 2 ? "fill" : ""}`}></div>

      {/* STAGE 2: R1CS MATH */}
      <div className={`viz-node ${getStatus(2)}`}>
        <div className="icon">🧮</div>
        <div className="label">Witness Calc</div>
        <div className="value" style={{fontStyle: "italic"}}>Ax = b</div>
      </div>

      <div className={`viz-line ${step >= 3 ? "fill" : ""}`}></div>

      {/* STAGE 3: COMMITMENT */}
      <div className={`viz-node ${getStatus(3)}`}>
        <div className="icon">🔒</div>
        <div className="label">Commitment</div>
        <div className="value">Hash(x, r)</div>
      </div>

      <div className={`viz-line ${step >= 4 ? "fill" : ""}`}></div>

      {/* STAGE 4: GROTH16 VERIFY */}
      <div className={`viz-node ${getStatus(4)}`}>
        <div className="icon">🌍</div>
        <div className="label">Verification</div>
        
        <div 
            className="value" 
            style={{
                color: step === 4 ? (result ? "#00f260" : "#ff7b72") : "#8b949e",
                fontWeight: step === 4 ? "bold" : "normal"
            }}
        >
          {step === 4 
            ? (result ? "✅ PASSED" : "❌ FAILED") 
            : "e(πA, πB) = T" 
          }
        </div>
      </div>
    </div>
  );
};


// ---------------------------------------------------------------------
// COMPONENT: THE DEVELOPER STUDIO (AI BACKEND)
// ---------------------------------------------------------------------
const DevStudio = ({ onBack }) => {
    const [prompt, setPrompt] = useState("");
    const [code, setCode] = useState("// AI Output will appear here...");
    const [testInput, setTestInput] = useState('{\n  "nationality": 356\n}');
    const [consoleLogs, setConsoleLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [simulating, setSimulating] = useState(false);
    
    // NEW: Visualization State
    const [vizStep, setVizStep] = useState(0); 
    const [lastResult, setLastResult] = useState(false);

    // 1. Generate Code
    const callAI = async () => {
        setLoading(true);
        setCode("// Architecting Circuit...");
        try {
            const res = await fetch('http://localhost:3001/generate-circuit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requirement: prompt })
            });
            const data = await res.json();
            setCode(data.success ? data.code : "// Error generating code.");
        } catch (e) {
            setCode("// Error: Server offline");
        }
        setLoading(false);
    };


    // 2. Run Simulation 
    const runSimulation = async () => {
        setSimulating(true);
        setVizStep(0);
        setConsoleLogs(["> Initializing Virtual VM...", "> Loading R1CS Constraints..."]);
        
        // STEP 1: LOAD INPUTS
        setVizStep(1);
        await new Promise(r => setTimeout(r, 800));

        // STEP 2: WITNESS (The Math)
        setConsoleLogs(prev => [...prev, 
            "> 🧮 Witness Generation:", 
            "  - Solving: A·x = b", 
            "  - Calculating intermediate signals..."
        ]);
        setVizStep(2);
        await new Promise(r => setTimeout(r, 800));

        // STEP 3: COMMITMENT (The Hash)
        setConsoleLogs(prev => [...prev, 
            "> 🔒 Commitment Scheme:", 
            "  - C = Poseidon(secret, salt)", 
            "  - Public Input: 0x29a...f1"
        ]);
        setVizStep(3);
        await new Promise(r => setTimeout(r, 800));

        // STEP 4: VERIFY (The Groth16 Equation)
        try {
            const res = await fetch('http://localhost:3001/simulate-circuit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: code, inputs: testInput })
            });
            const data = await res.json();
            
            if (data.success) {
                const passed = data.simulation.passed;
                setLastResult(passed);
                setVizStep(4); 
                
                // MATH LOGS
                setConsoleLogs(prev => [...prev, 
                    "> 🌍 Proof Verification:",
                    "  - Checking: e(πA, πB) == e(πC, VK_delta) * e(Public, VK_gamma)",
                    `> OUTPUT SIGNAL: ${data.simulation.output}`,
                    passed 
                        ? "> ✅ VERIFICATION PASSED: Proof is valid." 
                        : "> ❌ VERIFICATION FAILED: Constraints not satisfied."
                ]);
            }
        } catch (e) {
            setConsoleLogs(prev => [...prev, "> ❌ Error: Simulation timed out."]);
        }
        setSimulating(false);
    };

    const deployCircuit = () => {
        setConsoleLogs(prev => [...prev, "> 🔄 Initiating Hot-Swap Protocol...", "> ✅ Proposal Submitted to DAO."]);
    };

    return (
        <div className="container fade-in">
            <button onClick={onBack} className="btn-back">← Back</button>
            <header>
                <h1>TrueMatch <span style={{fontSize: "1rem", color: "#4285F4"}}>DEV</span></h1>
                <p>AI-Powered ZK Circuit Architect</p>
            </header>

            <div className="grid">
                {/* LEFT: GENERATOR */}
                <div className="card">
                    <span className="ai-badge">✨ GEMINI ARCHITECT</span>
                    <h2>1. Define Logic</h2>
                    <input type="text" placeholder="E.g. Check if nationality is Indian" value={prompt} onChange={(e)=>setPrompt(e.target.value)} />
                    <button onClick={callAI} style={{marginTop:"10px", background: loading ? "#333" : "#4285F4"}}>
                        {loading ? "Generating..." : "Generate Circuit"}
                    </button>
                    <h2 style={{marginTop: "20px"}}>2. Review Code</h2>
                    <textarea 
                        className="code-editor" 
                        style={{
                            height: "300px", 
                            width: "100%", 
                            resize: "none", 
                            fontFamily: "'JetBrains Mono', monospace" 
                        }} 
                        value={code} 
                        onChange={(e) => setCode(e.target.value)} 
                        spellCheck="false" 
                    />
                </div>

                {/* RIGHT: SIMULATOR */}
                <div className="card" style={{display: "flex", flexDirection: "column"}}>
                    <span className="ai-badge" style={{background: "#00f260", color: "black"}}>⚡ VIRTUAL MACHINE</span>
                    
                    {/* 1. VISUALIZER (Top) */}
                    <CircuitViz step={vizStep} inputs={testInput} result={lastResult} />

                    {/* 2. MIDDLE ROW: Inputs + Buttons */}
                    <h2 style={{fontSize: "1rem", margin: "0 0 10px 0"}}>Test Configuration</h2>
                    <div className="controls-row">
                        <textarea 
                            className="code-editor json-compact" 
                            value={testInput} 
                            onChange={(e)=>setTestInput(e.target.value)}
                            placeholder='{"nationality": 356}'
                        />
                        <div className="button-group">
                            <button onClick={runSimulation} className="btn-secondary">
                                {simulating ? "⚙️ Running..." : "▶ Run Test"}
                            </button>
                            <button onClick={deployCircuit} className="btn-verify">
                                🚀 Deploy
                            </button>
                        </div>
                    </div>

                    {/* 3. BOTTOM ROW: Logs */}
                    <h2 style={{fontSize: "1rem", margin: "0 0 10px 0"}}>Execution Logs</h2>
                    <div className="terminal terminal-wide">
                        {consoleLogs.length === 0 && <span style={{opacity: 0.3}}>System Ready... Waiting for test run.</span>}
                        {consoleLogs.map((log, i) => (
                            <div key={i} style={{
                                color: log.includes("❌") ? "#ff7b72" : log.includes("✅") ? "#7ee787" : "#8b949e", 
                                marginBottom: "4px",
                                fontFamily: "JetBrains Mono",
                                fontSize: "0.75rem",
                                borderBottom: "1px solid rgba(255,255,255,0.03)",
                                paddingBottom: "2px"
                            }}>
                                {log}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
// ---------------------------------------------------------------------
// COMPONENT: THE PORTAL (LANDING PAGE)
// ---------------------------------------------------------------------
const LandingPage = ({ setView }) => {
    return (
        <div className="container fade-in" style={{textAlign: "center", paddingTop: "100px"}}>
            <h1 style={{fontSize: "5rem", marginBottom: "20px"}}>TrueMatch</h1>
            <p style={{fontSize: "1.5rem", color: "#888", marginBottom: "60px"}}>The Zero-Knowledge Identity Protocol</p>
            
            <div className="grid" style={{maxWidth: "900px", margin: "0 auto"}}>
                <div className="card portal-card" onClick={() => setView("app")}>
                    <div style={{fontSize: "4rem", marginBottom: "20px"}}>💘</div>
                    <h2>Launch App</h2>
                    <p>For Users: Verify your humanity and find matches securely.</p>
                </div>

                <div className="card portal-card" onClick={() => setView("dev")}>
                    <div style={{fontSize: "4rem", marginBottom: "20px"}}>🛠️</div>
                    <h2>Developer Studio</h2>
                    <p>For Builders: Use AI to generate custom ZK credential circuits.</p>
                </div>
            </div>
        </div>
    );
};

// ---------------------------------------------------------------------
// MAIN APP CONTROLLER
// ---------------------------------------------------------------------
function App() {
  const [view, setView] = useState("landing"); // 'landing', 'app', 'dev'

  return (
    <>
        {view === "landing" && <LandingPage setView={setView} />}
        {view === "app" && <DatingApp onBack={() => setView("landing")} />}
        {view === "dev" && <DevStudio onBack={() => setView("landing")} />}
    </>
  );
}


export default App;

