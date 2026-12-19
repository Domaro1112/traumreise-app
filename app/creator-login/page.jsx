import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CreatorLoginForm from '@/components/creator/CreatorLoginForm';

// Creator-Login: Zugangslink per E-Mail anfordern (ohne Passwort)
export const metadata = {
  title: 'Creator-Login | ApeAround',
  description: 'Zurück in deinen ApeAround Creator-Bereich: Gib deine E-Mail-Adresse ein und wir schicken dir deinen persönlichen Zugangslink.',
  alternates: { canonical: '/creator-login' },
  robots: { index: false, follow: true },
};

export default function CreatorLoginPage() {
  return (
    <>
      <Header />
      <main className="cl-main">
        <CreatorLoginForm />
      </main>
      <Footer />
      <style>{`.cl-main{min-height:80vh;padding:clamp(110px,14vw,150px) 16px clamp(56px,8vw,96px);background:radial-gradient(70% 60% at 50% 0%,#E0F2FE 0%,rgba(224,242,254,0) 70%),#F8FAFF}`}</style>
    </>
  );
}
