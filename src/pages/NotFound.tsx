import { Link } from 'react-router-dom';
import Stage from '@/components/world/Stage';

const NotFound = () => (
  <Stage zone="frontier" className="min-h-[100svh]">
    <div className="mx-auto max-w-2xl px-5 pt-[18svh] text-center">
      <h1 className="world-text font-display text-6xl font-bold sm:text-8xl">Off the map</h1>
      <p className="world-text mt-4 text-xl font-medium">Nothing has been built at this address yet.</p>
      <Link to="/" className="pixel-button mt-7">Return home</Link>
    </div>
  </Stage>
);

export default NotFound;
