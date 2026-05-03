const API_KEY = '0bb4c47afccf8be59e808ae25a94ed2f';
const BASE_URL = 'https://sheet.gstincheck.co.in/check';

const gstInput = document.getElementById('gst-input');
const verifyBtn = document.getElementById('verify-btn');
const btnText = verifyBtn.querySelector('.btn-text');
const loader = verifyBtn.querySelector('.loader');
const resultSection = document.getElementById('result-section');
const errorMessage = document.getElementById('error-message');

// Result elements
const tradeNameEl = document.getElementById('trade-name');
const legalNameEl = document.getElementById('legal-name');
const gstinDisplayEl = document.getElementById('gstin-display');
const statusEl = document.getElementById('gst-status');
const natureBusinessEl = document.getElementById('nature-business');
const regDateEl = document.getElementById('reg-date');
const taxpayerTypeEl = document.getElementById('taxpayer-type');
const businessTypeEl = document.getElementById('business-type');
const jurisdictionEl = document.getElementById('jurisdiction');
const fullAddressEl = document.getElementById('full-address');
const stateEl = document.getElementById('addr-state');
const districtEl = document.getElementById('addr-district');
const pincodeEl = document.getElementById('addr-pincode');

async function verifyGST() {
    const gstNo = gstInput.value.trim().toUpperCase();
    
    if (!gstNo || gstNo.length !== 15) {
        showError('Please enter a valid 15-digit GST number.');
        return;
    }

    // Reset UI
    clearError();
    setLoading(true);
    resultSection.classList.add('hidden');

    try {
        const url = `${BASE_URL}/${API_KEY}/${gstNo}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.flag === false) {
            showError(result.message || 'Invalid GST number or API error.');
        } else if (result.data) {
            displayResults(result.data);
        } else {
            showError('No information found for this GST number.');
        }
    } catch (error) {
        showError('Network error. Please try again later.');
        console.error('API Error:', error);
    } finally {
        setLoading(false);
    }
}

function displayResults(info) {
    tradeNameEl.textContent = info.tradeNam || info.lgnm || 'N/A';
    legalNameEl.textContent = info.lgnm || 'N/A';
    gstinDisplayEl.textContent = info.gstin || 'N/A';
    
    // Status
    const status = info.sts || 'Unknown';
    statusEl.textContent = status;
    statusEl.className = 'status-badge ' + (status.toLowerCase() === 'active' ? 'active' : 'inactive');

    natureBusinessEl.textContent = (info.nba && info.nba.length > 0) ? info.nba.join(', ') : 'N/A';

    regDateEl.textContent = info.rgdt || 'N/A';
    taxpayerTypeEl.textContent = info.dty || 'N/A';
    businessTypeEl.textContent = info.ctb || 'N/A';
    jurisdictionEl.textContent = info.stj || info.ctj || 'N/A';

    // Address
    if (info.pradr && info.pradr.addr) {
        const addr = info.pradr.addr;
        const addressParts = [
            addr.bno, addr.bnm, addr.flno, addr.st, addr.loc, addr.city, addr.dst, addr.stcd, addr.pncd
        ].filter(part => part && part.trim() !== '');
        
        fullAddressEl.textContent = addressParts.join(', ');
        stateEl.textContent = addr.stcd || 'N/A';
        districtEl.textContent = addr.dst || 'N/A';
        pincodeEl.textContent = addr.pncd || 'N/A';
    }

    resultSection.classList.remove('hidden');
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

function setLoading(isLoading) {
    if (isLoading) {
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');
        verifyBtn.disabled = true;
    } else {
        btnText.classList.remove('hidden');
        loader.classList.add('hidden');
        verifyBtn.disabled = false;
    }
}

function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.classList.remove('hidden');
}

function clearError() {
    errorMessage.classList.add('hidden');
}

// Event Listeners
verifyBtn.addEventListener('click', verifyGST);
gstInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') verifyGST();
});
