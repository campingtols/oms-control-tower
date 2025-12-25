import { normalizeYalidineStatus } from "../lib/yalidine/status-mapping";
import { generateDispatchManifestExcel } from "../lib/manifests/generate";

async function main() {
    console.log("Running Core Verification...");

    // 1. Test Normalization
    console.log("1. Testing Status Normalization...");
    const cases: [string, string][] = [
        ["En préparation", "CREATED"],
        ["Expédié", "IN_TRANSIT"],
        ["Echoué", "DELIVERY_FAILED"],
        ["Retourné au vendeur", "RETURNED_TO_SELLER"],
        ["Unknown Status", "IN_TRANSIT"] // Default
    ];

    let failed = false;
    cases.forEach(([input, expected]) => {
        const got = normalizeYalidineStatus(input);
        if (got !== expected) {
            console.error('FAIL: Input "' + input + '" -> Expected ' + expected + ', Got ' + got);
            failed = true;
        } else {
            console.log('PASS: "' + input + '" -> ' + got);
        }
    });

    if (failed) process.exit(1);

    // 2. Test Manifest Generation
    console.log("\n2. Testing Excel Manifest Generation...");
    const data = [
        { Tracking: "YAL-123", Status: "PACKED", Customer: "Test", Phone: "0555", Wilaya: "Alger", COD: 1000 }
    ];
    try {
        const buffer = generateDispatchManifestExcel(data);
        if (buffer.length > 100) {
            console.log("PASS: Excel Buffer generated (" + buffer.length + " bytes)");
        } else {
            console.error("FAIL: Excel Buffer too small");
            process.exit(1);
        }
    } catch (err) {
        console.error("FAIL: Manifest Error", err);
        process.exit(1);
    }

    console.log("\nVERIFICATION SUCCESSFUL: All core tests passed.");
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
