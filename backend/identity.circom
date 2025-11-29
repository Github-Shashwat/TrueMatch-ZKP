
pragma circom 2.0.0;

// Import the hashing function from the library we just installed
include "node_modules/circomlib/circuits/poseidon.circom";

// template: MerkleTreeInclusionProof
// nLevels: How deep is the tree? (e.g., 20 levels can hold 1 million users)
template MerkleTreeInclusionProof(nLevels) {
    // PUBLIC INPUT: The fingerprint of the whole valid list
    signal input root;

    // PRIVATE INPUTS: Your secret data
    signal input leaf;  // Your unique ID hash
    signal input pathElements[nLevels]; // The "neighbor" hashes needed to climb the tree
    signal input pathIndices[nLevels];  // Are you on the left (0) or right (1)?

    // INTERMEDIATE SIGNALS
    component hashers[nLevels];
    component mux[nLevels];

    signal currentLevelHash[nLevels + 1];
    currentLevelHash[0] <== leaf;

    // LOOP: Climb the tree from your Leaf up to the Root
    for (var i = 0; i < nLevels; i++) {
        // We need a Hasher for this level
        hashers[i] = Poseidon(2);
        
        // We need a "Multiplexer" to swap positions based on pathIndices
        // If index is 0: Input is Left
        // If index is 1: Input is Right
        // Formula: output = (Right - Left)*Index + Left
        
        var left = currentLevelHash[i];
        var right = pathElements[i];
        
        // Enforce the logic: 
        // if index=0, hasher inputs are (left, right)
        // if index=1, hasher inputs are (right, left)
        hashers[i].inputs[0] <== (right - left)*pathIndices[i] + left;
        hashers[i].inputs[1] <== (left - right)*pathIndices[i] + right;

        // The output of this level becomes the input for the next
        currentLevelHash[i + 1] <== hashers[i].out;
    }

    // CONSTRAINT: The final calculated hash MUST match the public Root
    root === currentLevelHash[nLevels];
}

component main {public [root]} = MerkleTreeInclusionProof(2); 
// We use depth 2 for testing (4 users max). In production, you'd use 20.