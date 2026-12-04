import { InfoCircleOutlined } from "@ant-design/icons";
import { Tooltip } from "antd";

export interface HelpTipProps {
  /** The help text: shown on hover and focus, and read as part of the button's name. */
  text: string;
  /** The button's name before the text. Default "More help". */
  label?: string;
  placement?: "top" | "bottom" | "left" | "right";
}

/** The small ⓘ beside a label or card title, with its text in a tooltip (24 px target). */
export function HelpTip({ text, label = "More help", placement = "top" }: HelpTipProps) {
  return (
    <Tooltip title={text} placement={placement} trigger={["hover", "focus", "click"]}>
      <button type="button" className="znc-help" aria-label={`${label}: ${text}`}>
        <InfoCircleOutlined aria-hidden />
      </button>
    </Tooltip>
  );
}
