import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FootTop, FootSide, ShoeOutline} from './Foot';
export const FootTest: React.FC = () => (
  <AbsoluteFill style={{background: '#F6F0E6'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <FootTop x={180} y={420} s={0.55} />
      <FootTop x={540} y={420} s={0.55} valgus={1} inflam={1} pulse={0.25} />
      <FootTop x={900} y={420} s={0.55} valgus={1} muscles={1} />
      <ShoeOutline x={900} y={420} s={0.55} />
      <FootTop x={180} y={1050} s={0.55} valgus={1} heatBad={1} sole />
      <FootTop x={540} y={1050} s={0.55} valgus={1} tripod={1} sole />
      <FootTop x={900} y={1050} s={0.55} valgus={1} bones={1} />
      <FootSide x={150} y={1800} s={0.55} arch={1} footGlow={1} />
      <FootSide x={650} y={1800} s={0.55} heel={1} calf={1} />
    </svg>
  </AbsoluteFill>
);
