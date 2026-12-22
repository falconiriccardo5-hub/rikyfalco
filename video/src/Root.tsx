import React from 'react';
import {Video23, DURATION23} from './v23/Video23';
import {LayerTest, LAYER_TEST_DUR} from './toon/LayerTest';
import {Video22, DURATION22} from './toon/Video22';
import {ToonTest} from './toon/ToonTest';
import {Composition} from 'remotion';
import {Video11, DURATION} from './Video11';
import {Video12, DURATION12} from './v12/Video12';
import {Video13, Video13Solo, DURATION13, VW, VH} from './v13/Video13';
import {Video13Clone, DURATION13C} from './v13/Video13Clone';
import {Clone1, Clone2, Clone3, Clone4, Clone6, CLONE_DUR} from './v13/CloneReels';
import {InfoMuscolo, InfoSchiena, InfoSonno, InfoPassi, DUR_INFO} from './v13/Info';
import {Video14, DURATION14} from './v13/Video14';
import {Video15, DURATION15} from './v13/Video15';
import {Video16, DURATION16} from './v13/Video16';
import {Video17, DURATION17} from './v13/Video17';
import {Video18, DURATION18} from './v13/Video18';
import {Video19, DURATION19} from './v13/Video19';
import {Test3D} from './v3d/Test3D';
import {Cast} from './v3d/Cast';
import {Video20, DURATION20} from './v3d/Video20';
import {Video21, DURATION21} from './v3d/Video21';
import {N1Marta, N1_DUR} from './v14/N1Marta';
import {N2Squat, N2_DUR} from './v14/N2Squat';
import {N3Cugino, N3_DUR} from './v14/N3Cugino';
import {N4Borsa, N4_DUR} from './v14/N4Borsa';
import {E1Borsa, E1_DUR} from './v15/E1Borsa';
import {E2Marta, E2_DUR} from './v15/E2Marta';
import {E3Squat, E3_DUR} from './v15/E3Squat';
import {E4Cugino, E4_DUR} from './v15/E4Cugino';
import {PersonTest} from './v14/Test';
import {SquatTest} from './v3d/SquatTest';
import {FootTest} from './v13/FootTest';
import {CloneG1, CLONE27_DUR} from './v13/Clone2027';
import {AlluceTest, ALLUCE_TEST_DUR} from './v13/AlluceTest';
import {Squat50, SQUAT50_DUR} from './v13/Squat50';
import {GirlTest} from './v13/Test';
import {CarouselSlide, SW, SH} from './carousel/Slides';
import {Mese2Slide, SW2, SH2} from './carousel/Mese2';
import {Video23Premium, DURATION23P} from './v23/Video23Premium';

export const Root: React.FC = () => (
  <>
  <Composition id="Video12" component={Video12} durationInFrames={DURATION12} fps={30} width={1920} height={1080} />
  <Composition id="Video11" component={Video11} durationInFrames={DURATION} fps={30} width={1920} height={1080} />
  <Composition id="Slide" component={CarouselSlide} durationInFrames={1} fps={30} width={SW} height={SH} defaultProps={{deck: 'scheda', index: 0}} />
  <Composition id="Slide2" component={Mese2Slide} durationInFrames={1} fps={30} width={SW2} height={SH2} defaultProps={{deck: "postura", index: 0}} />
  <Composition id="Video13" component={Video13} durationInFrames={DURATION13} fps={30} width={VW} height={VH} />
  <Composition id="Video13Solo" component={Video13Solo} durationInFrames={DURATION13} fps={30} width={VW} height={VH} />
  <Composition id="Clone1" component={Clone1} durationInFrames={CLONE_DUR.c1} fps={30} width={VW} height={VH} />
  <Composition id="Clone2" component={Clone2} durationInFrames={CLONE_DUR.c2} fps={30} width={VW} height={VH} />
  <Composition id="Clone3" component={Clone3} durationInFrames={CLONE_DUR.c3} fps={30} width={VW} height={VH} />
  <Composition id="Clone4" component={Clone4} durationInFrames={CLONE_DUR.c4} fps={30} width={VW} height={VH} />
  <Composition id="Clone6" component={Clone6} durationInFrames={CLONE_DUR.c6} fps={30} width={VW} height={VH} />
  <Composition id="InfoMuscolo" component={InfoMuscolo} durationInFrames={DUR_INFO.m} fps={30} width={VW} height={VH} />
  <Composition id="InfoSchiena" component={InfoSchiena} durationInFrames={DUR_INFO.s} fps={30} width={VW} height={VH} />
  <Composition id="InfoSonno" component={InfoSonno} durationInFrames={DUR_INFO.d} fps={30} width={VW} height={VH} />
  <Composition id="InfoPassi" component={InfoPassi} durationInFrames={DUR_INFO.p} fps={30} width={VW} height={VH} />
  <Composition id="Video13Clone" component={Video13Clone} durationInFrames={DURATION13C} fps={30} width={VW} height={VH} />
  <Composition id="Video14" component={Video14} durationInFrames={DURATION14} fps={30} width={VW} height={VH} />
  <Composition id="Video15" component={Video15} durationInFrames={DURATION15} fps={30} width={VW} height={VH} />
  <Composition id="Video16" component={Video16} durationInFrames={DURATION16} fps={30} width={VW} height={VH} />
  <Composition id="Video17" component={Video17} durationInFrames={DURATION17} fps={30} width={VW} height={VH} />
  <Composition id="Video18" component={Video18} durationInFrames={DURATION18} fps={30} width={VW} height={VH} />
  <Composition id="Video19" component={Video19} durationInFrames={DURATION19} fps={30} width={VW} height={VH} />
  <Composition id="Cast0" component={Cast} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 0}} />
  <Composition id="Cast1" component={Cast} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 1}} />
  <Composition id="Cast2" component={Cast} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{view: 2}} />
  <Composition id="CloneG1" component={CloneG1} durationInFrames={CLONE27_DUR.g1} fps={30} width={VW} height={VH} />
  <Composition id="AlluceTest" component={AlluceTest} durationInFrames={ALLUCE_TEST_DUR} fps={30} width={VW} height={VH} />
  <Composition id="Squat50" component={Squat50} durationInFrames={SQUAT50_DUR} fps={30} width={VW} height={VH} />
  <Composition id="N1Marta" component={N1Marta} durationInFrames={N1_DUR} fps={30} width={VW} height={VH} />
  <Composition id="N2Squat" component={N2Squat} durationInFrames={N2_DUR} fps={30} width={VW} height={VH} />
  <Composition id="N3Cugino" component={N3Cugino} durationInFrames={N3_DUR} fps={30} width={VW} height={VH} />
  <Composition id="N4Borsa" component={N4Borsa} durationInFrames={N4_DUR} fps={30} width={VW} height={VH} />
  <Composition id="E1Borsa" component={E1Borsa} durationInFrames={E1_DUR} fps={30} width={VW} height={VH} />
  <Composition id="E2Marta" component={E2Marta} durationInFrames={E2_DUR} fps={30} width={VW} height={VH} />
  <Composition id="E3Squat" component={E3Squat} durationInFrames={E3_DUR} fps={30} width={VW} height={VH} />
  <Composition id="E4Cugino" component={E4Cugino} durationInFrames={E4_DUR} fps={30} width={VW} height={VH} />
  <Composition id="PersonTest" component={PersonTest} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FootTest" component={FootTest} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="SquatTest" component={SquatTest} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="Video20" component={Video20} durationInFrames={DURATION20} fps={30} width={1080} height={1920} />
  <Composition id="Video21" component={Video21} durationInFrames={DURATION21} fps={30} width={1080} height={1920} />
  <Composition id="Video22" component={Video22} durationInFrames={DURATION22} fps={30} width={1080} height={1920} />
  <Composition id="Video23" component={Video23} durationInFrames={DURATION23} fps={30} width={1080} height={1920} />
  <Composition id="Video23Premium" component={Video23Premium} durationInFrames={DURATION23P} fps={30} width={1080} height={1920} />
  <Composition id="LayerTest" component={LayerTest} durationInFrames={LAYER_TEST_DUR} fps={30} width={1080} height={1920} />
  <Composition id="ToonTest" component={ToonTest} durationInFrames={7} fps={30} width={1080} height={1920} />
  <Composition id="Test3D" component={Test3D} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="GirlTest" component={GirlTest} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
