import About from '../components/About.jsx';
import Connect from '../components/Connect.jsx';
import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';
import Hero from '../components/Hero.jsx';
import Projects from '../components/Projects.jsx';
import Skills from '../components/Skills.jsx';
import { useTheme } from '../theme.js';

export default function Home() {
  const { colors } = useTheme();

  return (
    <div id="top" className="site">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <Header />

      <main id="main-content">
        <Hero colors={colors} />
        <About />
        <Skills />
        <Projects />
        <Connect />
      </main>

      <Footer />
    </div>
  );
}
