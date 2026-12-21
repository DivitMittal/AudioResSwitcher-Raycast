import { getOutputFormats, setOutputFormat } from "./audio-cli";
import { FormatList } from "./FormatList";

export default function Command() {
  return <FormatList deviceType="output" loadFormats={getOutputFormats} setFormat={setOutputFormat} />;
}
