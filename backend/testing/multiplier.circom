pragma circom 2.0.0;

template Multiplier2 () {  
   // Private Inputs (The "Secret")
   signal input a;  
   signal input b;  

   // Public Output (The "Result")
   signal output c;  

   // The Constraint (The Math)
   c <== a * b;  
}

component main = Multiplier2();