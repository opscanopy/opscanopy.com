/** Worker entry of the Alertmanager route tester (see serve.ts). */
import { matchRoute } from '../alertmanager-route-tester/engine';
import { serve } from './serve';

serve(matchRoute);
