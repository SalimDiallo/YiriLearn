# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**SciSim: Interactive Science Lab** is an educational platform featuring interactive physics, chemistry, and mathematics simulations powered by Gemini AI for real-time tutoring. The application is built with React, TypeScript, and Vite, using Tailwind CSS for styling, Recharts for data visualization, and HTML5 Canvas for custom graphics.

## Development Commands

### Setup
```bash
npm install  # or pnpm install
```

### Running the Application
```bash
npm run dev    # Start development server on http://localhost:3000
npm run build  # Build for production
npm run preview # Preview production build
```

### Environment Configuration
- Set `GEMINI_API_KEY` in `.env.local` before running the app
- The API key is exposed to the frontend as `process.env.API_KEY` via Vite config

## Architecture

### Routing & Navigation
- Uses **HashRouter** from react-router-dom (HashRouter, not BrowserRouter)
- Route structure:
  - `/` - HomePage with subject selection
  - `/subject/:subjectId` - Redirects to first simulation
  - `/subject/:subjectId/:simId` - Displays specific simulation

### Component Organization

**Main Entry Points:**
- `App.tsx` - Main application component with routing and subject configuration
- `index.tsx` - React DOM entry point
- `types.ts` - Central type definitions (SubjectType, Simulation, Subject, ChatMessage)

**Layout Components:**
- `components/Sidebar.tsx` - Navigation sidebar for simulations
- `components/shared/SimulationLayout.tsx` - Standard layout with Simulation/Theory tabs
- `components/shared/Controls.tsx` - Reusable control inputs for simulations

**Simulations:**
- `components/physics/` - Physics simulations (ProjectileMotion, Pendulum, SpringMass, WaveInterference)
  - Enhanced with customizable parameters (air resistance, projectile types, velocity vectors)
  - Immersive visualizations with gradients, animations, and realistic effects
- `components/chemistry/` - Chemistry simulations (IdealGas, AtomBuilder, PhScale, ReactionRate)
  - Improved atom visualization with 3D-like effects, glowing particles, and orbital animations
  - Customizable animation speed and visual labels
- `components/mathematics/` - Mathematics simulations (FunctionGrapher, GeometryExplorer, ProbabilitySimulator, FractalExplorer)
  - Interactive function analysis with derivatives and integrals
  - Real-time geometric property calculations
  - Statistical probability experiments with theoretical comparisons
  - Fractal generation (Mandelbrot, Julia, Sierpinski, Koch)
- Each simulation component integrates with `AIChat` and uses `SimulationLayout`

**AI Integration:**
- `components/AIChat.tsx` - Floating AI tutor chat interface
- `services/geminiService.ts` - Gemini API integration for generating explanations

### Adding New Simulations

1. Create simulation component in appropriate subject folder (`components/physics/`, `components/chemistry/`, or `components/mathematics/`)
2. Import and register in `App.tsx` subjects configuration object
3. Follow existing patterns:
   - Use `SimulationLayout` wrapper with title, description, and theory content
   - Include `AIChat` component with topic, context, and getParams callback
   - Return current simulation parameters from getParams() for AI context
   - For canvas-based visualizations: use `useRef<HTMLCanvasElement>` and canvas 2D context
   - For chart visualizations: use Recharts components (LineChart, BarChart, etc.)

### Personalization and Immersion Features

The simulations now include enhanced personalization options:
- **Visual Customization**: Color schemes, show/hide labels, animation speeds
- **Parameter Controls**: Extended ranges for physics parameters, multiple object types
- **Interactive Visualizations**: Velocity vectors, trajectory trails, particle effects
- **Real-time Feedback**: Live calculations displayed with formulas
- **Visual Effects**: Gradients, shadows, glowing effects, smooth animations

### Key Design Patterns

**Subject Configuration:** All subjects and their simulations are defined in a central `subjects` object in `App.tsx`. This makes it easy to add/remove/modify subjects and simulations.

**Simulation Interface:** Each simulation must:
- Be a React.FC component
- Accept no props (self-contained)
- Provide parameter extraction for AI tutor via `getParams()` callback
- Use `SimulationLayout` for consistent UX

**AI Tutor Integration:** The AI tutor analyzes current simulation state and provides contextual explanations. It receives:
- Topic name
- Context description
- Current parameter values from the simulation

### TypeScript Configuration

- Path alias: `@/*` resolves to project root
- JSX: react-jsx (automatic runtime)
- Target: ES2022
- Experimental decorators enabled

### Styling

- Uses Tailwind CSS utility classes
- Color system based on subject types:
  - **Physics**: blue theme
  - **Chemistry**: emerald theme
  - **Mathematics**: purple theme
- Responsive design with mobile-first approach (grid adapts from 1 to 2 to 3 columns)
- Custom gradient backgrounds and animations for immersive experiences
- Canvas-based custom graphics for physics simulations and fractals
- Recharts for mathematical graphs and statistical visualizations

### Mathematics Simulations

The mathematics module now includes **8 interactive simulations**:

**Core Mathematics:**
1. **Function Grapher**: Plot polynomial, trigonometric, exponential, and custom functions
   - Supports derivatives and integrals visualization
   - Customizable domain and parameters
   - Real-time function analysis

2. **Geometry Explorer**: Visualize 2D shapes (circles, rectangles, triangles, polygons)
   - Real-time area and perimeter calculations
   - Interactive rotation and scaling
   - Formula display with actual values

3. **Probability Simulator**: Run experiments with dice, coins, and cards
   - Compare experimental vs theoretical probabilities
   - Visualize distribution with bar charts
   - Demonstrates Law of Large Numbers

4. **Fractal Explorer**: Generate mathematical fractals
   - Mandelbrot and Julia sets with zoom capability
   - Sierpinski Triangle and Koch Snowflake
   - Multiple color schemes
   - Adjustable iterations for detail level

**Advanced Mathematics:**
5. **Matrix Transformations**: Visualize linear algebra transformations
   - Rotation, scaling, shear, reflection transformations
   - Custom 2×2 matrix input
   - Real-time determinant and animation
   - Visual feedback with grid and transformed shapes

6. **Number Theory Explorer**: Discover properties of integers
   - Prime number generation (Sieve of Eratosthenes)
   - Fibonacci sequence visualization
   - Divisor analysis and prime factorization
   - GCD calculation with Euclidean algorithm steps

7. **Vector Fields**: Visualize 2D vector fields
   - Multiple field types (radial, circular, saddle, vortex, custom)
   - Particle flow animation
   - Streamline visualization
   - Divergence and curl calculations

8. **Parametric Curves**: Create beautiful curves with parametric equations
   - Preset curves: Lissajous, rose, spiral, cycloid, butterfly
   - Custom parametric equations
   - Animated curve tracing
   - Component function graphs
   - Direction arrows and gradient coloring
