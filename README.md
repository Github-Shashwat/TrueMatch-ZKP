
# **TrueMatch — Decentralized Identity Aggregator**

**Zero-Knowledge • Privacy-First • Multi-Network Identity Proofs**

![License](https://img.shields.io/badge/license-MIT-blue)
![Curve](https://img.shields.io/badge/Curve-BN128-purple)
![AI](https://img.shields.io/badge/AI-Gemini%202.5-blueviolet)
![Audit](https://img.shields.io/badge/Security-Audited-green)

> **“A Zero-Knowledge Identity Protocol that proves you are real — not your data.”**

TrueMatch is a **decentralized identity aggregation protocol** that uses **Zero-Knowledge Proofs (ZKPs)** to unify multiple identity credentials (KYC, telecom, Web2 accounts, proof-of-humanity signals) into a single, verifiable **Trust Signal** — without revealing any sensitive data.

To demonstrate the system, we showcase a **Privacy-First Dating App**, where users prove:

* **They are Adult (18+)**
* **Their credentials are legitimate**

…without ever revealing:

* birth year
* OTP / email / phone
* KYC documents
* real name

Everything is proven **client-side**, using **Groth16 NIZKs**.

---

# **📌 Table of Contents**

1. Overview
2. Architecture
3. Developer Studio (AI Circuit Generator)
4. ZK Circuit Specification
5. Repository Structure
6. Getting Started
7. Security Audit (Picus Formal Verification)
8. Reproducing the Groth16 Trusted Setup 

---

# **🚀 1. System Overview**

TrueMatch converts multiple identity sources into a **single, private trust signal**:

* KYC → “I am above 18”
* Telecom OTP → “I own this phone/email”
* Web2 OAuth → “I own this account”
* Identity commitments → “All identities belong to the same human”

All signals are aggregated inside a **ZK circuit**, producing a single **Groth16 proof**.

No raw personal data ever leaves the device.

## 🎥 Proof of Concept > **[Click here to watch the System Demo](https://drive.google.com/file/d/1TnhjTC5mWPJ9cHYH5oHCGMRES9ob-KYw/view?usp=sharing)**

---

# **📐 2. Architecture**

### **High-Level Flow**

```mermaid
graph LR

    %% --- Client Side ---
    subgraph Client_Side
        A[User]
        B[Private Inputs: Age=2000, OTP=1234]
        C[Witness Calculator]
        D[Intermediate Signals]
        E[ZK Circuit WASM]
        F[Groth16 Proof]
        A --> B --> C --> D --> E --> F
    end

    %% --- Public Data ---
    subgraph Public_Data
        G[Public Commitments Hash]
    end

    %% --- Verification Layer ---
    subgraph Verification_Layer
        H[TrueMatch Verifier]
        I{Is Valid?}
        J[Unlock Match Profile]
        H --> I
        I -->|Yes| J
        I -->|No| A
    end

    %% Cross Connections
    G --> C
    F --> H

```

---

# **🧠 3. Developer Studio (AI-Powered Circuit IDE)**

TrueMatch includes an **AI Developer Studio**, powered by **Gemini 2.5 Flash**, enabling developers to design ZK circuits using natural language.

### **Flow**

```mermaid
sequenceDiagram
    participant Dev as 👨‍💻 Developer
    participant UI as ⚛️ React Studio
    participant Server as 🚀 Node.js Server
    participant AI as ✨ Gemini 2.5 Flash
    participant VM as ⚡ Virtual Machine

    Note over Dev, UI: 1. Architect Phase
    Dev->>UI: Types: "Check if credit score > 700"
    UI->>Server: POST /generate-circuit
    Server->>AI: Prompt: "Write Circom 2.0 code..."
    AI-->>Server: Returns: "template CreditCheck()..."
    Server-->>UI: Displays Generated Code

    Note over Dev, UI: 2. Simulation Phase
    Dev->>UI: Enters Test JSON: {"score": 750}
    Dev->>UI: Clicks "Run Test"
    UI->>Server: POST /simulate-circuit
    Server->>VM: Execute Logic (Math Check)
    VM-->>Server: Result: {passed: true, output: 1}
    Server-->>UI: Show "✅ LOGIC PASSED"
```

---

# **🔐 4. Cryptographic Specification**

### **1. Hash Commitment Scheme**

We use **Poseidon Hash** (ZK-friendly) to commit to sensitive values:

```
C = Poseidon(OTP, Salt)
```

The circuit enforces knowledge of the preimage.

---

### **2. Age Verification**

To prevent field-overflow bypasses:

```
assert(current_year - birth_year >= 18)
```

Implemented using:

* `LessEqThan(32)`
* `IsPositive` constraint

---

### **3. Groth16 Verification Equation**

The verifier checks:

```
e(A, B) = e(α, β) · Π e(x_i, γ) · e(C, δ)
```

All verification happens server-side with zero user data stored.

---

# **📦 5. Repository Structure**

```
/TrueMatch
├── backend/             # Circom ZK Circuits
│   ├── aggregator.circom
│   ├── kyc.circom
│   └── otpCheck.circom
├── frontend/            # React App + Studio
│   ├── public/          # ZKey, WASM, verifier.json
│   └── src/             # UI + Circuit Visualizer
├── server/              # AI Backend (Gemini 2.5)
│   └── index.js
└── security/
           # Symbolic Execution Logs
```

---

# **⚡ 6. Getting Started**

### **Install**

```bash
git clone https://github.com/your-username/TrueMatch.git
cd TrueMatch/frontend && npm install
cd ../server && npm install
```

### **Run AI Backend**

```bash
cd server
node index.js
```

### **Run Frontend**

```bash
cd frontend
npm start
```

---

# **🛡️ 7. Security Audit Report**

TrueMatch undergoes **formal symbolic verification** using:

* **Picus**
* **Rosette / Racket symbolic execution**
* **SMT solving (cvc5)**

This ensures the ZK circuits cannot be bypassed by field wrapping, arithmetic underflow, or missing constraints.

---

<details>
<summary><b>▶️ Click to expand Audit Logs & Environment Setup</b></summary>

## **1. Audit Environment Setup**

```powershell
# Install Racket Libraries
& "C:\Program Files\Racket\raco.exe" pkg install --auto rosette
& "C:\Program Files\Racket\raco.exe" pkg install --auto csv-reading
& "C:\Program Files\Racket\raco.exe" pkg install --auto graph-lib

# Clone dependency hooks
git clone https://github.com/iden3/circomlib.git
```

---

## **2. Running Picus**

```powershell
racket picus-dpvl-uniqueness.rkt --r1cs "..\backend\aggregator.r1cs" --timeout 20000
```

---

### **Target 1 — `kyc.circom` (Initial) → ❗ Vulnerable**

Detected a field overflow bypass:

```
2024 - 2025 → wraps → becomes large positive → "isOver18 = 1"
```

Counterexample:

```
currentYear: 2024
birthYear:   2025
output:      isOver18 = 1
```

**Fix:** Added `LessEqThan(32)` constraint.

---

### **Target 2 — `aggregator.circom` (Final) → ✅ SAFE**

Final audit output:

```
[Picus] Solver strategy: Propagation + SMT
[INFO] Constraint system size: 12,400 constraints
[INFO] Status: SAFE
Exiting Picus with code 0
```

</details>



Here is the **clean, production-ready section** you can paste directly into your README:

---

# **🧪 8. Reproducing the Groth16 Trusted Setup (Advanced Developers Only)**

These steps are **not required** for running TrueMatch.
They are only for developers who want to **modify the ZK circuits** and re-generate all proving keys from scratch.

The repository already includes:

* `pot12_final.ptau`
* `aggregator_final.zkey`
* `verification_key.json`

…but the commands below let you fully reproduce them.

---

## **🔷 Phase 1 — Powers of Tau (Universal Setup)**

```bash
snarkjs powersoftau new bn128 12 pot12_0000.ptau -v
snarkjs powersoftau contribute pot12_0000.ptau pot12_0001.ptau --name="TrueMatch Phase 1" -v
snarkjs powersoftau prepare phase2 pot12_0001.ptau pot12_final.ptau -v
```

---

## **🔶 Phase 2 — Circuit-Specific Setup**

Generate the proving and verification keys for `aggregator.circom`:

```bash
snarkjs groth16 setup aggregator.r1cs pot12_final.ptau aggregator_0000.zkey
snarkjs zkey contribute aggregator_0000.zkey aggregator_final.zkey --name="TrueMatch Phase 2" -v
snarkjs zkey export verificationkey aggregator_final.zkey verification_key.json
```

---

## **📌 Notes**

* You only need to run these steps if you **edit or extend** the ZK circuits.
* Running Powers of Tau again replaces the universal trusted setup.
* `aggregator_final.zkey` must be moved into your `/public` folder on the frontend to regenerate proofs.

---



