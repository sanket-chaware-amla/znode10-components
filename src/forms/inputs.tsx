import { forwardRef, type ComponentProps, type ComponentRef } from "react";
import { Checkbox as AntCheckbox, Input, Radio, Select as AntSelect, Switch as AntSwitch, type InputRef, type SelectProps as AntSelectProps } from "antd";
import { cx } from "../utils/cx";
import { useFieldControl } from "./field-context";

/*
 * Thin wrappers over the antd controls: the Admin's 32 px controls and 14 px text come from the theme (createAntdTheme);
 * these add the FormField wiring (id, aria-describedby, aria-invalid, aria-required, error status). Every antd prop still works.
 */

export type TextInputProps = ComponentProps<typeof Input>;

/** A single-line text field. */
export const TextInput = forwardRef<InputRef, TextInputProps>(function TextInput({ className, ...props }, ref) {
  const field = useFieldControl(props);
  return <Input ref={ref} {...props} {...field} className={cx("znc-input", className)} />;
});

export type PasswordInputProps = ComponentProps<typeof Input.Password>;

/** A password field with the show/hide eye. Its value is never trimmed or logged here. */
export const PasswordInput = forwardRef<InputRef, PasswordInputProps>(function PasswordInput({ className, ...props }, ref) {
  const field = useFieldControl(props);
  return <Input.Password ref={ref} {...props} {...field} className={cx("znc-input", className)} />;
});

export type TextAreaProps = ComponentProps<typeof Input.TextArea>;

/** A multi-line text field; `showCount` with `maxLength` shows the count. */
export const TextArea = forwardRef<ComponentRef<typeof Input.TextArea>, TextAreaProps>(function TextArea({ className, ...props }, ref) {
  const field = useFieldControl(props);
  return <Input.TextArea ref={ref} {...props} {...field} className={cx("znc-input", className)} />;
});

export type SelectProps<V = unknown> = AntSelectProps<V>;

/**
 * A select dropdown (single, `mode="multiple"` or `mode="tags"`). Pass `options`; `showSearch` filters them.
 * For long server lists, load pages in `onPopupScroll` / `onSearch` with `filterOption={false}`.
 */
export function Select<V = unknown>({ className, ...props }: SelectProps<V>) {
  const field = useFieldControl(props);
  return <AntSelect<V> {...props} {...field} className={cx("znc-select", className)} />;
}

export type CheckboxProps = ComponentProps<typeof AntCheckbox>;

/** A checkbox with its label as children; the box is a 24 px target. */
export function Checkbox({ className, ...props }: CheckboxProps) {
  const field = useFieldControl(props);
  const { status: _status, "aria-required": _required, ...rest } = field;
  return <AntCheckbox {...props} {...rest} className={cx("znc-checkbox", className)} />;
}

export type SwitchProps = ComponentProps<typeof AntSwitch>;

/** An on/off switch (off is the dark 3:1 grey). */
export function Switch({ className, ...props }: SwitchProps) {
  const field = useFieldControl(props);
  const { status: _status, "aria-required": _required, ...rest } = field;
  return <AntSwitch {...props} {...rest} className={cx("znc-switch", className)} />;
}

export type RadioGroupProps = ComponentProps<typeof Radio.Group> & {
  /** Lay the options out in a column instead of a row. */
  vertical?: boolean;
};

/**
 * A group of radio buttons from `options`. Inside a FormField use `labelFor={false}`: the group is named by the field label.
 */
export function RadioGroup({ className, vertical, id, ...props }: RadioGroupProps) {
  const field = useFieldControl({ id, disabled: props.disabled });
  return (
    <Radio.Group
      {...props}
      id={field.id}
      disabled={field.disabled}
      aria-labelledby={field.id ? `${field.id}-label` : undefined}
      aria-describedby={field["aria-describedby"]}
      aria-invalid={field["aria-invalid"]}
      className={cx("znc-radio-group", vertical && "znc-radio-group--vertical", className)}
    />
  );
}
