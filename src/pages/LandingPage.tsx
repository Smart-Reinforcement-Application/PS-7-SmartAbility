import { Link } from "react-router-dom";
import { useDashboardSounds } from "../components/world/DashboardSounds";
import { DashboardSoundButton, Masthead, Scene, Squirrel } from "../components/world/World";

export default function LandingPage() {
  const sound = useDashboardSounds("village", true, { skipIntroOnScroll: false });
  return <div className="village-page welcome-page">
    <Masthead><Link className="nav-door" to="/login">Parent sign in</Link><DashboardSoundButton {...sound} location="welcome page"/></Masthead>
    <main><Scene className="welcome-scene" dashboardVideo>
      <div className="scene-copy">
        <h1>Welcome to<br/><em>YapAway!</em></h1>
        <p className="scene-summary">Play together. Grow a garden. Earn a sticker!</p>
        <Link className="gold-button" to="/login?mode=signup">Create an account <span aria-hidden="true">→</span></Link>
      </div>
      <Link className="cottage-pin" to="/login"><b aria-hidden="true">⌂</b> Sign in</Link>
      <Squirrel message="Hi! I’m Pip. Let’s play!"/>
    </Scene></main>
  </div>;
}
