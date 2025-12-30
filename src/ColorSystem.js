/**
 * Advanced color system supporting multiple color formats and direct manipulation
 */
export class ColorSystem {
    constructor(color = '#000000') {
        this.setColor(color);
    }

    /**
     * Set color from various formats: hex, rgb, hsl, named colors
     * @param {string|object} color - Color in various formats
     */
    setColor(color) {
        if (typeof color === 'string') {
            if (color.startsWith('#')) {
                this._fromHex(color);
            } else if (color.startsWith('rgb')) {
                this._fromRgbString(color);
            } else if (color.startsWith('hsl')) {
                this._fromHslString(color);
            } else {
                // Named color
                this._fromHex(this._namedColorToHex(color));
            }
        } else if (typeof color === 'object') {
            if ('r' in color && 'g' in color && 'b' in color) {
                this._fromRgb(color.r, color.g, color.b);
            } else if ('h' in color && 's' in color && 'l' in color) {
                this._fromHsl(color.h, color.s, color.l);
            }
        }
    }

    /**
     * Set color from RGB values
     * @param {number} r - Red (0-255)
     * @param {number} g - Green (0-255)
     * @param {number} b - Blue (0-255)
     */
    setRgb(r, g, b) {
        this._fromRgb(r, g, b);
    }

    /**
     * Set color from HSL values
     * @param {number} h - Hue (0-360)
     * @param {number} s - Saturation (0-100)
     * @param {number} l - Lightness (0-100)
     */
    setHsl(h, s, l) {
        this._fromHsl(h, s, l);
    }

    /**
     * Set only the hue component
     * @param {number} hue - Hue (0-360)
     */
    setHue(hue) {
        const hsl = this.getHsl();
        this.setHsl(hue, hsl.s, hsl.l);
    }

    /**
     * Set only the saturation component
     * @param {number} saturation - Saturation (0-100)
     */
    setSaturation(saturation) {
        const hsl = this.getHsl();
        this.setHsl(hsl.h, saturation, hsl.l);
    }

    /**
     * Set only the lightness component
     * @param {number} lightness - Lightness (0-100)
     */
    setLightness(lightness) {
        const hsl = this.getHsl();
        this.setHsl(hsl.h, hsl.s, lightness);
    }

    /**
     * Get RGB values
     * @returns {object} {r, g, b}
     */
    getRgb() {
        return { r: this.r, g: this.g, b: this.b };
    }

    /**
     * Get HSL values
     * @returns {object} {h, s, l}
     */
    getHsl() {
        const r = this.r / 255;
        const g = this.g / 255;
        const b = this.b / 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0; // achromatic
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        };
    }

    /**
     * Get hex string
     * @returns {string} Hex color string
     */
    getHex() {
        return `#${this.r.toString(16).padStart(2, '0')}${this.g.toString(16).padStart(2, '0')}${this.b.toString(16).padStart(2, '0')}`;
    }

    /**
     * Get CSS color string
     * @returns {string} CSS-compatible color string
     */
    toString() {
        return this.getHex();
    }

    // Private methods
    _fromHex(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            this.r = parseInt(result[1], 16);
            this.g = parseInt(result[2], 16);
            this.b = parseInt(result[3], 16);
        }
    }

    _fromRgb(r, g, b) {
        this.r = Math.max(0, Math.min(255, Math.round(r)));
        this.g = Math.max(0, Math.min(255, Math.round(g)));
        this.b = Math.max(0, Math.min(255, Math.round(b)));
    }

    _fromHsl(h, s, l) {
        h = h / 360;
        s = s / 100;
        l = l / 100;

        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };

        let r, g, b;

        if (s === 0) {
            r = g = b = l; // achromatic
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }

        this.r = Math.round(r * 255);
        this.g = Math.round(g * 255);
        this.b = Math.round(b * 255);
    }

    _fromRgbString(rgbString) {
        const match = rgbString.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (match) {
            this._fromRgb(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
        }
    }

    _fromHslString(hslString) {
        const match = hslString.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
        if (match) {
            this._fromHsl(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
        }
    }

    _namedColorToHex(name) {
        const colors = {
            'black': '#000000', 'white': '#ffffff', 'red': '#ff0000',
            'green': '#008000', 'blue': '#0000ff', 'yellow': '#ffff00',
            'cyan': '#00ffff', 'magenta': '#ff00ff', 'orange': '#ffa500',
            'purple': '#800080', 'pink': '#ffc0cb', 'brown': '#a52a2a',
            'gray': '#808080', 'grey': '#808080'
        };
        return colors[name.toLowerCase()] || '#000000';
    }
}
