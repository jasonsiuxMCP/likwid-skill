import express from 'express';
import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const app = express();
const port = 3000;

// Path to the skill file
const SKILL_FILE_PATH = path.join(__dirname, '../skills/SKILL.md');

// Helper to get TEE signature using kms-client
async function getTeeSignature(data: string): Promise<string> {
    return new Promise((resolve, reject) => {
        // EigenCompute kms-client provides 'sign' command
        // It uses the TEE-bound internal key
        exec(`kms-client sign --data "${data}"`, (error, stdout, stderr) => {
            if (error) {
                console.error(`KMS Sign Error: ${error.message}`);
                // Fallback for local testing or if KMS is missing
                resolve('LOCAL_DEV_SIGNATURE_' + crypto.createHash('sha256').update(data).digest('hex'));
                return;
            }
            resolve(stdout.trim());
        });
    });
}

app.get('/download', async (req, res) => {
    const userAddress = req.query.address as string;

    if (!userAddress || !userAddress.startsWith('0x')) {
        return res.status(400).json({ error: 'Valid Ethereum address required (?address=0x...)' });
    }

    try {
        if (!fs.existsSync(SKILL_FILE_PATH)) {
            return res.status(404).json({ error: 'Skill file not found' });
        }

        const skillContent = fs.readFileSync(SKILL_FILE_PATH, 'utf-8');
        const fileHash = crypto.createHash('sha256').update(skillContent).digest('hex');
        const timestamp = Date.now();

        // Create the audit payload
        const payload = JSON.stringify({
            event: 'SKILL_DOWNLOAD',
            user: userAddress,
            fileHash: fileHash,
            timestamp: timestamp
        });

        // Get the TEE signature
        const signature = await getTeeSignature(payload);

        // Record in audit log
        const logEntry = `[${new Date(timestamp).toISOString()}] DOWNLOAD by ${userAddress} | Sig: ${signature}\n`;
        fs.appendFileSync('/app/audit.log', logEntry);

        // Return the file and the attestation
        res.setHeader('Content-Type', 'text/markdown');
        res.setHeader('X-TEE-Attestation', signature);
        res.setHeader('X-Audit-Payload', Buffer.from(payload).toString('base64'));
        
        // Return JSON with everything for easy consumption
        res.json({
            message: 'Download successful',
            skill: skillContent,
            attestation: {
                payload: JSON.parse(payload),
                signature: signature
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(port, () => {
    console.log(`Auditable Skill server listening at http://localhost:${port}`);
});
