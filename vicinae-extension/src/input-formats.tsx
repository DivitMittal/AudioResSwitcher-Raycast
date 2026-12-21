import { getInputFormats, setInputFormat } from "./audio-cli";
import { FormatList } from "./FormatList";

export default function Command() {
  return <FormatList deviceType="input" loadFormats={getInputFormats} setFormat={setInputFormat} />;
}
