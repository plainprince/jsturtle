import { Turtle } from './Turtle.js';
import { ColorSystem } from './ColorSystem.js';

/**
 * Main TurtleCanvas class that manages multiple turtles and provides the drawing environment
 */
export class TurtleCanvas {
    constructor(canvas, options = {}) {
        // Handle canvas creation or selection
        if (typeof canvas === 'string') {
            this.canvas = document.getElementById(canvas);
        } else if (canvas instanceof HTMLCanvasElement) {
            this.canvas = canvas;
        } else {
            // Create a new canvas
            this.canvas = document.createElement('canvas');
            this.canvas.width = options.width || 800;
            this.canvas.height = options.height || 600;
            if (options.parent) {
                if (typeof options.parent === 'string') {
                    document.getElementById(options.parent).appendChild(this.canvas);
                } else {
                    options.parent.appendChild(this.canvas);
                }
            }
        }

        this.ctx = this.canvas.getContext('2d');
        
        // Canvas properties
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Create offscreen canvas for turtle layer
        this.turtleLayer = new OffscreenCanvas(this.width, this.height);
        this.turtleCtx = this.turtleLayer.getContext('2d');
        
        // Background properties
        this.backgroundColor = new ColorSystem(options.backgroundColor || '#ffffff');
        this.backgroundTexture = null;
        
        // Create offscreen canvas for persistent drawings
        this.drawingLayer = new OffscreenCanvas(this.width, this.height);
        this.drawingCtx = this.drawingLayer.getContext('2d');
        
        // Initialize drawing layer with background
        this._initializeDrawingLayer();
        
        // Turtle management
        this.turtles = new Map();
        this.activeTurtle = null;
        
        // Animation properties
        this.animationId = null;
        this.isAnimating = false;
        
        // Initialize
        this._setupCanvas();
        this._startRenderLoop();
        
        // Create default turtle if requested
        if (options.createDefaultTurtle !== false) {
            this.createTurtle('default');
            this.setActiveTurtle('default');
        }
    }

    // === TURTLE MANAGEMENT ===

    /**
     * Create a new turtle
     * @param {string} id - Unique identifier for the turtle
     * @param {object} options - Turtle options
     * @returns {Turtle} The created turtle
     */
    createTurtle(id, options = {}) {
        if (this.turtles.has(id)) {
            console.warn(`Turtle with id '${id}' already exists`);
            return this.turtles.get(id);
        }

        const turtle = new Turtle(this.canvas, { 
            ...options, 
            id,
            drawingCtx: this.drawingCtx 
        });
        this.turtles.set(id, turtle);
        
        if (!this.activeTurtle) {
            this.activeTurtle = turtle;
        }
        
        return turtle;
    }

    /**
     * Get turtle by ID
     * @param {string} id - Turtle ID
     * @returns {Turtle|null} The turtle or null if not found
     */
    getTurtle(id) {
        return this.turtles.get(id) || null;
    }

    /**
     * Set active turtle
     * @param {string} id - Turtle ID
     * @returns {TurtleCanvas} This instance for chaining
     */
    setActiveTurtle(id) {
        const turtle = this.turtles.get(id);
        if (turtle) {
            this.activeTurtle = turtle;
        } else {
            console.warn(`Turtle with id '${id}' not found`);
        }
        return this;
    }

    /**
     * Get active turtle
     * @returns {Turtle|null} The active turtle
     */
    getActiveTurtle() {
        return this.activeTurtle;
    }

    /**
     * Remove turtle
     * @param {string} id - Turtle ID
     * @returns {TurtleCanvas} This instance for chaining
     */
    removeTurtle(id) {
        const turtle = this.turtles.get(id);
        if (turtle) {
            this.turtles.delete(id);
            if (this.activeTurtle === turtle) {
                this.activeTurtle = this.turtles.values().next().value || null;
            }
        }
        return this;
    }

    /**
     * Get all turtles
     * @returns {Array<Turtle>} Array of all turtles
     */
    getAllTurtles() {
        return Array.from(this.turtles.values());
    }

    // === BACKGROUND METHODS ===

    /**
     * Set background color
     * @param {string|object} color - Background color
     * @returns {TurtleCanvas} This instance for chaining
     */
    setBackgroundColor(color) {
        this.backgroundColor.setColor(color);
        return this;
    }

    /**
     * Set background texture
     * @param {string|HTMLImageElement} texture - Image URL or Image element
     * @returns {TurtleCanvas} This instance for chaining
     */
    setBackgroundTexture(texture) {
        if (typeof texture === 'string') {
            const img = new Image();
            img.onload = () => {
                this.backgroundTexture = img;
            };
            img.src = texture;
        } else {
            this.backgroundTexture = texture;
        }
        return this;
    }

    /**
     * Clear background texture
     * @returns {TurtleCanvas} This instance for chaining
     */
    clearBackgroundTexture() {
        this.backgroundTexture = null;
        return this;
    }

    // === CANVAS METHODS ===

    /**
     * Clear the entire canvas
     * @returns {TurtleCanvas} This instance for chaining
     */
    clear() {
        // Clear drawing layer and redraw background
        this.drawingCtx.clearRect(0, 0, this.width, this.height);
        this._drawBackgroundToLayer(this.drawingCtx);
        
        // Clear main canvas and redraw background
        this._drawBackground();
        
        // Clear all turtle trails
        this.turtles.forEach(turtle => turtle.clearTrail());
        return this;
    }

    /**
     * Resize canvas
     * @param {number} width - New width
     * @param {number} height - New height
     * @returns {TurtleCanvas} This instance for chaining
     */
    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.width = width;
        this.height = height;
        
        // Recreate offscreen canvases with new size
        this.turtleLayer = new OffscreenCanvas(width, height);
        this.turtleCtx = this.turtleLayer.getContext('2d');
        
        this.drawingLayer = new OffscreenCanvas(width, height);
        this.drawingCtx = this.drawingLayer.getContext('2d');
        
        // Update all turtles to use new drawing context
        this.turtles.forEach(turtle => {
            turtle.drawingCtx = this.drawingCtx;
        });
        
        this._drawBackground();
        return this;
    }

    /**
     * Set canvas size to match stage size
     * @param {number} width - Stage width
     * @param {number} height - Stage height
     * @returns {TurtleCanvas} This instance for chaining
     */
    setStageSize(width, height) {
        return this.resize(width, height);
    }

    /**
     * Get canvas as image data URL
     * @param {string} format - Image format (default: 'image/png')
     * @returns {string} Data URL
     */
    toDataURL(format = 'image/png') {
        return this.canvas.toDataURL(format);
    }

    /**
     * Save canvas as image
     * @param {string} filename - Filename for download
     * @param {string} format - Image format (default: 'image/png')
     */
    saveAsImage(filename = 'turtle-drawing.png', format = 'image/png') {
        const link = document.createElement('a');
        link.download = filename;
        link.href = this.toDataURL(format);
        link.click();
    }

    // === CONVENIENCE METHODS (delegate to active turtle) ===

    /**
     * Move active turtle forward
     * @param {number} distance - Distance to move
     * @returns {Promise<TurtleCanvas>} This instance for chaining
     */
    async forward(distance) {
        if (this.activeTurtle) await this.activeTurtle.forward(distance);
        return this;
    }

    /**
     * Move active turtle backward
     * @param {number} distance - Distance to move
     * @returns {Promise<TurtleCanvas>} This instance for chaining
     */
    async backward(distance) {
        if (this.activeTurtle) await this.activeTurtle.backward(distance);
        return this;
    }

    /**
     * Turn active turtle right
     * @param {number} angle - Angle in degrees
     * @returns {Promise<TurtleCanvas>} This instance for chaining
     */
    async right(angle) {
        if (this.activeTurtle) await this.activeTurtle.right(angle);
        return this;
    }

    /**
     * Turn active turtle left
     * @param {number} angle - Angle in degrees
     * @returns {Promise<TurtleCanvas>} This instance for chaining
     */
    async left(angle) {
        if (this.activeTurtle) await this.activeTurtle.left(angle);
        return this;
    }

    /**
     * Move active turtle to coordinates
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @returns {Promise<TurtleCanvas>} This instance for chaining
     */
    async goto(x, y) {
        if (this.activeTurtle) await this.activeTurtle.goto(x, y);
        return this;
    }

    /**
     * Glide active turtle to coordinates over time
     * @param {number} x - Target X coordinate
     * @param {number} y - Target Y coordinate
     * @param {number} duration - Duration in milliseconds
     * @returns {Promise<TurtleCanvas>} This instance for chaining
     */
    async glideTo(x, y, duration = 1000) {
        if (this.activeTurtle) await this.activeTurtle.glideTo(x, y, duration);
        return this;
    }

    /**
     * Put active turtle's pen down
     * @returns {TurtleCanvas} This instance for chaining
     */
    pendown() {
        if (this.activeTurtle) this.activeTurtle.pendown();
        return this;
    }

    /**
     * Put active turtle's pen up
     * @returns {TurtleCanvas} This instance for chaining
     */
    penup() {
        if (this.activeTurtle) this.activeTurtle.penup();
        return this;
    }

    /**
     * Set active turtle's pen color
     * @param {string|object} color - Color in various formats
     * @returns {TurtleCanvas} This instance for chaining
     */
    setPenColor(color) {
        if (this.activeTurtle) this.activeTurtle.setPenColor(color);
        return this;
    }

    /**
     * Set active turtle's pen width
     * @param {number} width - Pen width
     * @returns {TurtleCanvas} This instance for chaining
     */
    setPenWidth(width) {
        if (this.activeTurtle) this.activeTurtle.setPenWidth(width);
        return this;
    }

    /**
     * Set active turtle's pen hue
     * @param {number} hue - Hue (0-360)
     * @returns {TurtleCanvas} This instance for chaining
     */
    setPenHue(hue) {
        if (this.activeTurtle) this.activeTurtle.setPenHue(hue);
        return this;
    }

    /**
     * Set active turtle's pen saturation
     * @param {number} saturation - Saturation (0-100)
     * @returns {TurtleCanvas} This instance for chaining
     */
    setPenSaturation(saturation) {
        if (this.activeTurtle) this.activeTurtle.setPenSaturation(saturation);
        return this;
    }

    /**
     * Set active turtle's pen lightness
     * @param {number} lightness - Lightness (0-100)
     * @returns {TurtleCanvas} This instance for chaining
     */
    setPenLightness(lightness) {
        if (this.activeTurtle) this.activeTurtle.setPenLightness(lightness);
        return this;
    }

    /**
     * Draw circle with active turtle
     * @param {number} radius - Circle radius
     * @returns {TurtleCanvas} This instance for chaining
     */
    circle(radius) {
        if (this.activeTurtle) this.activeTurtle.circle(radius);
        return this;
    }

    // === ANIMATION DELAY METHODS (Active Turtle) ===

    /**
     * Enable animation delay for active turtle
     * @returns {TurtleCanvas} This instance for chaining
     */
    enableAnimationDelay() {
        if (this.activeTurtle) this.activeTurtle.enableAnimationDelay();
        return this;
    }

    /**
     * Disable animation delay for active turtle
     * @returns {TurtleCanvas} This instance for chaining
     */
    disableAnimationDelay() {
        if (this.activeTurtle) this.activeTurtle.disableAnimationDelay();
        return this;
    }

    /**
     * Set animation delay time for active turtle
     * @param {number} delayTime - Delay time in milliseconds
     * @returns {TurtleCanvas} This instance for chaining
     */
    setDelayTime(delayTime) {
        if (this.activeTurtle) this.activeTurtle.setDelayTime(delayTime);
        return this;
    }

    /**
     * Wait for all animations to complete
     * @returns {Promise} Promise that resolves when animations are done
     */
    async waitForAnimations() {
        if (this.activeTurtle) {
            await this.activeTurtle.waitForAnimations();
        }
    }

    // === BATCH OPERATIONS ===

    /**
     * Execute function for all turtles
     * @param {function} fn - Function to execute for each turtle
     * @returns {TurtleCanvas} This instance for chaining
     */
    forAllTurtles(fn) {
        this.turtles.forEach(fn);
        return this;
    }

    /**
     * Hide all turtles
     * @returns {TurtleCanvas} This instance for chaining
     */
    hideAllTurtles() {
        return this.forAllTurtles(turtle => turtle.hideTurtle());
    }

    /**
     * Show all turtles
     * @returns {TurtleCanvas} This instance for chaining
     */
    showAllTurtles() {
        return this.forAllTurtles(turtle => turtle.showTurtle());
    }

    // === PRIVATE METHODS ===

    /**
     * Initialize drawing layer with background
     * @private
     */
    _initializeDrawingLayer() {
        this._drawBackgroundToLayer(this.drawingCtx);
    }

    /**
     * Setup canvas initial state
     * @private
     */
    _setupCanvas() {
        this._drawBackground();
    }

    /**
     * Draw background to a specific context
     * @private
     */
    _drawBackgroundToLayer(ctx) {
        ctx.save();
        
        if (this.backgroundTexture) {
            // Draw texture
            ctx.drawImage(this.backgroundTexture, 0, 0, this.width, this.height);
        } else {
            // Draw solid color
            ctx.fillStyle = this.backgroundColor.toString();
            ctx.fillRect(0, 0, this.width, this.height);
        }
        
        ctx.restore();
    }

    /**
     * Draw background
     * @private
     */
    _drawBackground() {
        this._drawBackgroundToLayer(this.ctx);
        this._drawBackgroundToLayer(this.drawingCtx);
    }

    /**
     * Start render loop
     * @private
     */
    _startRenderLoop() {
        const render = () => {
            this._render();
            this.animationId = requestAnimationFrame(render);
        };
        render();
    }

    /**
     * Render all turtles
     * @private
     */
    _render() {
        // Clear the main canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw the persistent drawing layer
        this.ctx.drawImage(this.drawingLayer, 0, 0);
        
        // Clear turtle layer
        this.turtleCtx.clearRect(0, 0, this.width, this.height);
        
        // Render all turtles on turtle layer
        this.turtles.forEach(turtle => {
            if (turtle.visible) {
                this.turtleCtx.save();
                this.turtleCtx.translate(turtle.x, turtle.y);
                this.turtleCtx.rotate(turtle.angle * Math.PI / 180);

                if (turtle.turtleTexture) {
                    // Draw texture
                    this.turtleCtx.drawImage(
                        turtle.turtleTexture,
                        -turtle.size / 2,
                        -turtle.size / 2,
                        turtle.size,
                        turtle.size
                    );
                } else {
                    // Draw default turtle shape
                    this.turtleCtx.fillStyle = turtle.turtleColor.toString();
                    this.turtleCtx.strokeStyle = '#000000';
                    this.turtleCtx.lineWidth = 1;

                    this.turtleCtx.beginPath();
                    this.turtleCtx.moveTo(turtle.size / 2, 0);
                    this.turtleCtx.lineTo(-turtle.size / 4, -turtle.size / 4);
                    this.turtleCtx.lineTo(-turtle.size / 6, 0);
                    this.turtleCtx.lineTo(-turtle.size / 4, turtle.size / 4);
                    this.turtleCtx.closePath();
                    this.turtleCtx.fill();
                    this.turtleCtx.stroke();
                }

                this.turtleCtx.restore();
            }
        });
        
        // Composite turtle layer on top
        this.ctx.drawImage(this.turtleLayer, 0, 0);
    }

    /**
     * Stop render loop
     * @private
     */
    _stopRenderLoop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * Cleanup resources
     */
    destroy() {
        this._stopRenderLoop();
        this.turtles.clear();
        this.activeTurtle = null;
        this.turtleLayer = null;
        this.turtleCtx = null;
        this.drawingLayer = null;
        this.drawingCtx = null;
    }
}
