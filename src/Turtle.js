import { ColorSystem } from './ColorSystem.js';

/**
 * Individual Turtle class with drawing capabilities
 */
export class Turtle {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // Reference to drawing context (will be set by TurtleCanvas)
        this.drawingCtx = options.drawingCtx || this.ctx;
        
        // Position and orientation
        this.x = options.x || canvas.width / 2;
        this.y = options.y || canvas.height / 2;
        this.angle = options.angle || 0; // degrees
        
        // Pen properties
        this.penDown = options.penDown !== false;
        this.penColor = new ColorSystem(options.penColor || '#000000');
        this.penWidth = options.penWidth || 1;
        
        // Turtle appearance
        this.visible = options.visible !== false;
        this.size = options.size || 20;
        this.turtleColor = new ColorSystem(options.turtleColor || '#00ff00');
        this.turtleTexture = options.turtleTexture || null;
        
        // Animation delay settings
        this.animationDelay = options.animationDelay !== false; // Default: true (on)
        this.delayTime = options.delayTime || 1000 / 30; // Default: 1/30th second (33.33ms)
        
        // Trail for path tracking
        this.trail = [];
        
        // Unique ID for this turtle
        this.id = options.id || Math.random().toString(36).substr(2, 9);
    }

    // === MOVEMENT METHODS ===

    /**
     * Move forward by specified distance
     * @param {number} distance - Distance to move
     */
    async forward(distance) {
        const newX = this.x + Math.cos(this.angle * Math.PI / 180) * distance;
        const newY = this.y + Math.sin(this.angle * Math.PI / 180) * distance;
        
        if (this.penDown) {
            this._drawLine(this.x, this.y, newX, newY);
            this.trail.push({ x: newX, y: newY });
        }
        
        this.x = newX;
        this.y = newY;
        
        if (this.animationDelay) {
            await new Promise(resolve => setTimeout(resolve, this.delayTime));
        }
        
        return this;
    }

    /**
     * Move backward by specified distance
     * @param {number} distance - Distance to move
     */
    async backward(distance) {
        return await this.forward(-distance);
    }

    /**
     * Turn right by specified angle
     * @param {number} angle - Angle in degrees
     */
    async right(angle) {
        this.angle += angle;
        this.angle = this.angle % 360;
        
        if (this.animationDelay) {
            await new Promise(resolve => setTimeout(resolve, this.delayTime));
        }
        
        return this;
    }

    /**
     * Turn left by specified angle
     * @param {number} angle - Angle in degrees
     */
    async left(angle) {
        return await this.right(-angle);
    }

    /**
     * Go to specific coordinates
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     */
    async goto(x, y) {
        if (this.penDown) {
            this._drawLine(this.x, this.y, x, y);
            this.trail.push({ x, y });
        }
        
        this.x = x;
        this.y = y;
        
        if (this.animationDelay) {
            await new Promise(resolve => setTimeout(resolve, this.delayTime));
        }
        
        return this;
    }

    /**
     * Set X coordinate
     * @param {number} x - X coordinate
     */
    setX(x) {
        return this.goto(x, this.y);
    }

    /**
     * Set Y coordinate
     * @param {number} y - Y coordinate
     */
    setY(y) {
        return this.goto(this.x, y);
    }

    /**
     * Set heading/direction
     * @param {number} angle - Angle in degrees
     */
    setHeading(angle) {
        this.angle = angle % 360;
        return this;
    }

    /**
     * Point towards specific coordinates
     * @param {number} x - Target X coordinate
     * @param {number} y - Target Y coordinate
     */
    towards(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        return this.setHeading(angle);
    }

    /**
     * Glide to coordinates over time
     * @param {number} x - Target X coordinate
     * @param {number} y - Target Y coordinate
     * @param {number} duration - Duration in milliseconds
     */
    async glideTo(x, y, duration = 1000) {
        return new Promise((resolve) => {
            const startX = this.x;
            const startY = this.y;
            const startTime = Date.now();
            
            // Store original angle to restore later
            const originalAngle = this.angle;
            
            // Calculate direction to target and set turtle heading
            const dx = x - startX;
            const dy = y - startY;
            const targetAngle = Math.atan2(dy, dx) * 180 / Math.PI;
            this.angle = targetAngle;
            
            // Store previous position for line drawing
            let prevX = startX;
            let prevY = startY;
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Calculate current position using easing
                const currentX = startX + (x - startX) * progress;
                const currentY = startY + (y - startY) * progress;
                
                // Draw line if pen is down
                if (this.penDown) {
                    this._drawLine(prevX, prevY, currentX, currentY);
                    this.trail.push({ x: currentX, y: currentY });
                }
                
                // Update position
                this.x = currentX;
                this.y = currentY;
                
                // Store current position for next frame
                prevX = currentX;
                prevY = currentY;
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    // Ensure we end exactly at target coordinates
                    this.x = x;
                    this.y = y;
                    
                    // Restore original angle
                    this.angle = originalAngle;
                    
                    resolve();
                }
            };
            
            animate();
        });
    }

    // === PEN CONTROL METHODS ===

    /**
     * Put pen down (start drawing)
     */
    pendown() {
        this.penDown = true;
        return this;
    }

    /**
     * Put pen up (stop drawing)
     */
    penup() {
        this.penDown = false;
        return this;
    }

    /**
     * Set pen color
     * @param {string|object} color - Color in various formats
     */
    setPenColor(color) {
        this.penColor.setColor(color);
        return this;
    }

    /**
     * Set pen width
     * @param {number} width - Pen width
     */
    setPenWidth(width) {
        this.penWidth = Math.max(0, width);
        return this;
    }

    /**
     * Set pen hue directly
     * @param {number} hue - Hue (0-360)
     */
    setPenHue(hue) {
        this.penColor.setHue(hue);
        return this;
    }

    /**
     * Set pen saturation directly
     * @param {number} saturation - Saturation (0-100)
     */
    setPenSaturation(saturation) {
        this.penColor.setSaturation(saturation);
        return this;
    }

    /**
     * Set pen lightness directly
     * @param {number} lightness - Lightness (0-100)
     */
    setPenLightness(lightness) {
        this.penColor.setLightness(lightness);
        return this;
    }

    // === TURTLE APPEARANCE METHODS ===

    /**
     * Set turtle color
     * @param {string|object} color - Color in various formats
     */
    setTurtleColor(color) {
        this.turtleColor.setColor(color);
        return this;
    }

    /**
     * Set turtle texture
     * @param {string|HTMLImageElement} texture - Image URL or Image element
     */
    setTurtleTexture(texture) {
        if (typeof texture === 'string') {
            const img = new Image();
            img.onload = () => {
                this.turtleTexture = img;
            };
            img.src = texture;
        } else {
            this.turtleTexture = texture;
        }
        return this;
    }

    /**
     * Set turtle size
     * @param {number} size - Size of turtle
     */
    setTurtleSize(size) {
        this.size = Math.max(1, size);
        return this;
    }

    /**
     * Show turtle
     */
    showTurtle() {
        this.visible = true;
        return this;
    }

    /**
     * Hide turtle
     */
    hideTurtle() {
        this.visible = false;
        return this;
    }

    // === ANIMATION DELAY METHODS ===

    /**
     * Enable animation delay
     * @returns {Turtle} This instance for chaining
     */
    enableAnimationDelay() {
        this.animationDelay = true;
        return this;
    }

    /**
     * Disable animation delay
     * @returns {Turtle} This instance for chaining
     */
    disableAnimationDelay() {
        this.animationDelay = false;
        return this;
    }

    /**
     * Set animation delay time
     * @param {number} delayTime - Delay time in milliseconds
     * @returns {Turtle} This instance for chaining
     */
    setDelayTime(delayTime) {
        this.delayTime = Math.max(0, delayTime);
        return this;
    }

    /**
     * Get current delay time
     * @returns {number} Delay time in milliseconds
     */
    getDelayTime() {
        return this.delayTime;
    }

    /**
     * Check if animation delay is enabled
     * @returns {boolean} True if animation delay is enabled
     */
    isAnimationDelayEnabled() {
        return this.animationDelay;
    }

    /**
     * Wait for all queued animations to complete
     * @returns {Promise} Promise that resolves when animations are done
     */
    async waitForAnimations() {
        // With direct async/await, this is no longer needed
        // but kept for API compatibility
        return Promise.resolve();
    }

    // === UTILITY METHODS ===

    /**
     * Clear turtle's trail
     */
    clearTrail() {
        this.trail = [];
        return this;
    }

    /**
     * Get current position
     * @returns {object} {x, y}
     */
    getPosition() {
        return { x: this.x, y: this.y };
    }

    /**
     * Get current X coordinate
     * @returns {number} X coordinate
     */
    getX() {
        return this.x;
    }

    /**
     * Get current Y coordinate
     * @returns {number} Y coordinate
     */
    getY() {
        return this.y;
    }

    /**
     * Get current heading
     * @returns {number} Angle in degrees
     */
    getHeading() {
        return this.angle;
    }

    /**
     * Get distance to another point
     * @param {number} x - Target X coordinate
     * @param {number} y - Target Y coordinate
     * @returns {number} Distance
     */
    distanceTo(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Check if pen is down
     * @returns {boolean} True if pen is down
     */
    isPenDown() {
        return this.penDown;
    }

    /**
     * Check if turtle is visible
     * @returns {boolean} True if turtle is visible
     */
    isVisible() {
        return this.visible;
    }

    // === DRAWING METHODS ===

    /**
     * Draw a circle
     * @param {number} radius - Circle radius
     */
    circle(radius) {
        const steps = Math.max(8, Math.floor(radius / 2));
        const angleStep = 360 / steps;
        
        for (let i = 0; i < steps; i++) {
            this.forward(2 * Math.PI * radius / steps);
            this.right(angleStep);
        }
        return this;
    }

    /**
     * Draw a dot
     * @param {number} size - Dot size
     */
    dot(size = this.penWidth * 2) {
        this.drawingCtx.save();
        this.drawingCtx.fillStyle = this.penColor.toString();
        this.drawingCtx.beginPath();
        this.drawingCtx.arc(this.x, this.y, size / 2, 0, 2 * Math.PI);
        this.drawingCtx.fill();
        this.drawingCtx.restore();
        return this;
    }

    // === PRIVATE METHODS ===

    /**
     * Draw line between two points
     * @private
     */
    _drawLine(x1, y1, x2, y2) {
        this.drawingCtx.save();
        this.drawingCtx.strokeStyle = this.penColor.toString();
        this.drawingCtx.lineWidth = this.penWidth;
        this.drawingCtx.lineCap = 'round';
        this.drawingCtx.lineJoin = 'round';
        
        this.drawingCtx.beginPath();
        this.drawingCtx.moveTo(x1, y1);
        this.drawingCtx.lineTo(x2, y2);
        this.drawingCtx.stroke();
        this.drawingCtx.restore();
    }

    /**
     * Render the turtle on canvas
     * @private
     */
    _render() {
        if (!this.visible) return;

        this.ctx.save();
        this.ctx.translate(this.x, this.y);
        this.ctx.rotate(this.angle * Math.PI / 180);

        if (this.turtleTexture) {
            // Draw texture
            this.ctx.drawImage(
                this.turtleTexture,
                -this.size / 2,
                -this.size / 2,
                this.size,
                this.size
            );
        } else {
            // Draw default turtle shape
            this.ctx.fillStyle = this.turtleColor.toString();
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 1;

            this.ctx.beginPath();
            this.ctx.moveTo(this.size / 2, 0);
            this.ctx.lineTo(-this.size / 4, -this.size / 4);
            this.ctx.lineTo(-this.size / 6, 0);
            this.ctx.lineTo(-this.size / 4, this.size / 4);
            this.ctx.closePath();
            this.ctx.fill();
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

}
