pragma circom 2.0.0;

include "node_modules/circomlib/circuits/comparators.circom";

template AgeCheck() {
    // 1. Private Input: The user's secret
    signal input birthYear;

    // 2. Public Input: The current date (passed by the Verifier)
    signal input currentYear;

    // 3. Output: 1 if valid, 0 if invalid (optional, usually we just constrain)
    signal output isOver18;

    // --- LOGIC ---

    // A. SAFETY CHECK: Ensure birthYear <= currentYear
    // We use "LessEqThan" with 32 bits (enough for years like 2024)
    component saneYear = LessEqThan(32); 
    saneYear.in[0] <== birthYear;
    saneYear.in[1] <== currentYear;
    
    // Enforce it! If birthYear > currentYear, the proof fails immediately.
    saneYear.out === 1; 

    // B. AGE CHECK: Calculate age and check threshold
    signal age;
    age <== currentYear - birthYear;

    // We check if age >= 18 using "GreaterEqThan"
    component ageCheck = GreaterEqThan(32);
    ageCheck.in[0] <== age;
    ageCheck.in[1] <== 18;

    // Output the result
    isOver18 <== ageCheck.out;
    
    // CONSTRAINT: The user MUST be over 18.
    // If you remove this line, the circuit just calculates age but doesn't ENFORCE it.
    isOver18 === 1;
}

//component main = AgeCheck();