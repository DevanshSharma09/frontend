import { useEffect } from 'react';

const Landing = () => {
  useEffect(() => {
    window.location.replace('/portfolio/');
  }, []);

  return <main className="min-h-screen bg-[#040006]" />;
};

export default Landing;
