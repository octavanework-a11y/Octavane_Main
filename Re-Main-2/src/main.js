import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './styles/tokens.css';
import './styles/main.css';

import { initMotion } from './js/motion.js';
import { initNavigation } from './js/navigation.js';
import { initArchive } from './js/archive.js';
import { initCaseDrawer } from './js/caseDrawer.js';
import { initPartnering } from './js/partnering.js';
import { initContact } from './js/contact.js';

initMotion();
initNavigation();
initArchive();
initCaseDrawer();
initPartnering();
initContact();
