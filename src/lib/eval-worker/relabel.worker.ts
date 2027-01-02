/** Worker entry of the Prometheus relabel tester (see serve.ts). */
import { applyRelabel } from '../prometheus-relabel-tester/engine';
import { serve } from './serve';

serve(applyRelabel);
