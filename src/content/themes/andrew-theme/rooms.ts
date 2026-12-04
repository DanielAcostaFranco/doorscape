import { room } from '../room';
import broadwayEntrance from './rooms/broadway-theater/broadway-theater-wall-1-entrance.png';
import broadwaySceneChange from './rooms/broadway-theater/broadway-theater-wall-2-scene-change-puzzle.png';
import broadwayRehearsal from './rooms/broadway-theater/broadway-theater-wall-3-rehearsal-area.png';
import broadwayLounge from './rooms/broadway-theater/broadway-theater-wall-4-backstage-lounge.png';
import concertEntrance from './rooms/concert-stage/concert-stage-wall-1-entrance.png';
import concertSound from './rooms/concert-stage/concert-stage-wall-2-sound-puzzle.png';
import concertRehearsal from './rooms/concert-stage/concert-stage-wall-3-rehearsal-area.png';
import concertLounge from './rooms/concert-stage/concert-stage-wall-4-backstage-lounge.png';
import danceEntrance from './rooms/dance-hall/dance-hall-wall-1-entrance.png';
import dancePath from './rooms/dance-hall/dance-hall-wall-2-choreography-path.png';
import danceBarre from './rooms/dance-hall/dance-hall-wall-3-practice-barre.png';
import danceBench from './rooms/dance-hall/dance-hall-wall-4-resting-bench.png';
import jazzEntrance from './rooms/jazz-club/jazz-club-wall-1-entrance.png';
import jazzSyncopation from './rooms/jazz-club/jazz-club-wall-2-syncopation-puzzle.png';
import jazzPerformance from './rooms/jazz-club/jazz-club-wall-3-performance-area.png';
import jazzLounge from './rooms/jazz-club/jazz-club-wall-4-listening-lounge.png';
import workshopEntrance from './rooms/music-box-workshop/music-box-workshop-wall-1-entrance.png';
import workshopGears from './rooms/music-box-workshop/music-box-workshop-wall-2-gear-puzzle.png';
import workshopBench from './rooms/music-box-workshop/music-box-workshop-wall-3-assembly-bench.png';
import workshopDisplay from './rooms/music-box-workshop/music-box-workshop-wall-4-display-chair.png';
import storeEntrance from './rooms/music-store/music-store-wall-1-entrance.png';
import storeRegister from './rooms/music-store/music-store-wall-2-inventory-register.png';
import storeTryout from './rooms/music-store/music-store-wall-3-instrument-tryout.png';
import storeListening from './rooms/music-store/music-store-wall-4-listening-storage.png';
import operaEntrance from './rooms/opera-house/opera-house-wall-1-entrance.png';
import operaAria from './rooms/opera-house/opera-house-wall-2-aria-alignment.png';
import operaRehearsal from './rooms/opera-house/opera-house-wall-3-rehearsal.png';
import operaLounge from './rooms/opera-house/opera-house-wall-4-costume-lounge.png';
import orchestraEntrance from './rooms/orchestra-hall/orchestra-hall-wall-1-entrance.png';
import orchestraBalance from './rooms/orchestra-hall/orchestra-hall-wall-2-balance-puzzle.png';
import orchestraRehearsal from './rooms/orchestra-hall/orchestra-hall-wall-3-rehearsal.png';
import orchestraStorage from './rooms/orchestra-hall/orchestra-hall-wall-4-instrument-storage.png';
import puppetEntrance from './rooms/puppet-theater/puppet-theater-wall-1-entrance.png';
import puppetShadows from './rooms/puppet-theater/puppet-theater-wall-2-shadow-alignment.png';
import puppetWorkbench from './rooms/puppet-theater/puppet-theater-wall-3-puppet-workbench.png';
import puppetDisplay from './rooms/puppet-theater/puppet-theater-wall-4-display-bench.png';
import studioEntrance from './rooms/recording-studio/recording-studio-wall-1-entrance.png';
import studioPatchBay from './rooms/recording-studio/recording-studio-wall-2-patch-bay.png';
import studioRecording from './rooms/recording-studio/recording-studio-wall-3-recording-area.png';
import studioArchive from './rooms/recording-studio/recording-studio-wall-4-archive-lounge.png';

export const andrewRooms = [
  room('broadway-theater', 'Broadway Theater', 'Explore the theater from the scene-change station to the backstage lounge.',
    [broadwayEntrance, broadwaySceneChange, broadwayRehearsal, broadwayLounge],
    ['Entrance', 'Scene change', 'Rehearsal area', 'Backstage lounge']),
  room('concert-stage', 'Concert Stage', 'Look around the concert stage, from sound setup to rehearsal.',
    [concertEntrance, concertSound, concertRehearsal, concertLounge],
    ['Entrance', 'Sound station', 'Rehearsal area', 'Backstage lounge']),
  room('dance-hall', 'Dance Hall', 'Follow the choreography path and find the practice barre.',
    [danceEntrance, dancePath, danceBarre, danceBench],
    ['Entrance', 'Choreography path', 'Practice barre', 'Resting bench']),
  room('jazz-club', 'Jazz Club', 'Take in the performance area and the listening lounge.',
    [jazzEntrance, jazzSyncopation, jazzPerformance, jazzLounge],
    ['Entrance', 'Syncopation station', 'Performance area', 'Listening lounge']),
  room('music-box-workshop', 'Music Box Workshop', 'Look around the workshop where tiny gears become music boxes.',
    [workshopEntrance, workshopGears, workshopBench, workshopDisplay],
    ['Entrance', 'Gear station', 'Assembly bench', 'Display and chair']),
  room('music-store', 'Music Store', 'Browse the register, instrument tryout area, and listening corner.',
    [storeEntrance, storeRegister, storeTryout, storeListening],
    ['Entrance', 'Inventory and register', 'Instrument tryout', 'Listening and storage']),
  room('opera-house', 'Opera House', 'Explore the rehearsal area and backstage costume lounge.',
    [operaEntrance, operaAria, operaRehearsal, operaLounge],
    ['Entrance', 'Aria alignment', 'Rehearsal area', 'Costume lounge']),
  room('orchestra-hall', 'Orchestra Hall', 'Look around the hall where the orchestra rehearses and keeps its instruments.',
    [orchestraEntrance, orchestraBalance, orchestraRehearsal, orchestraStorage],
    ['Entrance', 'Balance station', 'Rehearsal area', 'Instrument storage']),
  room('puppet-theater', 'Puppet Theater', 'Explore the shadow stage, puppet workbench, and display.',
    [puppetEntrance, puppetShadows, puppetWorkbench, puppetDisplay],
    ['Entrance', 'Shadow alignment', 'Puppet workbench', 'Display bench']),
  room('recording-studio', 'Recording Studio', 'Look around the patch bay, recording area, and archive lounge.',
    [studioEntrance, studioPatchBay, studioRecording, studioArchive],
    ['Entrance', 'Patch bay', 'Recording area', 'Archive lounge']),
] as const;
