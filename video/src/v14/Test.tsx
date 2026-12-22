import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person} from './Person';
export const PersonTest: React.FC = () => (
  <AbsoluteFill style={{background: '#F6F0E6'}}>
    <svg width={1080} height={1920}>
      <Person kind="mum" x={200} y={820} t={1} />
      <Person kind="kid" x={480} y={820} s={0.62} t={1} mouth="open" />
      <Person kind="cousin" x={760} y={820} t={1} mouth="smug" brow={1} handR={[190, -560]} />
      <Person kind="girl" x={190} y={1720} t={1} />
      <Person kind="girl" x={520} y={1720} t={1} sq={1} handL={[-60, -330]} handR={[60, -330]} mouth="flat" />
      <Person kind="girl" x={870} y={1720} t={1} sq={1} valgus={1} handL={[-60, -330]} handR={[60, -330]} mouth="sad" sweat={1} />
    </svg>
  </AbsoluteFill>
);
