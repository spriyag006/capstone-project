const crypto = require("crypto");

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const DEV_SECRET = "waste-management-dev-secret-change-me";
let warnedAboutDevSecret = false;

function getAuthSecret() {
    if (process.env.AUTH_SECRET) {
        return process.env.AUTH_SECRET;
    }
    if (!warnedAboutDevSecret) {
        warnedAboutDevSecret = true;
        console.warn("WARNING: AUTH_SECRET is not set; using the development fallback secret.");
    }
    return DEV_SECRET;
}

function base64url(input) {
    return Buffer.from(input).toString("base64url");
}

// Password hashing using Node's built-in scrypt (no extra dependencies).
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    return new Promise((resolve, reject) => {
        crypto.scrypt(password, salt, 64, (error, derivedKey) => {
            if (error) return reject(error);
            resolve(`${salt}:${derivedKey.toString("hex")}`);
        });
    });
}

function isHashedPassword(stored) {
    return typeof stored === "string" && /^[a-f0-9]+:[a-f0-9]+$/i.test(stored) && stored.split(":")[1].length >= 32;
}

function verifyPassword(password, stored) {
    return new Promise((resolve, reject) => {
        if (typeof stored !== "string" || !stored) {
            return resolve(false);
        }

        // Support existing plaintext records so they can be upgraded on login.
        if (!isHashedPassword(stored)) {
            const supplied = Buffer.from(String(password));
            const expected = Buffer.from(stored);
            return resolve(
                supplied.length === expected.length &&
                crypto.timingSafeEqual(supplied, expected)
            );
        }

        const [salt, keyHex] = stored.split(":");
        const expected = Buffer.from(keyHex, "hex");
        crypto.scrypt(password, salt, expected.length, (error, derivedKey) => {
            if (error) return reject(error);
            resolve(
                derivedKey.length === expected.length &&
                crypto.timingSafeEqual(derivedKey, expected)
            );
        });
    });
}

// Compact HMAC-SHA256 signed token (header.payload.signature).
function signToken(user) {
    const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = base64url(JSON.stringify({
        userid: user.userid,
        role: user.role,
        exp: Date.now() + TOKEN_TTL_MS
    }));
    const signature = base64url(
        crypto.createHmac("sha256", getAuthSecret())
            .update(`${header}.${payload}`)
            .digest()
    );
    return `${header}.${payload}.${signature}`;
}

function verifyToken(token) {
    if (typeof token !== "string") {
        return null;
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
        return null;
    }

    const [header, payload, signature] = parts;
    const expected = base64url(
        crypto.createHmac("sha256", getAuthSecret())
            .update(`${header}.${payload}`)
            .digest()
    );

    const suppliedSig = Buffer.from(signature);
    const expectedSig = Buffer.from(expected);
    if (suppliedSig.length !== expectedSig.length ||
        !crypto.timingSafeEqual(suppliedSig, expectedSig)) {
        return null;
    }

    try {
        const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        if (!data.userid || !data.role ||
            typeof data.exp !== "number" || data.exp <= Date.now()) {
            return null;
        }
        return data;
    } catch (error) {
        return null;
    }
}

module.exports = {
    hashPassword,
    isHashedPassword,
    verifyPassword,
    signToken,
    verifyToken
};
