// The page half of resize.e2e.ts: Mediabunny and the GPU resizer, for the test to drive.
import * as mb from 'mediabunny';
import { resizeOnGpu } from '../src/lib/resize';

Object.assign(window, { mb, resizeOnGpu });
document.title = 'ready';
