import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import {
  createIcons,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  ChevronDown,
  Menu,
  X,
  MapPin,
  Mail,
  Phone,
  Globe,
  ShieldCheck,
  Sprout,
  Factory,
  Ship,
  CheckCircle2,
} from 'lucide';

import { initLenis } from './lenis.js';
import { initInteractions } from './interaction.js';
import { initAnimations } from './animation.js';

document.addEventListener('DOMContentLoaded', () => {
  createIcons({
    icons: {
      ArrowRight,
      ArrowUpRight,
      ArrowUp,
      ChevronDown,
      Menu,
      X,
      MapPin,
      Mail,
      Phone,
      Globe,
      ShieldCheck,
      Sprout,
      Factory,
      Ship,
      CheckCircle2,
    },
  });

  initLenis();
  initInteractions();
  initAnimations();
});
