import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { gsap } from 'gsap';
import { MotionConfig } from 'motion/react';
import WorldCanvas from './world/WorldCanvas';
import { useWorldScroll } from './world/useWorldScroll';
import { useDepthFlight } from './world/useDepthFlight';
import { worldState } from './world/store';
import { PHONE } from './world/quality';
import SiteNav from './components/site/SiteNav';
import ChapterTag from './components/site/ChapterTag';
import Intro from './components/site/Intro';
import ScrollRail from './components/site/ScrollRail';
import PhoneHome from './components/site/PhoneHome';
import { useIoReveal } from './components/site/labs';
import { Welcome, About, Services, Process, Work, Studio, Contact } from './components/site/Sections';
import FaqSection from './components/FaqSection';
import { WhatsAppFab } from './components/site/WhatsApp';
const ConsultationDrawer = lazy(() => import('./components/ConsultationDrawer'));

function useHeroReveal(ready) {
  useLayoutEffect(() => {
    if (PHONE || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!ready) {
      gsap.set('[data-line]', { yPercent: 115 });
      return;
    }
    gsap.to('[data-line]', { yPercent: 0, duration: 1.5, ease: 'expo.out', stagger: 0.12 });
  }, [ready]);
}

export default function App() {
  const chapter = useWorldScroll();
  const [consult, setConsult] = useState(null);
  const [consultExtra, setConsultExtra] = useState(null);
  const [ready, setReady] = useState(PHONE);
  const onIntroDone = useCallback(() => setReady(true), []);
  useHeroReveal(ready);
  useDepthFlight();
  useIoReveal(PHONE);

  useEffect(() => {
    if (consult === null && ready) worldState.lenis?.start();
    else worldState.lenis?.stop();
  }, [consult, ready]);

  const book = (service = '', extra = null) => {
    setConsultExtra(extra);
    setConsult(service);
  };

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    if (!params.has('book')) return;
    setConsult(params.get('book') || '');
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }, [ready]);

  const drawer = consult !== null && (
    <Suspense fallback={null}>
      <ConsultationDrawer onClose={() => setConsult(null)} preselectedService={consult} initialStage={consultExtra?.stage} initialMessage={consultExtra?.message} tone={PHONE ? 'light' : 'dark'} />
    </Suspense>
  );

  if (PHONE) {
    return (
      <MotionConfig reducedMotion="user">
        <PhoneHome onBook={book} />
        {drawer}
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div data-entered={ready ? 'true' : 'false'} className="relative text-white antialiased">
        <WorldCanvas />
        <div aria-hidden="true" className="vignette" />
        <SiteNav chapter={chapter} onBook={() => book()} />
        <ChapterTag chapter={chapter} />
        <ScrollRail chapter={chapter} />

        <main>
          <Welcome onBook={() => book()} />
          <About />
          <Services onBookService={book} />
          <Process />
          <Work />
          <Studio />
          <FaqSection />
          <Contact onBook={() => book()} />
        </main>

        {drawer}
        {ready && consult === null && <WhatsAppFab />}
        <Intro onDone={onIntroDone} />
        <div aria-hidden="true" className="grain" />
      </div>
    </MotionConfig>
  );
}
