pragma circom 2.0.0;

include "node_modules/circomlib/circuits/poseidon.circom";

// Generalized OTP Checker
// Works for Email OTPs, Phone OTPs, or any "Secret Code" verification
template OTPCheck() {
    signal input otp;        // Private: The code (e.g., 123456)
    signal input salt;       // Private: Randomness
    signal input commitment; // Public: Hash(otp + salt)

    component hasher = Poseidon(2);
    hasher.inputs[0] <== otp;
    hasher.inputs[1] <== salt;

    hasher.out === commitment;
}