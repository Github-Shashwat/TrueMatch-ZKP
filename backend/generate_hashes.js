const { buildPoseidon } = require("circomlibjs");

async function run() {
    const poseidon = await buildPoseidon();

    // Function to hash inputs exactly like Circom does
    function getHash(otp, salt) {
        // Poseidon accepts an array of inputs
        const hash = poseidon([otp, salt]); 
        // Convert the big integer result to a string
        return poseidon.F.toString(hash);   
    }

    console.log("------------------------------------------");
    console.log("Email Commitment (OTP:1111, Salt:99):");
    console.log(getHash(1111, 99));

    console.log("\nPhone Commitment (OTP:2222, Salt:88):");
    console.log(getHash(2222, 88));
    console.log("------------------------------------------");
}

run();