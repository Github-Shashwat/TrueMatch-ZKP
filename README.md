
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
* **They are Human**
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
8. License

---

# **🚀 1. System Overview**

TrueMatch converts multiple identity sources into a **single, private trust signal**:

* KYC → “I am above 18”
* Telecom OTP → “I own this phone/email”
* Web2 OAuth → “I own this account”
* Identity commitments → “All identities belong to the same human”

All signals are aggregated inside a **ZK circuit**, producing a single **Groth16 proof**.

No raw personal data ever leaves the device.

---

# **📐 2. Architecture**

### **High-Level Flow**

```mermaid
graph TD
    subgraph "Client Side (User's Browser)"
        User[👤 User]
        Input[📝 Private Inputs\n(Age: 2000, OTP: 1234)]
        Circuit[⚡ ZK Circuit (WASM)]
        Proof[📜 Groth16 Proof\n(πA, πB, πC)]
        Witness[🧮 Witness Calculator]
    end

    subgraph "Public Data"
        Hashes[🔒 Public Commitments\n(Hash on Server)]
    end

    subgraph "Verification Layer"
        Verifier[🛡️ TrueMatch Protocol]
        Result{✅ Valid?}
        MatchData[💘 Unlock Match Profile]
    end

    User --> Input
    Input --> Witness
    Hashes --> Witness
    Witness -->|Intermediate Signals| Circuit
    Circuit -->|Generate| Proof
    Proof -->|Submit| Verifier
    Verifier -->|Check Math| Result
    Result -- Yes --> MatchData
    Result -- No --> User

    style User fill:#f9f,stroke:#333,stroke-width:2px
    style Circuit fill:#bbf,stroke:#333,stroke-width:2px
    style Verifier fill:#bfb,stroke:#333,stroke-width:2px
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
    └── AUDIT.md         # Symbolic Execution Logs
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

