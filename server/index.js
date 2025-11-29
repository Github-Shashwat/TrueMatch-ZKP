require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json());

// !!! REPLACE WITH YOUR API KEY !!!
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 1. GENERATION MODEL (Writes Code)
// 1. GENERATION MODEL (Writes Code)
// 1. GENERATION MODEL (Writes Code)
const coderModel = genAI.getGenerativeModel({ 
    model: "gemini-2.0-flash", 
    systemInstruction: {
        role: "system",
        parts: [{text: `
        You are a Circom 2.0 Expert.
        
        CRITICAL SYNTAX RULES:
        1. NEVER use '==' or '!=' for signal assignment. It will fail to compile.
        2. ALWAYS use 'IsZero()' or 'IsEqual()' templates from circomlib.
        3. ALWAYS include "circomlib/circuits/comparators.circom";
        4. Name the main component input "nationalityCode" if checking nationality.
        
        CORRECT EXAMPLE:
        template Check() {
            signal input in;
            signal output out;
            component isZero = IsZero();
            isZero.in <== in - 356;
            out <== isZero.out;
        }
        
        WRONG EXAMPLE:
        out <== in == 356; // THIS IS BANNED
        `}]
    }
});
// 2. SIMULATION MODEL (Acts as the VM)
const vmModel = genAI.getGenerativeModel({ 
    model: "gemini-2.5-flash", 
    systemInstruction: {
        role: "system",
        parts: [{text: `
        You are a Zero-Knowledge Virtual Machine. 
        I will give you a Circom Circuit and a JSON Input.
        You must LOGICALLY execute the circuit in your head.
        
        Return a JSON object:
        {
            "logs": ["Step 1...", "Step 2..."],
            "output": "1 or 0",
            "passed": true/false
        }
        DO NOT explain. Output JSON ONLY.
        `}]
    }
});

// Endpoint 1: Write Code
app.post('/generate-circuit', async (req, res) => {
    const { requirement } = req.body;
    try {
        const result = await coderModel.generateContent(`Write a Circom circuit for: ${requirement}`);
        let code = result.response.text().replace(/```circom/g, "").replace(/```/g, "").trim();
        res.json({ success: true, code: code });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Endpoint 2: Run Simulation
app.post('/simulate-circuit', async (req, res) => {
    const { code, inputs } = req.body;
    console.log("⚡ Simulating Circuit Logic...");

    try {
        const prompt = `
        CIRCUIT:
        ${code}

        INPUTS:
        ${inputs}

        Execute this. Did it pass?
        `;

        const result = await vmModel.generateContent(prompt);
        const responseText = result.response.text().replace(/```json/g, "").replace(/```/g, "").trim();
        const simulation = JSON.parse(responseText);

        res.json({ success: true, simulation: simulation });
    } catch (error) {
        console.error("Simulation Error:", error);
        res.status(500).json({ success: false, error: "Simulation Failed" });
    }
});

app.listen(3001, () => {
    console.log('🚀 AI Dev Studio running on port 3001');
});