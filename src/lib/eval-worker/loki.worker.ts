/** Worker entry of the Loki alert rule tester (see serve.ts). */
import { runTests } from '../alertlint/engine';
import { serve } from './serve';

serve(runTests);
