import { useContent } from '../context/ContentContext';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Projects from '../sections/Projects';
import Skills from '../sections/Skills';
import Experience from '../sections/Experience';
import Exploring from '../sections/Exploring';
import Certifications from '../sections/Certifications';
import Contact from '../sections/Contact';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function Home() {
  const { content } = useContent();
  const { settings } = content;
  useDocumentMeta({ title: settings.seo_title || settings.site_title, description: settings.seo_description });

  return (
    <>
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Experience />
      <Exploring />
      <Certifications />
      <Contact />
    </>
  );
}
