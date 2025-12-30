# JSturtle - Advanced JavaScript Turtle Graphics Library

A comprehensive, modern JavaScript turtle graphics library with support for multiple turtles, advanced color systems, textures, and animations.

## Features

### Advanced Color System
- **Multiple formats**: HSL, RGB, hex, named colors
- **Direct control**: Set hue, saturation, lightness independently
- **Dynamic changes**: Real-time color manipulation
- **Color transitions**: Smooth color animations

### Multiple Turtle Support
- **Unlimited turtles**: Create as many turtles as needed
- **Independent properties**: Each turtle has its own state
- **Simultaneous animation**: All turtles can move at once
- **Easy management**: Simple API for turtle control

### Pen Control
- **Variable width**: Set any pen width
- **On/off states**: Pen up/down control
- **Color changes**: Dynamic pen color modification
- **Trail tracking**: Keep track of drawing paths

### Movement & Animation
- **Goto coordinates**: Direct positioning
- **Glide animations**: Smooth movement over time
- **Step control**: Precise movement increments
- **Rotation**: Full angle control

### Background & Textures
- **Background colors**: Solid color backgrounds
- **Image textures**: Support for images as backgrounds
- **Multiple formats**: SVG, PNG, JPG support
- **Dynamic updates**: Change backgrounds on the fly

### Turtle Customization
- **Appearance**: Custom turtle colors and textures
- **Size control**: Adjustable turtle size
- **Visibility**: Show/hide turtles
- **Rotation**: Visual turtle rotation

### Animation Delay Control
- **Step-by-step drawing**: Watch drawings unfold gradually
- **Customizable timing**: Set delay from milliseconds to seconds
- **Enable/disable**: Turn animation delay on/off as needed
- **setTimeout-based**: Precise timing control using setTimeout

### Canvas Control
- **Customizable canvas**: Use existing or create new canvas
- **Stage sizing**: Dynamic canvas resizing
- **Export**: Save drawings as images
- **Clean API**: Simple, chainable methods

## Quick Start

### Basic Usage

```javascript
import { createTurtleCanvas } from './jsturtle/src/index.js';

// Create a turtle canvas
const canvas = createTurtleCanvas('myCanvas');

// Draw a square
canvas.forward(100)
      .right(90)
      .forward(100)
      .right(90)
      .forward(100)
      .right(90)
      .forward(100);
```

### Multiple Turtles

```javascript
import { createTurtleCanvas } from './jsturtle/src/index.js';

const canvas = createTurtleCanvas('myCanvas');

// Create multiple turtles
const redTurtle = canvas.createTurtle('red', { 
    penColor: 'red', 
    x: 100, 
    y: 100 
});

const blueTurtle = canvas.createTurtle('blue', { 
    penColor: 'blue', 
    x: 200, 
    y: 100 
});

// Move them independently
redTurtle.forward(100).right(90);
blueTurtle.backward(50).left(45);
```

### Advanced Color Control

```javascript
// Set colors in different formats
canvas.setPenColor('#ff0000');           // Hex
canvas.setPenColor('rgb(255, 0, 0)');    // RGB string
canvas.setPenColor({ r: 255, g: 0, b: 0 }); // RGB object
canvas.setPenColor({ h: 0, s: 100, l: 50 }); // HSL object

// Direct component control
canvas.setPenHue(120);        // Green hue
canvas.setPenSaturation(80);  // 80% saturation
canvas.setPenLightness(60);   // 60% lightness
```

### Animation

```javascript
// Glide to coordinates over time
await turtle.glideTo(300, 200, 2000); // 2 seconds

// Draw animated spiral with delay
canvas.enableAnimationDelay().setDelayTime(50); // 50ms delay
for (let i = 0; i < 100; i++) {
    canvas.setPenHue(i * 3.6);  // Color transition
    await canvas.forward(i);     // Wait for each step
    await canvas.right(90);
}

// Instant drawing (no delay)
canvas.disableAnimationDelay();
for (let i = 0; i < 4; i++) {
    canvas.forward(100).right(90); // Immediate execution
}
```

## API Reference

### TurtleCanvas Class

#### Constructor
```javascript
new TurtleCanvas(canvas, options)
```

**Parameters:**
- `canvas`: Canvas element, canvas ID, or options for new canvas
- `options`: Configuration object
  - `width`: Canvas width (default: 800)
  - `height`: Canvas height (default: 600)
  - `backgroundColor`: Background color (default: '#ffffff')
  - `createDefaultTurtle`: Create default turtle (default: true)

#### Turtle Management
- `createTurtle(id, options)`: Create new turtle
- `getTurtle(id)`: Get turtle by ID
- `setActiveTurtle(id)`: Set active turtle
- `removeTurtle(id)`: Remove turtle
- `getAllTurtles()`: Get all turtles

#### Movement (Active Turtle)
- `forward(distance)`: Move forward
- `backward(distance)`: Move backward
- `right(angle)`: Turn right
- `left(angle)`: Turn left
- `goto(x, y)`: Go to coordinates

#### Pen Control (Active Turtle)
- `penup()`: Lift pen
- `pendown()`: Put pen down
- `setPenColor(color)`: Set pen color
- `setPenWidth(width)`: Set pen width
- `setPenHue(hue)`: Set pen hue (0-360)
- `setPenSaturation(saturation)`: Set pen saturation (0-100)
- `setPenLightness(lightness)`: Set pen lightness (0-100)

#### Animation Delay (Active Turtle)
- `enableAnimationDelay()`: Enable step-by-step animation
- `disableAnimationDelay()`: Disable animation delay
- `setDelayTime(delayTime)`: Set delay time in milliseconds

#### Canvas Control
- `clear()`: Clear canvas
- `resize(width, height)`: Resize canvas
- `setStageSize(width, height)`: Set stage size
- `setBackgroundColor(color)`: Set background color
- `setBackgroundTexture(texture)`: Set background texture

### Turtle Class

#### Movement
- `forward(distance)`: Move forward
- `backward(distance)`: Move backward
- `right(angle)`: Turn right
- `left(angle)`: Turn left
- `goto(x, y)`: Go to coordinates
- `setX(x)`: Set X coordinate
- `setY(y)`: Set Y coordinate
- `setHeading(angle)`: Set direction
- `towards(x, y)`: Point towards coordinates
- `glideTo(x, y, duration)`: Animate to coordinates

#### Pen Control
- `penup()`: Lift pen
- `pendown()`: Put pen down
- `setPenColor(color)`: Set pen color
- `setPenWidth(width)`: Set pen width
- `setPenHue(hue)`: Set hue
- `setPenSaturation(saturation)`: Set saturation
- `setPenLightness(lightness)`: Set lightness

#### Appearance
- `setTurtleColor(color)`: Set turtle color
- `setTurtleTexture(texture)`: Set turtle texture
- `setTurtleSize(size)`: Set turtle size
- `showTurtle()`: Show turtle
- `hideTurtle()`: Hide turtle

#### Information
- `getPosition()`: Get {x, y} position
- `getX()`: Get X coordinate
- `getY()`: Get Y coordinate
- `getHeading()`: Get direction angle
- `distanceTo(x, y)`: Get distance to point
- `isPenDown()`: Check if pen is down
- `isVisible()`: Check if turtle is visible

#### Animation Delay
- `enableAnimationDelay()`: Enable step-by-step animation
- `disableAnimationDelay()`: Disable animation delay
- `setDelayTime(delayTime)`: Set delay time in milliseconds
- `getDelayTime()`: Get current delay time
- `isAnimationDelayEnabled()`: Check if delay is enabled

#### Drawing
- `circle(radius)`: Draw circle
- `dot(size)`: Draw dot

## Examples

### Drawing Shapes

```javascript
// Square
for (let i = 0; i < 4; i++) {
    canvas.forward(100).right(90);
}

// Circle
canvas.circle(50);

// Spiral with color transition
for (let i = 0; i < 100; i++) {
    canvas.setPenHue(i * 3.6)
          .forward(i * 2)
          .right(90);
}
```

### Multiple Turtle Animation

```javascript
const turtles = [];
const colors = ['red', 'blue', 'green', 'orange', 'purple'];

// Create turtles
for (let i = 0; i < 5; i++) {
    turtles.push(canvas.createTurtle(`turtle${i}`, {
        penColor: colors[i],
        x: 100 + i * 100,
        y: 200
    }));
}

// Animate all turtles
setInterval(() => {
    turtles.forEach(turtle => {
        turtle.forward(Math.random() * 10)
              .right(Math.random() * 20 - 10);
    });
}, 100);
```

### Background and Textures

```javascript
// Set background color
canvas.setBackgroundColor('#e3f2fd');

// Set background texture
canvas.setBackgroundTexture('path/to/image.jpg');

// Set turtle texture
turtle.setTurtleTexture('path/to/turtle.png');
```

## Browser Support

- Modern browsers with ES6 module support
- Canvas 2D context support
- Async/await support for animations

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.
