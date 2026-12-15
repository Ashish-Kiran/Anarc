import HeroSection from "../components/Background/Hero";
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { useNavigate } from "react-router-dom";
import NotificationButton from "../components/NotificationButton.jsx";
import HeroTwo from "../components/HeroTwo.jsx";
import RobotParticleDispersal from "../components/Animations/RobotParticleDispersal.jsx";
import TeamsBentoConvergence from "../components/TeamsConvergence/TeamsBentoConvergence.jsx";
import RoboticsWaveTelemetry from "../components/Animations/RoboticsWaveTelemetry.jsx";

function Home() {
  const navigate = useNavigate();
  return (
    <>
      <Navbar/>
      {/* ── 1. Original 3D Robot Hero ── */}
      <HeroSection 
        onCtaClick={() => navigate('/apply')}
      />

      {/* ── 2. Scroll-Driven Robot Mech Dispersal (Autonomous Bot Theme) ── */}
      <RobotParticleDispersal />

      {/* ── 3. Interdisciplinary Teams Convergence Bento Grid ── */}
      <TeamsBentoConvergence />

      {/* ── 4. ASIMOV Solder Simulate Ship + 3D Rotating Particle Constellation ── */}
      <RoboticsWaveTelemetry />

      <HeroTwo/>
      <NotificationButton/>
      <Footer/>
    </>
  );
}

export default Home;