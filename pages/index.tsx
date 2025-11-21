'use client';

import React from 'react';
import HomeSection from '../pages/home-section'
export default function Home() {
  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>Welcome to Next.js PWA Starter (Turbopack + TypeScript)!</h1>
      <p>This is a sample homepage for your PWA using Turbopack.</p>
      <HomeSection/>
    </div>
  );
}
