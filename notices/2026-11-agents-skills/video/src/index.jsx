import {registerRoot, Composition} from 'remotion';
import {WrksGuide, TOTAL} from './Video.jsx';
const Root = () => <Composition id="WrksGuide" component={WrksGuide} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />;
registerRoot(Root);
