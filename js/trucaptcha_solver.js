// TruCaptcha Solver Function
async function solveCaptchaWithTruCaptcha(captchaImageBase64) {
    try {
        const response = await fetch(truCaptchaApi.url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userid: truCaptchaApi.userid,
                apikey: truCaptchaApi.apikey,
                data: captchaImageBase64,
                mode: 'default'  // or 'human' for higher accuracy
            })
        });

        const result = await response.json();

        if (result && result.result) {
            console.log("TruCaptcha solved:", result.result);
            return result.result;
        } else {
            console.error("TruCaptcha error:", result);
            return null;
        }
    } catch (error) {
        console.error("TruCaptcha API error:", error);
        return null;
    }
}

// Function to get captcha image as base64
function getCaptchaImageBase64(pairDOM) {
    try {
        const captchaImg = pairDOM.querySelector('.pigeon-captcha-img');
        if (!captchaImg || !captchaImg.src) {
            return null;
        }

        // Extract base64 from data URL
        const base64 = captchaImg.src.split(',')[1];
        return base64;
    } catch (error) {
        console.error("Error getting captcha image:", error);
        return null;
    }
}

// Auto-solve booking captcha
async function autoSolveBookingCaptcha(pairDOM) {
    const pairId = getPigeonPairId(pairDOM);

    // Only auto-solve if autofillCaptcha is enabled for this pair
    if (!pigeonPairs[pairId].autofillCaptcha) {
        return false;
    }

    updatePigeonStatus(pairDOM, "Solving captcha automatically...");

    // Get captcha image
    const captchaBase64 = getCaptchaImageBase64(pairDOM);
    if (!captchaBase64) {
        updatePigeonStatus(pairDOM, "Failed to get captcha image");
        return false;
    }

    // Solve with TruCaptcha
    const solution = await solveCaptchaWithTruCaptcha(captchaBase64);

    if (solution) {
        // Fill in the captcha input
        const captchaInput = pairDOM.querySelector('.pigeon-captcha-input');
        if (captchaInput) {
            captchaInput.value = solution;
            captchaInput.disabled = false;

            // Trigger submit
            const submitBtn = pairDOM.querySelector('.submit-pigeon-captcha-btn');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.click();
                updatePigeonStatus(pairDOM, "Captcha solved and submitted!");
                return true;
            }
        }
    }

    updatePigeonStatus(pairDOM, "Failed to solve captcha automatically");
    return false;
}
