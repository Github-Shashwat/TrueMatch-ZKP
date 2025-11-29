pragma circom 2.0.0;

include "kyc.circom";      // Your Age Check
include "otpCheck.circom"; // Your Email/Phone Logic

template DIDAggregator() {
    // ------------------------------------
    // 1. KYC INPUTS (Age Check)
    // ------------------------------------
    signal input birthYear;      // Private
    signal input currentYear;    // Public
    
    // ------------------------------------
    // 2. EMAIL INPUTS
    // ------------------------------------
    signal input emailOTP;       // Private
    signal input emailSalt;      // Private
    signal input emailCommitment;// Public
    
    // ------------------------------------
    // 3. PHONE INPUTS
    // ------------------------------------
    signal input phoneOTP;       // Private
    signal input phoneSalt;      // Private
    signal input phoneCommitment;// Public

    // ====================================
    // EXECUTION
    // ====================================

    // A. Verify KYC (Age > 18)
    component kyc = AgeCheck();
    kyc.birthYear <== birthYear;
    kyc.currentYear <== currentYear;

    // B. Verify Email Ownership
    component emailCheck = OTPCheck();
    emailCheck.otp <== emailOTP;
    emailCheck.salt <== emailSalt;
    emailCheck.commitment <== emailCommitment;

    // C. Verify Phone Ownership
    // We reuse the OTPCheck template!
    component phoneCheck = OTPCheck();
    phoneCheck.otp <== phoneOTP;
    phoneCheck.salt <== phoneSalt;
    phoneCheck.commitment <== phoneCommitment;
}

component main {public [currentYear, emailCommitment, phoneCommitment]} = DIDAggregator();