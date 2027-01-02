/** Worker entry of the regex & log line tester (see serve.ts). */
import { run } from '../regex-tester/engine';
import { serve } from './serve';

serve(run);
