/**
 * JSturtle - A comprehensive JavaScript turtle graphics library
 * 
 * Features:
 * - Multiple turtle support
 * - Advanced color system (HSL/RGB/hex)
 * - Texture support for backgrounds and turtles
 * - Animation and gliding
 * - Clean, chainable API
 * - Customizable canvas
 */

import { TurtleCanvas } from './TurtleCanvas.js';
import { Turtle } from './Turtle.js';
import { ColorSystem } from './ColorSystem.js';

// Export classes
export { TurtleCanvas, Turtle, ColorSystem };

// Export convenience function for quick setup
export function createTurtleCanvas(canvas, options = {}) {
    return new TurtleCanvas(canvas, options);
}

// Export default for simple usage
export default TurtleCanvas;

/**
 * Quick start example:
 * 
 * import { createTurtleCanvas } from './jsturtle/src/index.js';
 * 
 * const canvas = createTurtleCanvas('myCanvas');
 * canvas.forward(100).right(90).forward(100);
 * 
 * // Or with multiple turtles:
 * const turtle1 = canvas.createTurtle('turtle1', { penColor: 'red' });
 * const turtle2 = canvas.createTurtle('turtle2', { penColor: 'blue' });
 * 
 * turtle1.forward(100);
 * turtle2.backward(50);
 */
