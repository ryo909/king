import { themeManager } from '../themes/theme-manager';
import { convertText } from '../engine/converter';

export function initConverterUI() {
    const heroContent = document.querySelector('.hero-content');
    if (!heroContent) return;

    // Check if UI already exists (it shouldn't if we just replaced HTML, but good to be safe)
    if (document.getElementById('converter-ui')) return;

    const container = document.createElement('div');
    container.id = 'converter-ui';
    container.style.marginTop = '3rem';
    container.style.textAlign = 'center';
    container.style.width = '100%';
    container.style.maxWidth = '800px';
    container.style.marginLeft = 'auto';
    container.style.marginRight = 'auto';

    // UI HTML structure
    container.innerHTML = `
        <div class="converter-box" style="background: rgba(20,20,20,0.6); padding: 2rem; border: 1px solid rgba(167, 139, 87, 0.3); backdrop-filter: blur(5px);">
            <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem; justify-content: center;">
                 <textarea id="input-text" placeholder="ここに言葉を..." style="width: 100%; height: 100px; background: rgba(0,0,0,0.3); border: 1px solid #a78b57; color: inherit; padding: 1rem; font-family: inherit; resize: vertical;"></textarea>
            </div>
            
            <div style="display: flex; gap: 1rem; justify-content: center; margin-bottom: 2rem;">
                <button id="btn-convert" class="cta-button" style="padding: 0.8rem 2rem; font-size: 0.8rem;">Convert</button>
                <button id="btn-clear" class="cta-button" style="padding: 0.8rem 2rem; font-size: 0.8rem; border-color: rgba(167,139,87,0.5);">Clear</button>
            </div>

            <div id="output-area" style="min-height: 80px; padding: 1.5rem; border-top: 1px solid rgba(167,139,87,0.2); font-size: 1.2rem; font-weight: 500; white-space: pre-wrap;"></div>
            
            <div style="display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1rem;">
                <button id="btn-copy" style="background:none; border:none; color: #a78b57; cursor: pointer; font-family: inherit; font-size: 0.8rem; letter-spacing: 1px;">COPY</button>
                <button id="btn-theme-toggle" style="background:none; border:none; color: #a78b57; cursor: pointer; font-family: inherit; font-size: 0.8rem; letter-spacing: 1px;">SWITCH WORLD</button>
            </div>
        </div>
    `;

    // Append to Hero
    heroContent.appendChild(container);

    // Style adjustments based on theme (Dynamic attributes or just rely on CSS inheritance)
    // The inline styles above are "Dark Royal"ish. 
    // For La Reine, we might need adjustments? 
    // Provided CSS handles colors for body, input/textarea inheriting color/font should work.
    // However, backgrounds might need tweaking.
    // I'll add a class 'converter-card' and style it in style.css or theme css.

    // Bind Events
    const btnConvert = document.getElementById('btn-convert');
    const btnClear = document.getElementById('btn-clear');
    const btnCopy = document.getElementById('btn-copy');
    const btnToggle = document.getElementById('btn-theme-toggle');
    const input = document.getElementById('input-text') as HTMLTextAreaElement;
    const output = document.getElementById('output-area');

    if (btnConvert) {
        btnConvert.onclick = () => {
            if (!input || !output) return;
            const text = input.value;
            const currentTheme = themeManager.getTheme();
            const mode = currentTheme === 'dark-royal' ? 'king' : 'ojou';
            output.textContent = convertText(text, mode);
        };
    }

    if (btnClear) {
        btnClear.onclick = () => {
            if (input) input.value = '';
            if (output) output.textContent = '';
        };
    }

    if (btnCopy) {
        btnCopy.onclick = () => {
            if (output && output.textContent) {
                navigator.clipboard.writeText(output.textContent);
                // Toast or feedback?
                const originalText = btnCopy.textContent;
                btnCopy.textContent = "COPIED";
                setTimeout(() => btnCopy.textContent = originalText, 2000);
            }
        };
    }

    if (btnToggle) {
        btnToggle.onclick = () => {
            themeManager.toggleTheme();
        };
    }
}
